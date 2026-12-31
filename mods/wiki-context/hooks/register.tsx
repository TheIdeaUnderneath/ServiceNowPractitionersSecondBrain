import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

const NONE = 'none'
const rev = atom({ plugin: 'wiki-context', key: 'rev' } as const, 0)
const warnFrom = atom({ plugin: 'wiki-context', key: 'warnFrom' } as const, null)
const prompted = atom({ plugin: 'wiki-context', key: 'prompted' } as const, false)
const cross = atom({ plugin: 'wiki-context', key: 'cross' } as const, false)

type Entry = { slug: string; status: string }

const norm = (p: string) => p.replace(/\\/g, '/')

// The wiki root is the session's directory when it holds .active-context.
const wikiRoot = async ($: any): Promise<string | null> => {
  const cwd = norm(await $.session.cwd())
  return (await $.fs.exists(`${cwd}/.active-context`)) ? cwd : null
}

const readActive = async ($: any, root: string): Promise<string> => {
  try {
    const text = String(await $.fs.read(`${root}/.active-context`)).trim()
    return text === '' ? NONE : text
  } catch {
    return NONE
  }
}

const readRoster = async ($: any, root: string): Promise<Entry[]> => {
  try {
    const text = String(await $.fs.read(`${root}/customers/_roster.md`))
    const out: Entry[] = []
    for (const line of text.split('\n')) {
      const m = /^\|\s*([a-z0-9][a-z0-9-]*)\s*\|[^|]*\|\s*([^|]*?)\s*\|/.exec(line)
      if (m && m[1] !== 'slug') out.push({ slug: m[1]!, status: m[2]! })
    }
    return out
  } catch {
    return []
  }
}

const readRelease = async ($: any, root: string, slug: string): Promise<string | null> => {
  try {
    const text = String(await $.fs.read(`${root}/customers/${slug}/index.md`))
    return /^sn_version:\s*"?([^"\n]+?)"?\s*$/m.exec(text)?.[1] ?? null
  } catch {
    return null
  }
}

// Customer folders a tool input names; '*' means it sweeps them all.
const customerTouched = (text: string): string[] => {
  const t = norm(text)
  const found: string[] = []
  for (const m of t.matchAll(/customers\/([^/\s"'*?]+|\*+)?/g)) {
    const seg = m[1]
    if (seg === undefined || seg.startsWith('*')) found.push('*')
    else if (!seg.startsWith('_')) found.push(seg)
  }
  if (/(^|\/)customers\/?$/.test(t.trim())) found.push('*')
  return found
}

async function guard($: any, e: any, texts: string[], next: any) {
  const root = await wikiRoot($)
  if (root === null || (await read($, cross))) return next(e)

  const active = await readActive($, root)
  for (const t of texts) {
    for (const slug of customerTouched(t)) {
      if (slug !== active) {
        return {
          deny:
            slug === '*'
              ? `wiki-context: this sweeps every customers/* folder. Active context is ${active}; turn on cross-customer in the band to allow it.`
              : `wiki-context: customers/${slug}/ is outside the active context (${active}). Switch context in the band first.`,
        }
      }
    }
  }
  return next(e)
}

// If the check itself fails, refuse calls that name a customer folder. Other calls go
// through, so a fault here can't block unrelated work.
const failed = ($: any, e: any, next: any) =>
  !next.called && /customers/i.test(JSON.stringify([e.file_path, e.pattern, e.path, e.glob, e.command]))
    ? { deny: 'wiki-context: the isolation check failed, so this call was refused.' }
    : next(e)

export const register: Register = on => {
  on('prompt.submit', async ($, e, next) => {
    await update($, prompted, () => true)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || e.surface === 'mobile') return next(e)
    const root = await wikiRoot($)
    if (root === null) return next(e)

    await read($, rev)
    const active = await readActive($, root)
    const roster = await readRoster($, root)
    const from = await read($, warnFrom)
    const isCross = await read($, cross)
    const release = active === NONE ? null : await readRelease($, root, active)
    const status = roster.find(r => r.slug === active)?.status

    const { Box, Text, Select, Button } = $.ui.resolve(e)
    const options = [
      { value: NONE, label: 'none' },
      ...roster.map(r => ({ value: r.slug, label: `${r.slug} (${r.status})` })),
    ]
    if (active !== NONE && !roster.some(r => r.slug === active)) {
      options.push({ value: active, label: `${active} (not in roster)` })
    }

    const onSelect = async (value: string) => {
      if (value === active) return
      await $.fs.write(`${root}/.active-context`, `${value}\n`)

      const day = new Date(await $.clock.now()).toISOString().slice(0, 10)
      try {
        const log = String(await $.fs.read(`${root}/log.md`))
        const sep = log.endsWith('\n') ? '' : '\n'
        await $.fs.write(
          `${root}/log.md`,
          `${log}${sep}\n## [${day}] context-switch | ${active} → ${value}\n`,
        )
      } catch {
        // no log.md to append to; the switch itself still stands
      }

      const isMidChat = await read($, prompted)
      const isCustomerToCustomer = active !== NONE && value !== NONE
      await update($, warnFrom, () => (isMidChat && isCustomerToCustomer ? active : null))
      await update($, rev, n => n + 1)
      $.ui.toast(`Context: ${active} → ${value}`)

      const note =
        value === NONE
          ? 'Wiki context switched to none (.active-context). No customer is in scope: no customer folder is readable except the roster.'
          : `Wiki context switched from ${active} to ${value} (.active-context). Only the ${value} customer folder is readable now; discard ${active === NONE ? 'any earlier customer' : active} content (WIKI.md Rule 2). Read ${value}'s index.md and confirm the context in one line.`
      try {
        await $.session.append({ message: { type: 'user', content: [{ type: 'text', text: note }] } })
      } catch {
        $.ui.toast(`Context switched, but Claude could not be told; say "switch to ${value}".`)
      }
    }

    return (
      <Box flexDirection="column">
        <Box>
          <Select key="ctx" label="Wiki context: " options={options} value={active} onSelect={onSelect} />
          <Text dimColor>
            {status ? ` ${status}` : ''}
            {release ? ` · ${release}` : ''}{' '}
          </Text>
          <Button
            key="cross"
            label={isCross ? 'cross-customer: ON' : 'cross-customer: off'}
            onPress={() => update($, cross, v => !v)}
          />
        </Box>
        {from !== null ? (
          <Text color="yellow">
            {`Switched from ${from} mid-chat: its content is still in this conversation. Run /clear for a clean ${active} context.`}
          </Text>
        ) : null}
      </Box>
    )
  })

  on('tool.call', { tool: 'Read' }, ($, e, next) => guard($, e, [e.file_path], next)).catch(failed)
  on('tool.call', { tool: 'Edit' }, ($, e, next) => guard($, e, [e.file_path], next)).catch(failed)
  on('tool.call', { tool: 'Write' }, ($, e, next) => guard($, e, [e.file_path], next)).catch(failed)
  on('tool.call', { tool: 'Glob' }, ($, e, next) =>
    guard($, e, [(e as any).pattern ?? '', (e as any).path ?? ''], next),
  ).catch(failed)
  on('tool.call', { tool: 'Grep' }, ($, e, next) =>
    guard($, e, [(e as any).path ?? '', (e as any).glob ?? ''], next),
  ).catch(failed)
  on('tool.call', { tool: 'Bash' }, ($, e, next) => guard($, e, [e.command], next)).catch(failed)
  on('tool.call', { tool: 'PowerShell' }, ($, e, next) => guard($, e, [e.command], next)).catch(failed)
}

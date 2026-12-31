export type ContextSlug = string

declare module 'claude-code' {
  interface PluginState {
    'wiki-context': {
      /** Bumped on each switch so the band redraws. */
      rev: number
      /** The slug switched away from mid-chat, shown in the warning. */
      warnFrom: string | null
      /** True once the person has sent a prompt in this session. */
      prompted: boolean
      /** Cross-customer pattern query mode: the guard lets every customer folder through. */
      cross: boolean
    }
  }
}

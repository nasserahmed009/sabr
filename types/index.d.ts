export type Index = number

declare module 'claude-code' {
  interface PluginState {
    sabr: { index: Index }
  }
}

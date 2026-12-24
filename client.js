window.__ModuleLoader__.load({
  id: 'dsh-cetacean-ui',
  factory() {
    return {
      inject: ['theme'],
      apply(ctx) {
        // M1 placeholder palette: light/dark pairs are required by overrideTokens.
        ctx.effect(() => ctx.theme.overrideTokens('dsh-cetacean-ui', {
          '--dsw-alias-brand-primary': { light: '#0e7490', dark: '#67d7e8' },
          '--dsw-specific-sidebar-fill': { light: '#f2fbfd', dark: '#0e1a20' },
        }))
      },
    }
  },
})

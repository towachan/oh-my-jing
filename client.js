window.__ModuleLoader__.load({
  id: 'oh-my-jing',
  factory() {
    return {
      inject: ['theme'],
      apply(ctx) {
        // placeholder palette: light/dark pairs are required by overrideTokens.
        ctx.effect(() => ctx.theme.overrideTokens('oh-my-jing', {
          '--dsw-alias-brand-primary': { light: '#0e7490', dark: '#67d7e8' },
          '--dsw-specific-sidebar-fill': { light: '#f2fbfd', dark: '#0e1a20' },
        }))
      },
    }
  },
})

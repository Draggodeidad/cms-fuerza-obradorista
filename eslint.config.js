import config from './packages/config/eslint.config.js';

export default [
  ...config,
  {
    files: ['apps/web/src/lib/components/ui/button/button.svelte'],
    rules: { 'svelte/no-navigation-without-resolve': 'off' },
  },
];

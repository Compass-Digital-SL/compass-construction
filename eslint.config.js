import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import tseslint from 'typescript-eslint';

const node = { process: 'readonly', console: 'readonly', Buffer: 'readonly', URL: 'readonly', setTimeout: 'readonly', clearTimeout: 'readonly', fetch: 'readonly' };
const browser = { document: 'readonly', window: 'readonly', location: 'readonly', innerHeight: 'readonly', innerWidth: 'readonly', scrollTo: 'readonly', scrollY: 'readonly', getComputedStyle: 'readonly', PerformanceObserver: 'readonly', sessionStorage: 'readonly', navigator: 'readonly', axe: 'readonly' };

export default [
  { ignores: ['dist/', '.astro/', 'node_modules/', 'tests/output/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  { files: ['*.config.{js,mjs}', 'tools/**', 'tests/**'], languageOptions: { globals: { ...node, ...browser } } },
];

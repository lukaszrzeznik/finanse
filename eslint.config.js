// Bramki jakości (wzór: repozytoria Sparky i DTMS). Zasady i uzasadnienia: AGENTS.md.
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const NIEUZYWANE = ['error', { varsIgnorePattern: '^_', argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }];
const DOSTEP_DO_BAZY = [
  { selector: "CallExpression[callee.property.name='from'][callee.object.name=/^(supabase|klient)$/]", message: 'Komponenty nie sięgają do bazy: użyj funkcji z lib/ (źródło danych). Zob. AGENTS.md.' },
  { selector: "CallExpression[callee.property.name='rpc'][callee.object.name=/^(supabase|klient)$/]", message: 'Komponenty nie wołają RPC: użyj funkcji z lib/. Zob. AGENTS.md.' },
  { selector: "Literal[value=/^#[0-9a-fA-F]{3,8}$/]", message: 'Surowy kolor w komponencie: użyj tokenu CSS (tokeny.css) albo palety w lib/ustawienia. Zob. AGENTS.md.' },
];

export default tseslint.config(
  { ignores: ['**/dist/**', '**/node_modules/**', '.vercel/**', 'web/**', 'pwa/vite.config.ts', 'e2e-raport/**', 'test-results/**', 'playwright-report/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': 'error',
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'as', objectLiteralTypeAssertions: 'never' }],
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/no-unused-vars': NIEUZYWANE,
      'no-unused-vars': 'off',
      'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 150, skipBlankLines: true, skipComments: true }],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'always'],
    },
  },
  {
    files: ['pwa/src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
  {
    files: ['pwa/src/ui/**/*.tsx'],
    ignores: ['pwa/src/ui/Logowanie.tsx'],
    rules: {
      'no-restricted-syntax': ['error', ...DOSTEP_DO_BAZY],
      'no-restricted-globals': ['error', { name: 'confirm', message: 'Bez natywnych okien: użyj dwukrokowego przycisku (zob. Szczegoly.tsx).' }, { name: 'alert', message: 'Bez natywnych okien: pokaż komunikat w interfejsie.' }],
    },
  },
  { files: ['**/*.{js,mjs}'], languageOptions: { globals: { process: 'readonly' } } },
  { files: ['tests/**/*.ts'], rules: { 'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }], 'max-lines-per-function': 'off' } },
  { files: ['supabase/functions/**/*.ts', 'serwis/src/**/*.ts'], rules: { 'no-console': 'off' } },
);

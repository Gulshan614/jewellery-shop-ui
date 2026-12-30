import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      // Pages and components go through their module's api.ts, never axios directly.
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'axios',
              message:
                'Use apiClient from @/core/api/client inside your module api.ts (see docs/ARCHITECTURE.md).',
            },
          ],
        },
      ],
    },
  },
  {
    // The core API layer is the only place allowed to import axios.
    files: ['src/core/api/**/*.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    // These files export hooks/objects next to components on purpose.
    files: ['src/modules/**/index.ts', 'src/app/**/*.tsx', 'src/core/auth/**/*.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
);

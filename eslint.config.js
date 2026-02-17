import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import prettierConfig from 'eslint-config-prettier'

export default tseslint.config(
  // ✅ не линтим конфиги и vite.config.ts
  {
    ignores: ['dist', 'eslint.config.js', 'vite.config.ts'],
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,

  {
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
    languageOptions: {
      globals: globals.browser,
    },
  },

  // ✅ Type-aware ТОЛЬКО для src
  {
    files: ['src/**/*.{ts,tsx}'],
    ...tseslint.configs.recommendedTypeChecked[0],
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ...tseslint.configs.recommendedTypeChecked[1],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.eslint.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },

  prettierConfig,
)

/* eslint-env node */

module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:@typescript-eslint/recommended-requiring-type-checking',
    'plugin:react-hooks/recommended',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    project: true,
    tsconfigRootDir: __dirname,
  },
  plugins: ['react-refresh'],
  rules: {
    // HMR-only hint; context files intentionally co-locate a provider and its hook.
    'react-refresh/only-export-components': 'off',
    '@typescript-eslint/no-non-null-assertion': 'off',

    // Intentional no-op callbacks (e.g. default context values, silent catches).
    '@typescript-eslint/no-empty-function': ['error', { allow: ['arrowFunctions'] }],

    // Allow deliberately-unused args/vars when prefixed with an underscore.
    '@typescript-eslint/no-unused-vars': [
      'warn',
      { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
    ],

    // The service layer intentionally works with dynamically-typed JSON from
    // the backend API. The type-aware "unsafe" family flags every access to
    // that data without catching real bugs, so it is disabled deliberately.
    // The longer-term fix is shared typed API responses (see tech-debt notes).
    '@typescript-eslint/no-explicit-any': 'off',
    '@typescript-eslint/no-unsafe-assignment': 'off',
    '@typescript-eslint/no-unsafe-member-access': 'off',
    '@typescript-eslint/no-unsafe-call': 'off',
    '@typescript-eslint/no-unsafe-return': 'off',
    '@typescript-eslint/no-unsafe-argument': 'off',
    '@typescript-eslint/restrict-template-expressions': 'off',
    '@typescript-eslint/restrict-plus-operands': 'off',
    '@typescript-eslint/no-inferrable-types': 'off',

    // Async handlers on JSX event attributes (onClick={async () => ...}) are a
    // common, safe React pattern; keep the rest of the rule's checks.
    '@typescript-eslint/no-misused-promises': [
      'error',
      { checksVoidReturn: { attributes: false } },
    ],
  },
}

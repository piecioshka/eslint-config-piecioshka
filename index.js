'use strict';

module.exports = {
  parserOptions: require('./parts/parser-options'),
  rules: require('./parts/rules'),
  env: require('./parts/env'),
  overrides: [
    {
      // Config files run in Node.js, whether they are ES modules or CommonJS,
      // so they get Node globals (`process`, `__dirname`, `require`...).
      // `sourceType` stays as is, because `*.config.js` may use `export`.
      files: ['*.config.js', '*.config.mjs'],
      env: { node: true },
    },
    {
      // Keep CommonJS files out of the ES module scope. ESLint 8 loads
      // `.eslintrc.js` with `require()`, so it is always CommonJS.
      files: ['*.cjs', '.eslintrc.js'],
      parserOptions: { sourceType: 'commonjs' },
      env: { node: true, commonjs: true },
    },
    {
      // Jasmine globals (`describe`, `it`, `expect`...) only in test files,
      // so a stray `describe` in production code is reported by `no-undef`.
      files: [
        '*.spec.*',
        '*.test.*',
        '**/test/**',
        '**/tests/**',
        '**/spec/**',
        '**/__tests__/**',
      ],
      env: { jasmine: true },
      rules: {
        // Literal numbers are expected values in assertions
        // (`expect(add(1, 2)).toBe(3)`), not magic numbers.
        'no-magic-numbers': 'off',
      },
    },
  ],
};

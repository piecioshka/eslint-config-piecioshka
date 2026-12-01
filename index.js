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
  ],
};

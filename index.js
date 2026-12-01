'use strict';

module.exports = {
  parserOptions: require('./parts/parser-options'),
  rules: require('./parts/rules'),
  env: require('./parts/env'),
  overrides: [
    {
      // Keep CommonJS files out of the ES module scope.
      files: ['*.cjs'],
      parserOptions: { sourceType: 'commonjs' },
    },
  ],
};

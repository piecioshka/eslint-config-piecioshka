module.exports = {
  parserOptions: {
    ...require('./parts/parser-options'),

    // Support ES2022 syntax
    ecmaVersion: 2022,

    // Support syntax ES2015 Import/Export
    sourceType: 'module',
  },

  // https://eslint.org/docs/user-guide/configuring#specifying-environments
  env: {
    ...require('./parts/env'),
    node: true,
  },

  // https://eslint.org/docs/rules/
  rules: {
    ...require('./parts/rules'),
    'no-magic-numbers': 'off',
  },

  // Same file overrides as the published config (Jasmine globals in tests).
  overrides: require('./index').overrides,

  // List of global variables.
  globals: {},
};

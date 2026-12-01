'use strict';

// https://eslint.org/docs/latest/use/configure/language-options#specifying-parser-options

module.exports = {
  // Support the latest ECMAScript syntax.
  ecmaVersion: 'latest',
  // Support ES2015 Import/Export.
  sourceType: 'module',
  ecmaFeatures: {
    // allow return statements in the global scope
    globalReturn: false,
    // enable JSX
    jsx: false,
  },
};

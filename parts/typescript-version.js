'use strict';

// `@typescript-eslint` 8 supports only TypeScript `<6.1.0`, and TypeScript 7
// (the native Go port) ships no JavaScript API that it could use. In such a
// project npm nests `@typescript-eslint/*` under this package (with its own
// TypeScript 6), so ESLint cannot find the plugin and prints a misleading
// "couldn't find the plugin" error. Fail early with the real reason instead.

const FIRST_UNSUPPORTED_MAJOR = 7;
const SIDE_BY_SIDE_DOCS =
  'https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6.0';

function findTypeScriptVersion(cwd) {
  try {
    const file = require.resolve('typescript/package.json', { paths: [cwd] });
    return require(file).version;
  } catch {
    // No TypeScript in the project: let the parser report it.
    return null;
  }
}

function readSupportedRange() {
  try {
    return require('@typescript-eslint/parser/package.json').peerDependencies
      .typescript;
  } catch {
    return '<6.1.0';
  }
}

function assertSupportedTypeScript(version) {
  if (!version) {
    return;
  }
  const major = Number(version.split('.')[0]);
  if (major < FIRST_UNSUPPORTED_MAJOR) {
    return;
  }
  throw new Error(
    [
      `eslint-config-piecioshka/typescript: TypeScript ${version} is not supported by @typescript-eslint (it needs typescript ${readSupportedRange()}, TypeScript 7.0 has no JavaScript API).`,
      'Keep TypeScript 7 for `tsc` and give @typescript-eslint the TypeScript 6 API',
      `(${SIDE_BY_SIDE_DOCS}):`,
      '',
      '    npm uninstall eslint-config-piecioshka typescript',
      '    npm install -D eslint-config-piecioshka typescript@npm:@typescript/typescript6 @typescript/native@npm:typescript@^7.0.2',
      '',
      'The base config ("piecioshka") works with any TypeScript version.',
    ].join('\n'),
  );
}

module.exports = { findTypeScriptVersion, assertSupportedTypeScript };

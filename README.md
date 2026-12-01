# eslint-config-piecioshka

<!-- prettier-ignore-start -->

[![node version](https://img.shields.io/node/v/eslint-config-piecioshka.svg)](https://www.npmjs.com/package/eslint-config-piecioshka)
[![npm version](https://badge.fury.io/js/eslint-config-piecioshka.svg)](https://badge.fury.io/js/eslint-config-piecioshka)
[![downloads count](https://img.shields.io/npm/dt/eslint-config-piecioshka.svg)](https://www.npmjs.com/package/eslint-config-piecioshka)
[![size](https://packagephobia.com/badge?p=eslint-config-piecioshka)](https://packagephobia.com/result?p=eslint-config-piecioshka)
[![license](https://img.shields.io/npm/l/eslint-config-piecioshka.svg)](https://piecioshka.mit-license.org)
[![github-ci](https://github.com/piecioshka/eslint-config-piecioshka/actions/workflows/ci.yml/badge.svg)](https://github.com/piecioshka/eslint-config-piecioshka/actions/workflows/ci.yml)

<!-- prettier-ignore-end -->

🔨 ESLint configuration of my style. All rules was defined.

## Support `Babel.js`

1. Install:

```bash
npm install -D @babel/eslint-parser
```

2. Set parser in `.eslintrc.json`:

```json
{
  "parser": "@babel/eslint-parser"
}
```

## Support `TypeScript`

1. Install:

```bash
npm install -D typescript eslint-config-piecioshka
```

The parser and plugin (`@typescript-eslint/*`) ship as dependencies of this config, so there is nothing else to install. They support TypeScript `>=4.8.4 <6.1.0`.

2. Extend both configs in `.eslintrc.json` (base first, TypeScript second):

```json
{
  "extends": ["piecioshka", "piecioshka/typescript"]
}
```

### TypeScript 7

TypeScript 7.0 has no JavaScript API, so `@typescript-eslint` 8 cannot use it (no stable or canary release accepts `typescript@7`). In a project with TypeScript 7 `piecioshka/typescript` stops ESLint (8, 9 and 10) with this error:

```text
eslint-config-piecioshka/typescript: TypeScript 7.0.2 is not supported by @typescript-eslint (it needs typescript >=4.8.4 <6.1.0, TypeScript 7.0 has no JavaScript API).
```

Without this check ESLint would print a misleading `ESLint couldn't find the plugin "@typescript-eslint/eslint-plugin"`: npm nests `@typescript-eslint/*` (with a private copy of TypeScript 6) under this package, out of ESLint's reach, and installing the plugin as ESLint suggests ends with `ERESOLVE`.

Keep TypeScript 7 for `tsc` and give `@typescript-eslint` the TypeScript 6 API through npm aliases, as described in [Running side-by-side with TypeScript 6.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6.0). Reinstall this config together with them, otherwise npm leaves `@typescript-eslint/*` nested:

```bash
npm uninstall eslint-config-piecioshka typescript
npm install -D eslint-config-piecioshka typescript@npm:@typescript/typescript6 @typescript/native@npm:typescript@^7.0.2
```

`npx tsc` still runs TypeScript 7. If you do not need TypeScript 7, `npm install -D typescript@6.0 eslint-config-piecioshka` (after the same `npm uninstall`) works too.

The base config (`piecioshka`) does not depend on the TypeScript version, so it works in a project with TypeScript 7 as well.

## CommonJS

The config parses `.js` files as ES modules (`sourceType: "module"`). ESLint v8 does not read the `"type"` field from `package.json`, so it does not know that a project uses CommonJS.

Out of the box:

- `*.cjs` and `.eslintrc.js` are parsed as CommonJS, with Node.js globals (`require`, `module`, `__dirname`...);
- `*.config.js` and `*.config.mjs` get Node.js globals, but stay ES modules, so both `export default` and `module.exports` work there.

In a CommonJS project (no `"type": "module"` in `package.json`), switch the rest of the `.js` files to CommonJS yourself. Keep `*.config.js` out of that override (`excludedFiles`), otherwise `export default` in `vite.config.js` becomes a parsing error:

```json
{
  "extends": "piecioshka",
  "overrides": [
    {
      "files": ["*.js"],
      "excludedFiles": ["*.config.js"],
      "parserOptions": { "sourceType": "commonjs" },
      "env": { "node": true, "commonjs": true }
    }
  ]
}
```

With this override `src/*.js` can use `require` and `module.exports`, while `*.config.js` keeps the built-in behavior (ES module with Node.js globals, so both `export default` and `module.exports` work). Another option is to give ES module files in a CommonJS project the `.mjs` extension.

## Test files

Jasmine globals (`describe`, `it`, `expect`...) are enabled only in test files:

- `*.spec.*` and `*.test.*`;
- everything inside `test/`, `tests/`, `spec/` and `__tests__/` directories (at any depth).

In other files `describe` or `it` is reported by `no-undef`. If your tests live somewhere else (e.g. `e2e/` or `*.cy.js`), enable the globals yourself:

```json
{
  "extends": "piecioshka",
  "overrides": [
    {
      "files": ["e2e/**", "*.cy.js"],
      "env": { "jasmine": true }
    }
  ]
}
```

Use `"env": { "mocha": true }` or `"env": { "jest": true }` there if you run a different test runner.

## Compatibility

Supports `ESLint v8.57+`, `v9` and `v10`. The config is written in the legacy `.eslintrc` format:

- ESLint v8 reads it directly (`extends`);
- ESLint v9 and v10 (flat config) read it through `FlatCompat` from `@eslint/eslintrc`.

CI lints the test fixtures on all three versions (`npm test` on v8, `npm run test:compat` on v9 and v10). `npm run test:packed` installs the packed tarball in fresh projects with ESLint 8, 9 and 10 and TypeScript 6.0 and 7, and lints a JS and a TS file with the configs from this README.

### ESLint v9 / v10 (flat config)

1. Install:

```bash
npm install -D eslint @eslint/eslintrc eslint-config-piecioshka
```

2. Create `eslint.config.js` (ES module):

```js
import { FlatCompat } from '@eslint/eslintrc';

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

export default [
  ...compat.extends('piecioshka'),
  // Optional, for TypeScript (requires `typescript`):
  ...compat.extends('piecioshka/typescript').map((config) => ({
    ...config,
    files: ['**/*.ts'],
  })),
];
```

In a CommonJS project name it `eslint.config.cjs` and use `require('@eslint/eslintrc')`, `__dirname` and `module.exports`.

## Usage

Installation:

```bash
npm install -D eslint eslint-config-piecioshka
```

With ESLint v8, add some ESLint config to your `package.json`:

```json
{
  "scripts": {
    "lint": "eslint ."
  },
  "devDependencies": {
    "eslint": "^8.57.0",
    "eslint-config-piecioshka": "latest"
  },
  "eslintConfig": {
    "extends": "piecioshka"
  }
}
```

Then just run `npm run lint`.

## License

[The MIT License](https://piecioshka.mit-license.org) @ 2026

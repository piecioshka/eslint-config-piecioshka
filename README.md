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

The parser and plugin (`@typescript-eslint/*`) ship as dependencies of this config, so there is nothing else to install.

2. Extend both configs in `.eslintrc.json` (base first, TypeScript second):

```json
{
  "extends": ["piecioshka", "piecioshka/typescript"]
}
```

## CommonJS

The config parses `.js` files as ES modules (`sourceType: "module"`). ESLint v8 does not read the `"type"` field from `package.json`, so it does not know that a project uses CommonJS.

Out of the box:

- `*.cjs` and `.eslintrc.js` are parsed as CommonJS, with Node.js globals (`require`, `module`, `__dirname`...);
- `*.config.js` and `*.config.mjs` get Node.js globals, but stay ES modules, so both `export default` and `module.exports` work there.

In a CommonJS project (no `"type": "module"` in `package.json`), switch the rest of the `.js` files to CommonJS yourself:

```json
{
  "extends": "piecioshka",
  "overrides": [
    {
      "files": ["*.js"],
      "parserOptions": { "sourceType": "commonjs" },
      "env": { "node": true, "commonjs": true }
    }
  ]
}
```

## Compatibility

Requires `ESLint v8` (legacy `.eslintrc` format). ESLint v9+ flat config is not supported yet.

## Usage

Installation:

```bash
npm install -D eslint eslint-config-piecioshka
```

Add some ESLint config to your `package.json`:

```json
{
  "scripts": {
    "lint": "eslint ."
  },
  "devDependencies": {
    "eslint": "^8",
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

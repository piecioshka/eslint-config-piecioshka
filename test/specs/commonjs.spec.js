'use strict';

const path = require('path');
const { ESLint } = require('eslint');

const FIXTURES = path.join(__dirname, '..', 'fixtures');
const BASE_CONFIG = path.join(__dirname, '..', '..', 'index.js');

// Lint with the package config only, ignoring the repository `.eslintrc.js`
// (which enables the `node` env and would hide missing globals).
async function lintWithPackageConfig(file, options = {}) {
  const eslint = new ESLint({
    useEslintrc: false,
    ignore: false,
    overrideConfigFile: BASE_CONFIG,
    ...options,
  });
  const [result] = await eslint.lintFiles([path.join(FIXTURES, file)]);
  return result.messages;
}

function onlyProblems(messages) {
  return messages
    .filter((message) => message.fatal || message.ruleId === 'no-undef')
    .map(({ ruleId, message }) => ({ ruleId, message }));
}

describe('CommonJS files', () => {
  it('should know `require` and `module` in `.cjs` files', async () => {
    const messages = await lintWithPackageConfig('commonjs/module.cjs');
    expect(onlyProblems(messages)).toEqual([]);
  });

  it('should lint `.eslintrc.js` as CommonJS', async () => {
    const messages = await lintWithPackageConfig('commonjs/.eslintrc.js');
    expect(onlyProblems(messages)).toEqual([]);
  });

  it('should know Node globals in a CommonJS `*.config.js`', async () => {
    const messages = await lintWithPackageConfig(
      'config-files/commonjs.config.js',
    );
    expect(onlyProblems(messages)).toEqual([]);
  });

  it('should still parse an ES module `*.config.js`', async () => {
    const messages = await lintWithPackageConfig('config-files/esm.config.js');
    expect(onlyProblems(messages)).toEqual([]);
  });

  it('should know `require` and `module` in `*.config.cjs`', async () => {
    const messages = await lintWithPackageConfig(
      'config-files/commonjs.config.cjs',
    );
    expect(onlyProblems(messages)).toEqual([]);
  });

  it('should report no other errors in the CommonJS fixtures', async () => {
    const files = [
      'commonjs/module.cjs',
      'commonjs/.eslintrc.js',
      'config-files/commonjs.config.js',
      'config-files/commonjs.config.cjs',
      'config-files/esm.config.js',
    ];
    const results = await Promise.all(
      files.map((file) => lintWithPackageConfig(file)),
    );
    const messages = results.flat().map(({ ruleId, message }) => {
      return { ruleId, message };
    });
    expect(messages).toEqual([]);
  });

  it('should let a CommonJS project switch `.js` files to CommonJS', async () => {
    // The override documented in README for projects without
    // `"type": "module"`.
    const messages = await lintWithPackageConfig(
      'config-files/commonjs.config.js',
      {
        overrideConfig: {
          overrides: [
            {
              files: ['*.js'],
              parserOptions: { sourceType: 'commonjs' },
              env: { node: true, commonjs: true },
            },
          ],
        },
      },
    );
    expect(onlyProblems(messages)).toEqual([]);
  });
});

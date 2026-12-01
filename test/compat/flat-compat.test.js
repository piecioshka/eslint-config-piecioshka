'use strict';

// Lints the fixtures with the package config on ESLint v9 and v10 (flat
// config), loaded through `FlatCompat` exactly as README describes.
// Run with `npm run test:compat` (installs this directory first).

const path = require('path');
const assert = require('assert');
const { describe, it } = require('node:test');
const { FlatCompat } = require('@eslint/eslintrc');

const ROOT = path.join(__dirname, '..', '..');
const FIXTURES = path.join(ROOT, 'test', 'fixtures');
const ESLINT_PACKAGES = ['eslint-v9', 'eslint-v10'];

// `resolvePluginsRelativeTo` points at the package root, where
// `@typescript-eslint/*` are installed as its dependencies.
const compat = new FlatCompat({
  baseDirectory: FIXTURES,
  resolvePluginsRelativeTo: ROOT,
});

const flatConfig = [
  ...compat.extends(path.join(ROOT, 'index.js')),
  ...compat.extends(path.join(ROOT, 'typescript.js')).map((config) => {
    return { ...config, files: ['**/*.ts'] };
  }),
];

function createLinter(packageName) {
  const { ESLint } = require(packageName);
  return new ESLint({
    cwd: FIXTURES,
    ignore: false,
    overrideConfigFile: true,
    overrideConfig: flatConfig,
  });
}

async function lint(packageName, file) {
  const [result] = await createLinter(packageName).lintFiles([
    path.join(FIXTURES, file),
  ]);
  return result;
}

function ruleIds(result) {
  return result.messages.map((message) => message.ruleId);
}

function problems(result) {
  return result.messages
    .filter((message) => message.fatal || message.ruleId === 'no-undef')
    .map(({ ruleId, message }) => `${ruleId}: ${message}`);
}

const CLEAN_FILES = [
  'commonjs/module.cjs',
  'commonjs/.eslintrc.js',
  'config-files/commonjs.config.js',
  'config-files/commonjs.config.cjs',
  'config-files/esm.config.js',
];

const TEST_FILES = [
  'test-globals/test/a.spec.js',
  'test-globals/spec/a.js',
  'test-globals/__tests__/a.js',
  'test-globals/src/a.spec.js',
  'test-globals/src/a.test.js',
];

ESLINT_PACKAGES.forEach((packageName) => {
  const { version } = require(`${packageName}/package.json`);

  describe(`ESLint ${version} with FlatCompat`, () => {
    it('should parse modern syntax and know ES2015+ globals', async () => {
      const result = await lint(packageName, 'modern-syntax.js');
      assert.deepStrictEqual(problems(result), []);
    });

    CLEAN_FILES.forEach((file) => {
      it(`should report nothing in \`${file}\``, async () => {
        const result = await lint(packageName, file);
        assert.deepStrictEqual(ruleIds(result), []);
      });
    });

    it('should report Jasmine globals in production code', async () => {
      const result = await lint(packageName, 'test-globals/src/a.js');
      assert.ok(
        problems(result).includes("no-undef: 'describe' is not defined."),
      );
    });

    TEST_FILES.forEach((file) => {
      it(`should know Jasmine globals in \`${file}\``, async () => {
        const result = await lint(packageName, file);
        assert.deepStrictEqual(problems(result), []);
      });
    });

    it('should lint TypeScript files with the TypeScript config', async () => {
      const result = await lint(packageName, 'typescript/sample.ts');
      const ids = ruleIds(result);
      assert.ok(!result.messages.some((message) => message.fatal));
      assert.ok(ids.includes('@typescript-eslint/no-explicit-any'));
      assert.ok(ids.includes('no-var'));
    });

    it('should not use deprecated rules', async () => {
      const results = await Promise.all(
        ['modern-syntax.js', 'typescript/sample.ts'].map((file) => {
          return lint(packageName, file);
        }),
      );
      const deprecated = results
        .flatMap((result) => result.usedDeprecatedRules)
        .map(({ ruleId }) => ruleId);
      assert.deepStrictEqual([...new Set(deprecated)], []);
    });
  });
});

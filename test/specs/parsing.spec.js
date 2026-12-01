'use strict';

const path = require('path');
const { ESLint } = require('eslint');

const FIXTURE = path.join(__dirname, '..', 'fixtures', 'modern-syntax.js');
const BASE_CONFIG = path.join(__dirname, '..', '..', 'index.js');

// Lint with the package config only, ignoring the repository `.eslintrc.js`
// (which overrides `ecmaVersion` and would hide parser problems).
async function lintWithPackageConfig(configPath) {
  const eslint = new ESLint({
    useEslintrc: false,
    overrideConfigFile: configPath,
  });
  const [result] = await eslint.lintFiles([FIXTURE]);
  return result.messages;
}

describe('base config parsing', () => {
  it('should parse modern syntax without parsing errors', async () => {
    const messages = await lintWithPackageConfig(BASE_CONFIG);
    const fatal = messages.filter((message) => message.fatal);
    expect(fatal).toEqual([]);
  });

  it('should know ES2015+ globals like Promise and Map', async () => {
    const messages = await lintWithPackageConfig(BASE_CONFIG);
    const problems = messages.filter((message) => {
      return message.fatal || message.ruleId === 'no-undef';
    });
    expect(problems).toEqual([]);
  });

  it('should parse `.cjs` files as CommonJS', async () => {
    const eslint = new ESLint({
      useEslintrc: false,
      overrideConfigFile: BASE_CONFIG,
    });
    const config = await eslint.calculateConfigForFile('file.cjs');
    expect(config.parserOptions.sourceType).toBe('commonjs');
  });
});

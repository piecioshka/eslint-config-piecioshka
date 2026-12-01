'use strict';

const path = require('path');
const { ESLint } = require('eslint');

const BASE_CONFIG = path.join(__dirname, '..', '..', 'index.js');
const PROJECT = path.join(__dirname, '..', 'fixtures', 'test-globals');

async function lintUndefined(file) {
  const eslint = new ESLint({
    cwd: PROJECT,
    useEslintrc: false,
    ignore: false,
    overrideConfigFile: BASE_CONFIG,
  });
  const [result] = await eslint.lintFiles([path.join(PROJECT, file)]);
  return result.messages
    .filter((message) => message.fatal || message.ruleId === 'no-undef')
    .map(({ message }) => message);
}

describe('Jasmine globals', () => {
  it('should report `describe` and `it` in production code', async () => {
    const messages = await lintUndefined('src/a.js');
    expect(messages).toContain("'describe' is not defined.");
    expect(messages).toContain("'it' is not defined.");
    expect(messages).toContain("'expect' is not defined.");
  });

  const testFiles = [
    'test/a.spec.js',
    'spec/a.js',
    '__tests__/a.js',
    'src/a.spec.js',
    'src/a.test.js',
  ];

  testFiles.forEach((file) => {
    it(`should know Jasmine globals in \`${file}\``, async () => {
      expect(await lintUndefined(file)).toEqual([]);
    });
  });

  async function magicNumbersSeverity(file) {
    const eslint = new ESLint({
      cwd: PROJECT,
      useEslintrc: false,
      overrideConfigFile: BASE_CONFIG,
    });
    const config = await eslint.calculateConfigForFile(
      path.join(PROJECT, file),
    );
    return config.rules['no-magic-numbers'][0];
  }

  it('should not report magic numbers in test files', async () => {
    expect(await magicNumbersSeverity('test/a.spec.js')).toBe('off');
    expect(await magicNumbersSeverity('src/a.test.js')).toBe('off');
  });

  it('should still report magic numbers in production code', async () => {
    expect(await magicNumbersSeverity('src/a.js')).toBe('warn');
  });
});

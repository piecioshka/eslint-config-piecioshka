'use strict';

const fs = require('fs');
const path = require('path');
const { ESLint } = require('eslint');

const ROOT = path.join(__dirname, '..', '..');
const BASE_CONFIG = path.join(ROOT, 'index.js');
const PROJECT = path.join(__dirname, '..', 'fixtures', 'cjs-project');

// Take the `.eslintrc.json` example from the "CommonJS" section of README,
// so the test fails when the documented override stops working.
function readReadmeCommonJsConfig() {
  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  const section = readme.split(/^## /m).find((part) => {
    return part.startsWith('CommonJS');
  });
  const match = section.match(/```json\n([\s\S]*?)```/);
  return JSON.parse(match[1]);
}

async function lintProject(files) {
  const config = readReadmeCommonJsConfig();
  const eslint = new ESLint({
    cwd: PROJECT,
    useEslintrc: false,
    ignore: false,
    // `extends: "piecioshka"` points to this repository.
    overrideConfig: { ...config, extends: BASE_CONFIG },
  });
  const results = await eslint.lintFiles(
    files.map((file) => path.join(PROJECT, file)),
  );
  return results.flatMap((result) => {
    return result.messages.map(({ ruleId, message }) => {
      return { file: path.relative(PROJECT, result.filePath), ruleId, message };
    });
  });
}

describe('README: CommonJS project override', () => {
  it('should extend the base config', () => {
    expect(readReadmeCommonJsConfig().extends).toBe('piecioshka');
  });

  it('should lint a CommonJS `.js` file without `no-undef`', async () => {
    expect(await lintProject(['src/index.js'])).toEqual([]);
  });

  it('should still parse `export default` in `vite.config.js`', async () => {
    expect(await lintProject(['vite.config.js'])).toEqual([]);
  });

  it('should accept `module.exports` in `jest.config.js`', async () => {
    expect(await lintProject(['jest.config.js'])).toEqual([]);
  });

  it('should parse `export default` in `vite.config.mjs`', async () => {
    expect(await lintProject(['vite.config.mjs'])).toEqual([]);
  });
});

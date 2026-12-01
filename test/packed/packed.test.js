'use strict';

// Installs the packed tarball (`npm pack`) in fresh projects under `tmp/`,
// next to ESLint 8, 9 or 10 and TypeScript 6.0 or 7, and lints a JS and a TS
// file with the configs from README, exactly as a user would. Unlike
// `test:compat`, nothing is resolved from the repository: plugins and the
// parser are found (or not) the way npm laid them out in the project.
// Run with `npm run test:packed` (needs network access to the npm registry).

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execFile } = require('child_process');
const { promisify } = require('util');
const { describe, it, before } = require('node:test');

const run = promisify(execFile);

const ROOT = path.join(__dirname, '..', '..');
const WORKDIR = path.join(ROOT, 'tmp', 'packed');
const ESLINT_VERSIONS = ['8', '9', '10'];
const TYPESCRIPT_VERSIONS = ['6.0', '7'];
const TIMEOUT = 5 * 60 * 1000;

const JS_SOURCE = 'var answer = 1;\nexport default answer;\n';
const TS_SOURCE = 'const answer: any = 1;\nexport default answer;\n';

// Take the configs from README, so the test fails when the docs drift.
function readReadmeBlock(heading, lang) {
  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  const section = readme.slice(readme.indexOf(heading));
  const match = section.match(new RegExp(`\`\`\`${lang}\\n([\\s\\S]*?)\`\`\``));
  assert.ok(match, `README has no \`${lang}\` block after "${heading}"`);
  return match[1];
}

const ESLINTRC = readReadmeBlock('2. Extend both configs', 'json');
const FLAT_CONFIG = readReadmeBlock('### ESLint v9 / v10', 'js');

// The same configs without the TypeScript part.
const BASE_ESLINTRC = JSON.stringify({ extends: 'piecioshka' });
const BASE_FLAT_CONFIG = [
  "import { FlatCompat } from '@eslint/eslintrc';",
  'const compat = new FlatCompat({ baseDirectory: import.meta.dirname });',
  "export default [...compat.extends('piecioshka')];",
  '',
].join('\n');

function isFlat(eslintVersion) {
  return eslintVersion !== '8';
}

function writeProject(dir, eslintVersion) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
  const pkg = { name: path.basename(dir), private: true, type: 'module' };
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg));
  fs.writeFileSync(path.join(dir, 'src', 'a.js'), JS_SOURCE);
  fs.writeFileSync(path.join(dir, 'src', 'b.ts'), TS_SOURCE);
  if (isFlat(eslintVersion)) {
    fs.writeFileSync(path.join(dir, 'eslint.config.js'), FLAT_CONFIG);
    fs.writeFileSync(path.join(dir, 'base.config.js'), BASE_FLAT_CONFIG);
  } else {
    fs.writeFileSync(path.join(dir, '.eslintrc.json'), ESLINTRC);
    fs.writeFileSync(path.join(dir, 'base.eslintrc.json'), BASE_ESLINTRC);
  }
}

async function install(dir, tarball, eslintVersion, typescriptVersion) {
  const deps = [
    tarball,
    `eslint@${eslintVersion}`,
    `typescript@${typescriptVersion}`,
  ];
  if (isFlat(eslintVersion)) {
    deps.push('@eslint/eslintrc');
  }
  await run('npm', ['install', '-D', '--no-audit', '--no-fund', ...deps], {
    cwd: dir,
  });
}

// Resolves with the exit code instead of rejecting on problems (1) or
// configuration errors (2).
async function eslint(dir, args) {
  const bin = path.join(dir, 'node_modules', 'eslint', 'bin', 'eslint.js');
  try {
    const { stdout } = await run(process.execPath, [bin, ...args], {
      cwd: dir,
    });
    return { code: 0, stdout, stderr: '' };
  } catch (error) {
    return { code: error.code, stdout: error.stdout, stderr: error.stderr };
  }
}

function ruleIds(stdout) {
  return JSON.parse(stdout).flatMap((result) => {
    return result.messages.map((message) => message.ruleId);
  });
}

function baseConfigArgs(eslintVersion) {
  return isFlat(eslintVersion)
    ? ['--config', 'base.config.js']
    : ['--no-eslintrc', '--config', 'base.eslintrc.json'];
}

let tarball;

// `    npm install ...` lines of the error, as argument lists for `npm`.
function readAdviceCommands(stderr) {
  return stderr
    .split('\n')
    .filter((line) => line.startsWith('    npm '))
    .map((line) => {
      const args = line.trim().split(/\s+/).slice(1);
      if (args[0] !== 'install') {
        return args;
      }
      return args.map((arg) => {
        return arg === 'eslint-config-piecioshka' ? tarball : arg;
      });
    });
}

before(async () => {
  fs.mkdirSync(WORKDIR, { recursive: true });
  const { stdout } = await run(
    'npm',
    ['pack', '--json', '--pack-destination', WORKDIR],
    { cwd: ROOT },
  );
  tarball = path.join(WORKDIR, JSON.parse(stdout)[0].filename);
});

ESLINT_VERSIONS.forEach((eslintVersion) => {
  TYPESCRIPT_VERSIONS.forEach((typescriptVersion) => {
    const name = `eslint${eslintVersion}-typescript${typescriptVersion}`;
    const dir = path.join(WORKDIR, name);
    const options = { timeout: TIMEOUT };

    describe(`packed tarball: ESLint ${eslintVersion}, TypeScript ${typescriptVersion}`, () => {
      before(async () => {
        writeProject(dir, eslintVersion);
        await install(dir, tarball, eslintVersion, typescriptVersion);
      }, options);

      it('should lint JS with the base config', options, async () => {
        const result = await eslint(dir, [
          ...baseConfigArgs(eslintVersion),
          '--format',
          'json',
          'src/a.js',
        ]);
        assert.strictEqual(result.code, 1, result.stderr);
        assert.deepStrictEqual(ruleIds(result.stdout), ['no-var']);
      });

      if (typescriptVersion === '7') {
        let advice = '';

        it(
          'should explain that TypeScript 7 is not supported',
          options,
          async () => {
            const result = await eslint(dir, ['src/a.js', 'src/b.ts']);
            assert.strictEqual(result.code, 2, result.stdout);
            assert.match(
              result.stderr,
              /TypeScript 7\.0\.\d+ is not supported by @typescript-eslint/,
            );
            advice = result.stderr;
          },
        );

        // Run the commands from the error message, with the tarball in place
        // of the package name, as a user with an existing project would.
        it(
          'should lint TS and keep `tsc` 7 after following the advice',
          options,
          async () => {
            const commands = readAdviceCommands(advice);
            assert.strictEqual(commands.length, 2, advice);
            for (const args of commands) {
              await run('npm', [...args, '--no-audit', '--no-fund'], {
                cwd: dir,
              });
            }
            const result = await eslint(dir, ['--format', 'json', 'src/b.ts']);
            assert.strictEqual(result.code, 1, result.stderr);
            assert.deepStrictEqual(ruleIds(result.stdout), [
              '@typescript-eslint/no-explicit-any',
            ]);
            const tsc = path.join(dir, 'node_modules', '.bin', 'tsc');
            const { stdout } = await run(tsc, ['--version'], { cwd: dir });
            assert.match(stdout, /Version 7\./);
          },
        );
        return;
      }

      it('should lint JS and TS with the README config', options, async () => {
        const result = await eslint(dir, [
          '--format',
          'json',
          'src/a.js',
          'src/b.ts',
        ]);
        assert.strictEqual(result.code, 1, result.stderr);
        const ids = ruleIds(result.stdout);
        assert.ok(ids.includes('no-var'), ids.join(', '));
        assert.ok(
          ids.includes('@typescript-eslint/no-explicit-any'),
          ids.join(', '),
        );
      });
    });
  });
});

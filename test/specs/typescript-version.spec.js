'use strict';

const {
  findTypeScriptVersion,
  assertSupportedTypeScript,
} = require('../../parts/typescript-version');

describe('TypeScript version check', () => {
  ['4.8.4', '5.9.3', '6.0.3'].forEach((version) => {
    it(`should accept TypeScript ${version}`, () => {
      expect(() => assertSupportedTypeScript(version)).not.toThrow();
    });
  });

  it('should accept a project without TypeScript', () => {
    expect(() => assertSupportedTypeScript(null)).not.toThrow();
  });

  ['7.0.2', '7.1.0-dev.20261201.1', '8.0.0'].forEach((version) => {
    it(`should explain why TypeScript ${version} fails`, () => {
      expect(() => assertSupportedTypeScript(version)).toThrowError(
        new RegExp(
          `TypeScript ${version.replace(/\./g, '\\.')} is not supported`,
        ),
      );
    });
  });

  it('should tell how to keep TypeScript 7 next to the TypeScript 6 API', () => {
    expect(() => assertSupportedTypeScript('7.0.2')).toThrowError(
      /npm install -D eslint-config-piecioshka typescript@npm:@typescript\/typescript6 @typescript\/native@npm:typescript@\^7/,
    );
  });

  it('should find the TypeScript version of the project', () => {
    const { version } = require('typescript/package.json');
    expect(findTypeScriptVersion(__dirname)).toBe(version);
  });

  it('should return null when TypeScript is not installed', () => {
    expect(findTypeScriptVersion('/')).toBeNull();
  });
});

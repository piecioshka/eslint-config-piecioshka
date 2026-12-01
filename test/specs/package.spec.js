'use strict';

const pkg = require('../../package.json');

describe('package.json', () => {
  // `@typescript-eslint/*` declare the supported TypeScript range themselves.
  // A `typescript` peer here (even an optional one) makes npm fail with
  // ERESOLVE in projects on TypeScript 7, also for the base config.
  it('should not declare `typescript` as a peer dependency', () => {
    expect(pkg.peerDependencies.typescript).toBeUndefined();
  });
});

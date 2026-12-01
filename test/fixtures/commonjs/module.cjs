'use strict';

const path = require('path');

function resolveFile(name) {
  return path.join(__dirname, name);
}

module.exports = { resolveFile };

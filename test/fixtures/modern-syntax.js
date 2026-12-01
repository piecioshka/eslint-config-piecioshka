'use strict';

import { readFile } from './dependency.js';

const LIMIT = 2;
let count = 0;

class Counter {
  constructor(start) {
    this.value = start;
  }

  increment() {
    this.value += 1;
    return this.value;
  }
}

const double = (value) => value * LIMIT;

export async function load(source) {
  const result = await source?.fetch?.();
  const cache = new Map([[result, readFile]]);
  await Promise.resolve(cache);
  return result ?? double(count);
}

count += new Counter(count).increment();

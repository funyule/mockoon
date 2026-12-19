#!/usr/bin/env node

process.env.NODE_ENV = 'development';

require('tsx/cjs');

(async () => {
  const oclif = await import('@oclif/core');
  await oclif.execute({ development: true, dir: __dirname });
})();

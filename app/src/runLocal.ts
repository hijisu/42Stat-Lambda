import { handler } from './index.js';

handler()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error('lambda run failed', e);
    process.exit(1);
  });

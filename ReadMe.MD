# @instago/utest

Ultra-light unit test harness you can run inside workflows. Define tests, run them, and get console output plus a summary.

- Version: 1.0.0
- Entry: index.js
- Exports: `{ test, expect, assert, run, reset }`
- Dependencies: `env@1.0.0` (for quiet flag)

## Example
```js
const t = require('utest@1.0.0');

t.test('adds', () => { t.expect(1+2).toBe(3); });
const result = await t.run({ quiet: false });
```

## Notes
- Quiet mode via opts or `env.utest.quiet`.

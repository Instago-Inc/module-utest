# module/utest - V8 module

Make quick, readable checks in your flows without pulling in heavy tooling. This module gives you a tiny test harness with clear pass/fail output so you can validate logic where it runs.

It is designed to be simple to drop into scripts that already use the V8 runtime. Learn more about the platform at https://instago.ai.

## Technical reference

Exports:
- `test(name, fn)`
- `expect(value)` -> matchers
- `assert(condition, message?)`
- `run(options?)` -> `{ ok, data }`
- `reset()`

Usage:
- `test(name, fn)` registers a test; `fn` can be sync or async.
- `expect(value)` returns matchers: `toBe`, `toEqual`, `toBeTruthy`, `toBeFalsy`, `toContain`, `toMatch`.
- `assert(condition, message?)` throws if `condition` is falsy.
- `run(options?)` executes registered tests and returns `{ ok, data }` where `data` is `{ total, passed, failed, ms }`.
- `reset()` clears registered tests and results.

Configuration:
- `utest.quiet` (optional, env): when `true`, `1`, or `true` string, suppress per-test logging.
- `run` options: `quiet`/`silent` and `stopOnFail`/`bail` (all optional).

Examples:
```js
const t = require('utest@latest');

t.test('adds', () => {
  t.expect(1 + 2).toBe(3);
});

const result = await t.run({ quiet: false });
// result -> { ok: true, data: { total, passed, failed, ms } }
```

```js
const t = require('utest@latest');

t.test('async work', async () => {
  const value = await someAsync();
  t.assert(value, 'value required');
});

const result = await t.run({ stopOnFail: true, quiet: true });
```

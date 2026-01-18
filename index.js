// Ultra-light unit test harness for hgi-v8
// Usage in a test file:
//   const t = require('utest@latest');
//   t.test('adds', () => { t.expect(1+2).toBe(3); });
//   await t.run();

(function(){
  const ROOT = (typeof globalThis === 'object' && globalThis) || this;
  const log = require('log@latest').create('utest');
  const state = ROOT.__UTEST_STATE__ || (ROOT.__UTEST_STATE__ = { tests: [], running: false, results: [] });

  function test(name, fn){
    if (typeof name !== 'string' || !name) throw new Error('utest.test: name required');
    if (typeof fn !== 'function') throw new Error('utest.test: fn required');
    state.tests.push({ name, fn });
  }

  function assert(cond, msg){ if (!cond) throw new Error(msg || 'Assertion failed'); }

  function isEqual(a, b){
    if (a === b) return true;
    if (typeof a !== typeof b) return false;
    if (a && b && typeof a === 'object'){
      const ak = Object.keys(a), bk = Object.keys(b);
      if (ak.length !== bk.length) return false;
      for (const k of ak){ if (!isEqual(a[k], b[k])) return false; }
      return true;
    }
    return false;
  }

  function expect(val){
    return {
      toBe: (v) => { if (val !== v) throw new Error('Expected ' + JSON.stringify(val) + ' to be ' + JSON.stringify(v)); },
      toEqual: (v) => { if (!isEqual(val, v)) throw new Error('Expected deep equal'); },
      toBeTruthy: () => { if (!val) throw new Error('Expected truthy'); },
      toBeFalsy: () => { if (val) throw new Error('Expected falsy'); },
      toContain: (x) => { if (!Array.isArray(val) || val.indexOf(x) < 0) throw new Error('Expected array to contain value'); },
      toMatch: (re) => { const r = (re instanceof RegExp) ? re : new RegExp(String(re)); if (!r.test(String(val))) throw new Error('Expected value to match'); }
    };
  }

  async function run(opts){
    const started = Date.now();
    const stopOnFail = !!(opts && (opts.stopOnFail || opts.bail));
    const quietEnv = (() => {
      const v = sys.env.get('utest.quiet');
      return v === true || v === '1' || v === 'true';
    })();
    const quiet = !!(opts && (opts.quiet || opts.silent)) || quietEnv || (ROOT && ROOT.__UTEST_QUIET__===true);
    if (state.running) return { ok:false, error: 'already running' };
    state.running = true; state.results.length = 0;
    let passed = 0, failed = 0;
    for (const t of state.tests){
      const ts = Date.now();
      try {
        const r = t.fn();
        if (r && typeof r.then === 'function') await r;
        const ms = Date.now() - ts;
        state.results.push({ name: t.name, ok: true, ms });
        if (!quiet){
          log.info(`[OK] ${t.name} (${ms} ms)`);
          log.info(JSON.stringify({ mod: 'utest', name: t.name, ok: true, ms }));
        }
        passed++;
      } catch (e){
        const ms = Date.now() - ts;
        const err = (e && (e.message || String(e))) || 'unknown';
        state.results.push({ name: t.name, ok: false, error: err, ms });
        if (!quiet){
          log.error(`[ERR] ${t.name} (${ms} ms): ${err}`);
          log.error(JSON.stringify({ mod: 'utest', name: t.name, ok: false, error: err, ms }));
        }
        failed++;
        if (stopOnFail) break;
      }
    }
    state.running = false;
    const totalMs = Date.now() - started;
    const summary = { total: state.tests.length, passed, failed, ms: totalMs };
    if (!quiet){
      const head = failed ? '[ERR]' : '[OK]';
      log.info(`${head} Summary: ${passed}/${state.tests.length} passed in ${totalMs} ms`);
      log.info(JSON.stringify({ mod: 'utest', summary }));
    }
    return { ok: failed === 0, data: summary };
  }

  function reset(){ state.tests.length = 0; state.results.length = 0; state.running = false; }

  module.exports = { test, expect, assert, run, reset };
})();

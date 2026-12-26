// Jalankan: node lib/puzzle.test.ts
import assert from "node:assert/strict";
import { arrangements, lap, makePuzzle, solves } from "./puzzle.ts";

for (let zone = 0; zone < 6; zone++) {
  for (let level = 0; level < 5; level++) {
    const began = performance.now();
    let slowest = 0;
    for (let i = 0; i < 300; i++) {
      const t = performance.now();
      const p = makePuzzle(zone, level);
      slowest = Math.max(slowest, performance.now() - t);
      if (p.kind === "chain") {
        assert.ok(solves(p, p.solution));
        assert.equal(new Set(p.solution).size, p.slots);
        assert.ok(arrangements(p.tray.length, p.slots).some((o) => !solves(p, o)));
      } else if (p.kind === "mystery") {
        assert.equal(new Set(p.options).size, 4);
        assert.ok(p.options.includes(p.rule.f(p.ask)));
        assert.ok(!p.feeds.includes(p.ask));
        assert.ok([...p.feeds, p.ask].every((x) => p.rule.f(x) >= 0));
      } else if (p.kind === "gate") {
        const right = p.options.filter((o) => p.balls.every((b) => o.f(b.v) === b.gold));
        assert.deepEqual(right, [p.options[p.answer]]);
      } else {
        assert.equal(lap(p.machines[p.solution.machine], p.start, p.solution.laps), p.target);
      }
    }
    console.log(`bagian ${zone + 1} tingkat ${level + 1}: ok (${Math.round(performance.now() - began)} ms, terlama ${Math.round(slowest)} ms)`);
  }
}

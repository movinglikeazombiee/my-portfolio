
const Calc = (() => {
  const SECTIONS = [1.5, 2.5, 4, 6, 10, 16, 25, 35];
  const BREAKERS = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125];

  const AMPS = {
    1: { A2: [14, 18.5, 25, 32, 43, 57, 75, 92], B2: [16.5, 23, 30, 38, 52, 69, 90, 111], C: [19.5, 27, 36, 46, 63, 85, 112, 138] },
    3: { A2: [13, 17.5, 23, 29, 39, 52, 68, 83], B2: [15, 20, 27, 34, 46, 62, 80, 99], C: [17.5, 24, 32, 41, 57, 76, 96, 119] },
  };
  const TEMP = { 25: 1.06, 30: 1, 35: 0.94, 40: 0.87, 45: 0.79 };
  const RHO = 0.0225, X = 0.00008;
  const DROP = { light: 3, power: 5 };
  const LINE = { light: { min: 1.5, max: 10, cos: 0.95 }, socket: { min: 2.5, max: 16, cos: 0.95 }, stove: { min: 6, max: 125, cos: 1 }, single: { min: 2.5, max: 125, cos: 0.95 } };

  const current = (kw, phases, cos) => kw * 1000 / (phases === 3 ? Math.sqrt(3) * 400 * cos : 230 * cos);

  function drop(amps, len, section, phases, cos) {
    const b = phases === 3 ? 1 : 2, sin = Math.sqrt(1 - cos * cos);
    const volts = b * (RHO * len / section * cos + X * len * sin) * amps;
    return volts / 230 * 100;
  }

  function pick({ kw, phases = 1, len = 15, way = "C", temp = 30, line = "single" }) {
    const rule = LINE[line], cos = rule.cos, amps = current(kw, phases, cos), limit = line === "light" ? DROP.light : DROP.power;
    const breaker = BREAKERS.find((b) => b >= amps);
    if (!breaker || breaker > rule.max) {
      return { ok: false, amps, reason: rule.max === 125 ? "load" : "line", max: rule.max };
    }
    let why = "";
    for (let i = 0; i < SECTIONS.length; i++) {
      const section = SECTIONS[i];
      if (section < rule.min) continue;
      const allowed = AMPS[phases][way][i] * TEMP[temp];
      if (allowed < breaker) { why = "heat"; continue; }
      const loss = drop(amps, len, section, phases, cos);
      if (loss > limit) { why = "drop"; continue; }
      return { ok: true, amps, section, breaker, allowed, drop: loss, limit, why: why || "min" };
    }
    return { ok: false, amps, reason: why === "drop" ? "length" : "load" };
  }

  return { SECTIONS, BREAKERS, current, drop, pick };
})();

const byId = id => document.getElementById(id);
const controls = byId("controls");
const time = byId("time");
const dt = 0.01;
const duration = 8;
const target = 1;
const names = {open: "Open loop", p: "P", pd: "PD"};
const units = {mass: "kg", stiffness: "N/m", damping: "N·s/m", kp: "N/m", kd: "N·s/m"};
const gridColor = "var(--line)";
let runs;
let positionRange;
let animation;

function simulate(mode, {mass, stiffness, damping, kp, kd, push}) {
  let position = 0;
  let velocity = 0;
  const samples = [];

  for (let index = 0; index <= Math.round(duration / dt); index++) {
    const elapsed = index * dt;
    const disturbance = push && elapsed >= 4 ? 2 : 0;
    const proportional = kp * (target - position);
    const force = {open: 4, p: proportional, pd: proportional - kd * velocity}[mode];

    samples.push({time: elapsed, position, force, disturbance});
    velocity += (force + disturbance - stiffness * position - damping * velocity) / mass * dt;
    position += velocity * dt;
  }

  return samples;
}

function chart(svg, traces, values, stepped = false) {
  const width = svg.clientWidth;
  const left = 45;
  const right = width - 12;
  const top = 10;
  const bottom = 142;
  const low = Math.min(0, ...values);
  const high = Math.max(1, ...values);
  const x = elapsed => left + (right - left) * elapsed / duration;
  const y = value => bottom - (bottom - top) * (value - low) / (high - low);
  svg.setAttribute("viewBox", `0 0 ${width} 168`);

  const grid = Array.from({length: 5}, (_, index) => {
    const value = low + (high - low) * index / 4;
    const vertical = y(value);
    const horizontal = x(index * 2);
    return `
      <path d="M${left},${vertical}H${right} M${horizontal},${top}V${bottom}"
            stroke="${gridColor}" fill="none"/>
      <text x="${left - 5}" y="${vertical + 4}" text-anchor="end">${+value.toFixed(2)}</text>
      <text x="${horizontal}" y="161" text-anchor="middle">${index * 2}${index === 4 ? " s" : ""}</text>`;
  }).join("");

  const paths = traces.map(({color, samples, field, dash}) => {
    const data = samples.map((sample, index) => {
      const point = `${x(sample.time).toFixed(2)},${y(sample[field]).toFixed(2)}`;
      if (index === 0) return "M" + point;
      return stepped ? `H${x(sample.time).toFixed(2)}V${y(sample[field]).toFixed(2)}` : "L" + point;
    }).join("");
    return `<path d="${data}" fill="none" stroke="${color}" stroke-width="2"
                  ${dash ? 'stroke-dasharray="' + dash + '"' : ''}/>`;
  }).join("");

  svg.innerHTML = grid + paths + `
    <line data-cursor y1="${top}" y2="${bottom}" stroke="var(--ink)" opacity=".45"
          x1="${left}" x2="${left}" data-left="${left}" data-right="${right}"/>`;
}

function drawCharts() {
  const mode = byId("selected").value;
  const active = runs[mode];
  const reference = [{time: 0, value: target}, {time: duration, value: target}];
  chart(byId("position"), [
    {color: "var(--ink)", samples: reference, field: "value", dash: "5 4"},
    ...Object.entries(runs).map(([key, samples]) => ({
      color: `var(--${key})`, samples, field: "position"
    })),
  ], positionRange);

  chart(byId("force"), [
    {color: `var(--${mode})`, samples: active, field: "force"},
    {color: "var(--push)", samples: active, field: "disturbance", dash: "2 4"},
  ], active.flatMap(sample => [sample.force, sample.disturbance]), true);

  const key = byId("command-key");
  key.style.setProperty("--trace", `var(--${mode})`);
  key.textContent = names[mode] + " command";
  const peak = Math.max(...active.map(sample => sample.position));
  const final = active.at(-1).position;
  byId("summary").textContent = `${names[mode]} · Peak ${peak.toFixed(2)} m · At 8 s: ${final.toFixed(2)} m`;
  drawCursor();
}

function drawCursor() {
  const elapsed = Number(time.value);
  const mode = byId("selected").value;
  const sample = runs[mode][Math.round(elapsed / dt)];
  for (const cursor of document.querySelectorAll("[data-cursor]")) {
    const {left, right} = cursor.dataset;
    const x = Number(left) + (right - left) * elapsed / duration;
    cursor.setAttribute("x1", x);
    cursor.setAttribute("x2", x);
  }
  const guide = byId("guide");
  const low = Math.min(...positionRange);
  const high = Math.max(...positionRange);
  const guideX = position => 12 + (guide.clientWidth - 24) * (position - low) / (high - low);
  const origin = guideX(0);
  const mass = guideX(sample.position);
  byId("rail").setAttribute("x1", "12");
  byId("rail").setAttribute("x2", guide.clientWidth - 12);
  byId("spring").setAttribute("x1", origin);
  byId("spring").setAttribute("x2", mass);
  byId("target-mark").setAttribute("x1", guideX(target));
  byId("target-mark").setAttribute("x2", guideX(target));
  byId("block").setAttribute("x", mass - 9);
  byId("block").setAttribute("fill", `var(--${mode})`);
  byId("sample").textContent = `${names[mode]} at ${elapsed.toFixed(2)} s · ${sample.position.toFixed(2)} m · ${sample.force.toFixed(2)} N commanded`;
}

function update() {
  const settings = {push: byId("push").checked};
  for (const [id, unit] of Object.entries(units)) {
    settings[id] = Number(byId(id).value);
    controls.querySelector(`output[for="${id}"]`).textContent = `${settings[id]} ${unit}`;
  }
  runs = Object.fromEntries(Object.keys(names).map(mode => [mode, simulate(mode, settings)]));
  positionRange = [0, target, ...Object.values(runs).flatMap(samples => samples.map(sample => sample.position))];
  drawCharts();
}

controls.addEventListener("input", event => {
  if (event.target === byId("selected")) drawCharts();
  else update();
});
byId("reset-controls").addEventListener("click", () => {
  cancelAnimationFrame(animation);
  controls.reset();
  time.value = 0;
  update();
});
time.addEventListener("input", () => {
  cancelAnimationFrame(animation);
  drawCursor();
});
byId("play").addEventListener("click", () => {
  cancelAnimationFrame(animation);
  const start = performance.now();
  function advance(now) {
    const elapsed = Math.min(duration, (now - start) / 1000);
    time.value = elapsed.toFixed(2);
    drawCursor();
    if (elapsed < duration) animation = requestAnimationFrame(advance);
  }
  animation = requestAnimationFrame(advance);
});

update();
new ResizeObserver(drawCharts).observe(byId("position"));

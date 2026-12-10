# Module 1 — Feedback Thinking and Simulation Fundamentals

**Estimated effort:** 10–12 hours

**Goal:** move a simulated cart to a target position, then explain why feedback
needs the correct sign and why controller gain is a trade-off.

**Prerequisite:** [Module 0 — Development Environment](../module-0-environment.md).

## By the end, you will be able to

- Identify the signals in a **[feedback loop](#1-orient-yourself-10-minutes)**.
- Run a **[fixed-step simulation](#2-build-the-simulation-90-minutes)**.
- Compare **[open-loop](#3-experiment-open-loop-90-minutes)**,
  **[bang-bang](#4-experiment-bang-bang-control-90-minutes)**, and
  **[proportional control](#5-experiment-proportional-control-2-hours)**.
- Use **[response metrics](#7-measure-and-report-90-minutes)** to compare runs.

---

## What you will build

The cart gains speed when the actuator pushes it. Drag opposes its motion,
and an external push can change its path even when the command stays fixed.
Use a fixed-step simulation of this cart with viscous drag.

\[
\dot{x}=v, \qquad \dot{v}=\frac{u+d-bv}{m}
\]

where `x` is position, `v` velocity, `u` commanded force, `d` an external
push, `b` drag, and `m` mass. Log time, reference, position, velocity, error,
and control command at every step.

---

## 1. Orient yourself — 10 minutes

The challenge is simple: a cart starts at rest and must reach a position
reference. Label the parts of this loop before writing code.

For the cart-position problem:

| Term | Meaning |
|---|---|
| Plant | The cart and its mass |
| Reference `r` | Desired position |
| Output `y` | Measured cart position |
| Error `e = r - y` | Difference between target and measured position |
| Controller | Rule that turns error into a force command |
| Actuator | Force source that applies the command |
| Sensor | Position measurement |
| Disturbance `d` | External push or unmodeled force |

### Stop and predict

For `r = 1 m`, predict the signs of `e` and `u` when the cart is at `x = 0 m`
and at `x = 2 m`. With negative feedback, a cart left of the target needs a
positive force; a cart right of it needs a negative force.

<details markdown="1">
<summary>Solution</summary>

```mermaid
flowchart LR
    R[Reference r] -->|positive input| E[Error e = r - y]
    S[Sensor: measured position y] -->|feedback| E
    D[Disturbance: external push d] --> P
    D ~~~ A
    E --> C[Controller]
    C --> A[Actuator: force command u]
    A --> P[Plant: cart, mass, and drag]
    P --> S
```

| Cart position | Error `e = r - x` | Command `u = Kp e` when `Kp > 0` |
|---:|---:|---:|
| `x = 0 m` | `+1 m` | Positive: push right |
| `x = 2 m` | `-1 m` | Negative: push left |

The command always points toward the reference. This is negative feedback:
the controller reduces the error instead of increasing it.
</details>

<div class="quiz" data-answer="positive" data-explanation="With positive gain and a positive position error, the command pushes the cart toward the target.">
  <fieldset>
    <legend>What sign must the force command have when the cart is left of the target and Kp is positive?</legend>
    <label><input type="radio" name="m1-sign" value="negative"> Negative</label>
    <label><input type="radio" name="m1-sign" value="zero"> Zero</label>
    <label><input type="radio" name="m1-sign" value="positive"> Positive</label>
  </fieldset>
  <button type="button" class="quiz-check">Check answer</button>
  <p class="quiz-result" aria-live="polite"></p>
</div>

---

## 2. Build the simulation — 90 minutes

Use one timestep `dt` throughout. This starter has explicit parameters and
returns the complete log needed for plots and metrics:

```python
def simulate(controller, *, mass=1.0, drag=1.0, reference=1.0,
             dt=0.01, duration=10.0, disturbance=lambda time: 0.0):
    """Simulate the cart at a fixed timestep and return its time-series log."""
    position = velocity = 0.0
    log = {name: [] for name in
           ("time", "reference", "position", "velocity", "error", "control")}
    for step in range(round(duration / dt)):
        time = step * dt
        error = reference - position
        control = controller(error)
        acceleration = (control + disturbance(time) - drag * velocity) / mass
        velocity += acceleration * dt
        position += velocity * dt
        for name, value in (("time", time), ("reference", reference),
                            ("position", position), ("velocity", velocity),
                            ("error", error), ("control", control)):
            log[name].append(value)
    return log
```

Plot position and reference together, then plot control command against time.
Keep all parameters fixed unless an experiment explicitly changes one of them.

---

## 3. Experiment: open loop — 90 minutes

```python
open_loop = lambda error: 1.0
```

Run it with `mass=1.0` and `mass=2.0`. Record final position and explain why
the same fixed command cannot reliably meet a position target.

### Stop and predict

Before the second run, decide whether the heavier cart will reach the same
position by the end of the simulation and why.

---

## 4. Experiment: bang-bang control — 90 minutes

```python
bang_bang = lambda error: 1.0 if error >= 0 else -1.0
```

Plot position and command. Identify target crossings and explain why a
controller that only knows the error sign cannot smoothly settle the cart.

---

## 5. Experiment: proportional control — 2 hours

\[
u=K_p(r-y)
\]

```python
def proportional(kp):
    """Return a controller that scales position error by the given gain."""
    return lambda error: kp * error
```

Choose three gains: one low, one acceptable, and one high enough to overshoot.
Keep mass and drag unchanged. Produce the two plots and compute the metrics for
every run.

### Stop and predict

Before the gain sweep, rank the gains by expected speed and peak command.
Afterward, explain overshoot using velocity at target crossing.

<div class="quiz" data-answer="velocity" data-explanation="The cart can still have substantial velocity at the target, so it keeps moving as the error and force change sign.">
  <fieldset>
    <legend>Why can increasing the gain make overshoot worse?</legend>
    <label><input type="radio" name="m1-overshoot" value="drag"> Higher gain reduces the cart's drag coefficient.</label>
    <label><input type="radio" name="m1-overshoot" value="velocity"> The cart can arrive at the target with more velocity.</label>
    <label><input type="radio" name="m1-overshoot" value="reference"> Higher gain moves the reference farther away.</label>
  </fieldset>
  <button type="button" class="quiz-check">Check answer</button>
  <p class="quiz-result" aria-live="polite"></p>
</div>

---

## 6. Experiment: robustness — 90 minutes

Repeat the acceptable proportional controller after increasing mass from `1.0`
to `2.0`, then with this one-second push:

```python
push = lambda time: 0.5 if 3.0 <= time < 4.0 else 0.0
```

Compare each result with open loop. State what feedback corrects after a model
change or a push.

<div class="quiz" data-answer="push" data-explanation="Applying the same push to both runs isolates how each controller responds to a disturbance.">
  <fieldset>
    <legend>Which experiment directly tests disturbance rejection?</legend>
    <label><input type="radio" name="m1-robustness" value="push"> Apply the same push to the fixed-force and feedback runs.</label>
    <label><input type="radio" name="m1-robustness" value="gain"> Compare three gains with zero disturbance.</label>
    <label><input type="radio" name="m1-robustness" value="step"> Compare two timesteps with the same controller.</label>
  </fieldset>
  <button type="button" class="quiz-check">Check answer</button>
  <p class="quiz-result" aria-live="polite"></p>
</div>

---

## 7. Measure and report — 90 minutes

Compute these automatically for every run:

- **Steady-state error:** `abs(reference - final_position)`.
- **Overshoot:** largest amount position exceeds the reference.
- **Settling time:** first time after which position stays within a declared
  tolerance band until the end.
- **Peak command:** largest absolute control command.

Use one tolerance band, such as ±2% of the reference. Report “not settled”
when the response leaves the band before the simulation ends.

| Controller | `Kp` | Mass | Disturbance | Steady-state error | Overshoot | Settling time | Peak command |
|---|---:|---:|---|---:|---:|---:|---:|
| Open loop | — | 1.0 | none |  |  |  |  |
| Open loop | — | 2.0 | none |  |  |  |  |
| Bang-bang | — | 1.0 | none |  |  |  |  |
| Proportional | low | 1.0 | none |  |  |  |  |
| Proportional | acceptable | 1.0 | none |  |  |  |  |
| Proportional | high | 1.0 | none |  |  |  |  |
| Proportional | acceptable | 2.0 | none |  |  |  |  |
| Proportional | acceptable | 1.0 | push |  |  |  |  |

---

## 8. Lock in the feedback sign — 30 minutes

Put this check in your test file. It passes for the intended controller and
fails if `kp * error` becomes `-kp * error`:

```python
def test_proportional_control_uses_negative_feedback():
    """Verify that the controller pushes toward the target on both sides."""
    controller = proportional(2.0)
    assert controller(1.0) > 0.0
    assert controller(-1.0) < 0.0
```

Run it with `uv run pytest`.

---

## Optional AI challenge: prepare a C++ project — 45–60 minutes

Use an AI coding agent to prepare a small C++ version of the cart simulation.
The challenge is project setup, not asking the agent to design the controller
for you.

Copy this prompt into your agent:

```text
Prepare a minimal C++ control-simulation project in this folder.

Requirements:
- Use CMake, Ninja, GCC, and CMake Presets on Ubuntu 24.04.
- Create one executable named cart_sim that builds with C++20.
- Add a minimal program that prints "cart simulation ready" and exits 0.
- Add a CTest smoke test for that executable.
- Add VS Code settings for the CMake configure/build workflow and a build task.
- Use only the C++ standard library; do not add dependencies.
- Inspect existing files first. Do not overwrite user files without explaining
  the conflict and asking first.
- Show the files you create, the commands to configure/build/test, and any
  assumptions. Run the configure, build, and test commands before finishing.
```

### Check the agent's work

The project is ready when all of these are true:

- `cmake --preset debug` completes without errors.
- `cmake --build --preset debug` produces `cart_sim`.
- `ctest --preset debug` passes the smoke test.
- VS Code exposes a build task and the generated program prints the expected
  message.
- The agent explains every generated file and adds no unnecessary dependency.

If your agent supports the `cpp-vscode-environment` skill, you may invoke that
skill instead of pasting the prompt, then compare its result with this checklist.

---

## Deliverables

- A deterministic cart simulation with a fixed timestep and full log.
- Position/reference and control-command plots for every experiment.
- A completed results table for open-loop, bang-bang, proportional, and
  robustness runs.
- A feedback-sign regression test.
- Optional: a prepared C++ project and the AI-agent verification record.
- Short written answers to the prediction prompts.

---

## Readiness check

Continue once the three checkpoints are complete, your test passes, and you
can use your plots and metrics to explain what changed after the push.

Next, preview [Module 2 — First-Order Systems and PI Control](../syllabus.md#module-2-first-order-systems-and-pi-control).

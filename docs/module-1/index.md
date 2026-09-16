# Module 1 — Feedback Thinking and Simulation Fundamentals

**Estimated effort:** 10–12 hours

**Goal:** move a simulated cart to a target position, then explain why feedback
needs the correct sign and why controller gain is a trade-off.

## What you will build

Use a fixed-step simulation of a cart with viscous drag:

\[
\dot{x}=v, \qquad \dot{v}=\frac{u+d-bv}{m}
\]

where `x` is position, `v` velocity, `u` commanded force, `d` an external
push, `b` drag, and `m` mass. Log time, reference, position, velocity, error,
and control command at every step.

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

## 2. Build the simulation — 90 minutes

Use one timestep `dt` throughout. This starter has explicit parameters and
returns the complete log needed for plots and metrics:

```python
def simulate(controller, *, mass=1.0, drag=1.0, reference=1.0,
             dt=0.01, duration=10.0, disturbance=lambda time: 0.0):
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

## 3. Experiment: open loop — 90 minutes

```python
open_loop = lambda error: 1.0
```

Run it with `mass=1.0` and `mass=2.0`. Record final position and explain why
the same fixed command cannot reliably meet a position target.

### Stop and predict

Before the second run, decide whether the heavier cart will reach the same
position by the end of the simulation and why.

## 4. Experiment: bang-bang control — 90 minutes

```python
bang_bang = lambda error: 1.0 if error >= 0 else -1.0
```

Plot position and command. Identify target crossings and explain why a
controller that only knows the error sign cannot smoothly settle the cart.

## 5. Experiment: proportional control — 2 hours

\[
u=K_p(r-y)
\]

```python
def proportional(kp):
    return lambda error: kp * error
```

Choose three gains: one low, one acceptable, and one high enough to overshoot.
Keep mass and drag unchanged. Produce the two plots and compute the metrics for
every run.

### Stop and predict

Before the gain sweep, rank the gains by expected speed and peak command.
Afterward, explain overshoot using velocity at target crossing.

## 6. Experiment: robustness — 90 minutes

Repeat the acceptable proportional controller after increasing mass from `1.0`
to `2.0`, then with this one-second push:

```python
push = lambda time: 0.5 if 3.0 <= time < 4.0 else 0.0
```

Compare each result with open loop. State what feedback corrects after a model
change or a push.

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

## 8. Lock in the feedback sign — 30 minutes

Put this check in your test file. It passes for the intended controller and
fails if `kp * error` becomes `-kp * error`:

```python
def test_proportional_control_uses_negative_feedback():
    controller = proportional(2.0)
    assert controller(1.0) > 0.0
    assert controller(-1.0) < 0.0
```

Run it with `uv run pytest`.

## Deliverables

- A deterministic cart simulation with a fixed timestep and full log.
- Position/reference and control-command plots for every experiment.
- A completed results table for open-loop, bang-bang, proportional, and
  robustness runs.
- A feedback-sign regression test.
- Short written answers to prediction prompts and the readiness check.

## Readiness check

1. If `y < r`, what sign must `u = Kp(r - y)` have when `Kp > 0`?
2. Why can a larger `Kp` improve speed yet worsen overshoot?
3. Which experiment shows that feedback is more robust than a fixed force?

<details markdown="1">
<summary>Answers</summary>

1. Positive.  
2. A larger force corrects error faster but can give the moving cart more
   velocity before the error changes sign.  
3. Changing the mass or applying a push while keeping the same controller.  
</details>

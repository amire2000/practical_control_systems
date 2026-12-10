# Module 1 — Mass–spring–damper and feedback

**Estimated effort** · 3–4 hours

**Prerequisite** · [Module 0 — Development Environment](../module-0-environment.md).

## By the end, you will be able to

- Predict the directions of the **[spring and damping forces](#forces-on-the-mass)**.
- Advance a moving mass with a **[fixed timestep](#build-the-physics-step)**.
- Compare **[open-loop control](#start-with-open-loop)**,
  **[proportional feedback](#add-proportional-feedback)**, and
  **[derivative damping](#add-derivative-damping)** using position and force plots.

---

## Forces on the mass

### Step-by-step guide

1. Start at the mass and identify its positive direction.
2. Mark the spring displacement and the velocity direction.
3. Draw the spring, damper, actuator, and disturbance forces with signs.
4. Add the signed forces before calculating acceleration.

Imagine a block that slides on a horizontal guide. A spring pulls it toward
its unloaded position. A damper resists motion, and an actuator can push or
pull the block. Take right as positive and mark the unloaded spring position
as `x = 0`. The guide supports the weight, so we only model horizontal forces.

For a block to the right of equilibrium and moving right
(\(x>0\), \(v>0\)), the spring and damper both act to the left.
Here is the direction of each force for that snapshot, assuming a
rightward actuator command and external push.

<div role="region" aria-label="Mass–spring–damper diagram" tabindex="0" style="overflow-x: auto;">
  <a href="images/mass-spring-damper.svg">
    <img src="images/mass-spring-damper.svg" width="672" height="580" style="display: block; max-width: none;"
         alt="A wall anchors the spring and damper in parallel. The mass is right of the unloaded position and moving right. The spring and damper forces point left, while the actuator command and external push point right.">
  </a>
</div>

| Quantity | Unit | How to read it |
| --- | --- | --- |
| Position `x` | m | Distance from the unloaded position, with sign |
| Velocity `v` | m/s | How fast position changes, with sign |
| Mass `m` | kg | More mass gives less acceleration for the same net force |
| Stiffness `k` | N/m | A larger value gives more spring force at the same displacement |
| Damping `c` | N·s/m | A larger value gives more opposing force at the same speed |
| Actuator command `u` and disturbance `d` | N | The command comes from the controller. The disturbance comes from outside the loop. |

Add the signed forces and divide by mass to get acceleration.

\[
F_{\text{net}}=u+d-kx-cv,\qquad a=\frac{F_{\text{net}}}{m}
\]

### Work the force balance step by step

### Scenario

The block is attached to a spring and damper and is sliding on a horizontal
guide. It is currently 0.5 m to the right of the spring's unloaded position,
and it is moving farther right at 1 m/s. An actuator pushes it to the right
with 4 N. No outside force is acting, so the disturbance is zero. We want to
find the block's instantaneous acceleration from the forces at this exact
moment.

Use the sign convention from the diagram. Right is positive, so forces that
point left are negative.

1. Write down the current values:

   ```text
   m = 1 kg,  k = 4 N/m,  c = 1 N·s/m
   x = +0.5 m,  v = +1 m/s,  u = +4 N,  d = 0 N
   ```

2. Calculate the spring force. The spring force is (-kx), so a positive
   displacement produces a force to the left:

   ```text
   F_spring = -k*x = -(4 N/m)*(0.5 m) = -2 N
   ```

3. Calculate the damping force. The damper force is (-cv), so rightward
   velocity produces a force to the left:

   ```text
   F_damper = -c*v = -(1 N·s/m)*(1 m/s) = -1 N
   ```

4. Add every horizontal force, including the actuator command and disturbance:

   ```text
   F_net = u + d + F_spring + F_damper
         = 4 N + 0 N - 2 N - 1 N
         = +1 N
   ```

   The plus sign means the net force points right.

5. Divide net force by mass using Newton's second law:

   ```text
   a = F_net / m = (+1 N)/(1 kg) = +1 m/s²
   ```

   The mass therefore accelerates to the right at 1 m/s². The
   acceleration points right even though the spring and damper each point
   left because the +4 N actuator command is larger than their combined
   −3 N resistance.

<div class="quiz" data-answer="right" data-explanation="The damper opposes velocity. When the mass moves left, the damper force points right.">
  <fieldset>
    <legend>A mass is right of equilibrium but moving left. Which way does the damper push?</legend>
    <label><input type="radio" name="m1-damper" value="left"> Left, toward equilibrium</label>
    <label><input type="radio" name="m1-damper" value="right"> Right, against its motion</label>
    <label><input type="radio" name="m1-damper" value="zero"> It applies no force until the mass crosses equilibrium</label>
  </fieldset>
  <button type="button" class="quiz-check">Check answer</button>
  <p class="quiz-result" aria-live="polite"></p>
</div>

---

## Build the physics step

### Step-by-step guide

1. Set the initial position and velocity to zero.
2. Calculate spring force, damping force, actuator force, and disturbance.
3. Divide their sum by mass to get acceleration.
4. Update velocity, then update position.
5. Record the time, state, and forces before repeating.


At each timestep, calculate acceleration from the current position, velocity,
and forces. Update velocity first. Then move the mass using that updated
velocity. Use `0.01 s` steps and start at rest at `x = 0`.

```python
--8<-- "examples/module-1/mass-spring-damper/simulate.py:plant"
```

Keep one simulation loop for all three controller experiments. At each
sample it asks the controller for a force, records the current state
and both forces, then advances the plant. Keeping these samples aligned
makes it possible to connect an input or force change to the motion.

```python
--8<-- "examples/module-1/mass-spring-damper/simulate.py:simulate"
```

---

## Start with open loop

### Step-by-step guide

1. Apply a constant 4 N force without reading the position.
2. Run the simulation with the default mass, stiffness, and damping.
3. Plot position and force against time.
4. Compare the final position with the static balance u = kx.


Apply `4 N` from the start of the run. The controller does not use position
or velocity. At rest, the damper contributes zero force, so the spring
balances the command at `x = 4/4 = 1 m` for the default plant. The mass can
pass that point while it is still moving. If you double the stiffness,
the same force balances at `0.5 m`.

```python
--8<-- "examples/module-1/mass-spring-damper/simulate.py:open-loop"
```

<div class="quiz" data-answer="half" data-explanation="At rest the spring force balances the 4 N command, so doubling stiffness to 8 N/m halves the final displacement.">
  <fieldset>
    <legend>With 8 N/m stiffness and a constant 4 N command, where does the damped mass settle?</legend>
    <label><input type="radio" name="m1-open-loop" value="half"> At 0.5 m</label>
    <label><input type="radio" name="m1-open-loop" value="same"> At 1.0 m</label>
    <label><input type="radio" name="m1-open-loop" value="double"> At 2.0 m</label>
  </fieldset>
  <button type="button" class="quiz-check">Check answer</button>
  <p class="quiz-result" aria-live="polite"></p>
</div>

---

## Add proportional feedback

### Step-by-step guide

1. Set the target position to 1 m.
2. Calculate error as target minus measured position.
3. Multiply error by KP to produce the actuator command.
4. Run the model and compare the final position with the target.
5. Change the mass or stiffness and repeat the same test.


Set the position reference to `1 m`. Calculate the error as target minus
position, then multiply it by `KP = 12 N/m`. At the start the error is
`+1 m`, so the command is `+12 N`. Above the target the command reverses
direction.

```python
--8<-- "examples/module-1/mass-spring-damper/simulate.py:proportional"
```

At exactly `1 m` the proportional command would be zero while the spring
would still pull left with `4 N`. With the default values, the mass settles
at `0.75 m`. There the remaining `0.25 m` error produces `3 N` of command
and the spring pulls back with `3 N`.

<div class="quiz" data-answer="negative" data-explanation="The error is 1.0 m − 1.1 m, so a positive proportional gain gives a negative command.">
  <fieldset>
    <legend>The target is 1.0 m and the mass is at 1.1 m. What sign does P command?</legend>
    <label><input type="radio" name="m1-p-sign" value="positive"> Positive</label>
    <label><input type="radio" name="m1-p-sign" value="zero"> Zero</label>
    <label><input type="radio" name="m1-p-sign" value="negative"> Negative</label>
  </fieldset>
  <button type="button" class="quiz-check">Check answer</button>
  <p class="quiz-result" aria-live="polite"></p>
</div>

---

## Add derivative damping

### Step-by-step guide

1. Keep the proportional gain and physical plant unchanged.
2. Measure the current velocity at each controller update.
3. Subtract KD times velocity from the proportional command.
4. Compare the P and PD peak positions.
5. Compare their force traces while the mass is moving.


Keep the same proportional gain. Subtract `KD * velocity` with
`KD = 6 N·s/m`. The controller now pushes back against motion as well as
correcting position error. With a fixed reference, this is equivalent to
using the derivative of error. The simulator supplies velocity directly.

```python
--8<-- "examples/module-1/mass-spring-damper/simulate.py:derivative"
```

When the mass is moving right at `1 m/s`, the derivative term adds
`−6 N`. At rest the term is zero, so P and PD have the same equilibrium.
Compare the runs to see how much PD decreases the peak and how it changes
the force before the mass settles.

<div class="quiz" data-answer="same" data-explanation="The velocity falls to zero at equilibrium, so the derivative term contributes no force there.">
  <fieldset>
    <legend>With the same proportional gain, where does PD settle compared with P?</legend>
    <label><input type="radio" name="m1-pd" value="target"> At the target even when P settles short</label>
    <label><input type="radio" name="m1-pd" value="same"> At the same equilibrium as P</label>
    <label><input type="radio" name="m1-pd" value="origin"> At the unloaded spring position</label>
  </fieldset>
  <button type="button" class="quiz-check">Check answer</button>
  <p class="quiz-result" aria-live="polite"></p>
</div>

---

## Run and plot the Python simulation

### Step-by-step guide

1. Run the self-check to verify force directions and expected equilibria.
2. Generate the default comparison figure.
3. Read the position plot for peak and final position.
4. Read the force plot for command reversals and damping action.
5. Repeat with the push option and compare disturbance recovery.


The full program is in `examples/module-1/mass-spring-damper/simulate.py`.
Run these commands from the documentation repository root. The first command
uses the local Python environment, and the second uses Matplotlib to save a
plot.

```bash
uv run python examples/module-1/mass-spring-damper/simulate.py --check
uv run --with matplotlib python examples/module-1/mass-spring-damper/simulate.py --output response.png
```

![Position and commanded force over eight seconds. Open loop oscillates around 1 m. P overshoots and rings around 0.75 m. PD approaches 0.75 m with a smaller peak.](images/step-response.png)

The dashed line is the position target. The lower plot shows the constant
open-loop force and the changing forces from P and PD. Repeat the plot with
`--push --output disturbance.png` to add a sustained `+2 N` force at `4 s`.

---

## Interactive playground

### Step-by-step guide

1. Begin with the PD preset and move the time cursor across the response.
2. Select P and compare its command with the PD command.
3. Change one physical parameter and predict the new response first.
4. Turn on the external push at 4 s and watch each command react.
5. Record one observation about the position trace and one about the force trace.


The upper chart compares all three position traces. Select a controller
to inspect its command and move the time slider to line up the command
with the mass motion. Start from the defaults and change one setting
between runs.

<iframe data-fit-frame src="playground.html" title="Mass–spring–damper playground" style="display:block; width:100%; height:45rem; border:0;"></iframe>

| Change from the default run | Predict before you compare |
| --- | --- |
| Double the mass to `2 kg` | What happens to the initial acceleration at the same force? |
| Double the spring stiffness to `8 N/m` | Where will open loop settle? How does the P equilibrium move? |
| Raise physical damping from `1` to `4 N·s/m` | Does the open-loop peak shrink? Where does it settle? |
| Compare `KD = 0` and `KD = 6 N·s/m` | What happens to the peak position and the command after the initial push? |
| Turn on the `+2 N` force at `4 s` | Which command stays fixed? Which controllers change their command as position moves? |

---

## Readiness check

Record peak position, position at `8 s`, and peak absolute command for
open loop, P, and PD in the default Python run. Compare the peak positions
of P and PD at the same gains and explain why their equilibrium positions
match. Predict the initial force when the mass is left of its target, then
verify it from the force trace. Finally, change one physical parameter
and explain the observed result from the force equation.

Next, preview [Module 2 — Input signals and what they reveal](../syllabus.md#module-2-input-signals-and-what-they-reveal).

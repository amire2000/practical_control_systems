# Syllabus

Build and tune a PID controller in Python, then use plots to explain how
feedforward, anti-windup, and rate limiting affect the actuator command and
the physical response. Start with a mass on a spring, move to a heater and a
DC motor, and finish with cascaded altitude control for a simulated quadcopter.

**Estimated effort** · 27–36 hours

**Prerequisites** · Basic Python functions and loops, and familiarity with time-series plots.

All labs use Python simulation. The math focuses on units, signs, and
fixed-timestep updates that help you predict what a plot will show.

## Module 0 — Development environment

**Estimated effort** · 1–2 hours

Follow the [development environment setup](module-0-environment.md) to
configure `uv` and select the project interpreter in VS Code. Run an import
smoke test and generate a sample time-series plot.

**Readiness check.** Run the smoke test and generate the plot from the
project environment in the VS Code terminal.

## Module 1 — Mass–spring–damper and feedback

<span id="module-1-feedback-thinking-and-simulation-fundamentals"></span>

**Estimated effort** · 3–4 hours

Open the [Module 1 lesson and playground](module-1/index.md).

Simulate the position and velocity of a mass driven by an applied force.
Explain how the spring pulls the mass toward equilibrium and how damping
opposes motion. Start with an open-loop force step, then use proportional
position feedback and add derivative action to damp the motion.

**Readiness check.** Predict the initial correction when the mass is left of
the target. Compare open-loop, P, and PD plots and use them to explain how
mass, stiffness, and damping affect the motion.

## Module 2 — Input signals and what they reveal

**Estimated effort** · 4–5 hours

Use the same mass–spring–damper and a fixed set of baseline PID gains.
The **reference** asks for a position. The **actuator command** is the force
the controller requests. A **disturbance** adds an external force to the
plant. In reference tests, change the target. In disturbance tests, hold
the target fixed and change the external force.

| Input signal | What it represents | What to look for |
| --- | --- | --- |
| Small and large reference steps | A sudden change in target position | Rise time, overshoot, settling time, and whether the larger step reaches the force limit |
| Square-wave reference | Repeated jumps between two targets | Response to reversals and whether the mass settles before the next jump |
| Ramp reference | A target moving at constant speed | Tracking lag while the target moves |
| S-curve reference | A move with a smooth start and stop | How smoothing changes peak force and command rate |
| Sine reference | Repeated motion at a fixed frequency | The difference in amplitude and timing between the target and the response |
| Chirp reference | A sine wave whose frequency increases during the run | Where the response starts to lag or lose amplitude as the motion gets faster |
| Disturbance step | An external force that persists | Peak position error and recovery toward the target under a sustained load |
| Disturbance pulse | A brief external push | Peak displacement and recovery after the force ends |
| Disturbance doublet | Two consecutive pushes in opposite directions | How the response reverses and whether it overshoots during recovery |
| Repeatable gusts | An irregular sequence of external pushes | Typical and peak position error, plus the control effort needed to hold position |

Make a grid with one panel per experiment. Use a dashed reference and a
solid measured position. Plot the requested force, applied force, and
disturbance together on a force subplot aligned in time with the position
plot.

**Readiness check.** Use the plots to report overshoot for a step, tracking
lag for a ramp, and recovery time for a disturbance pulse. Explain which
signal you would use to find where tracking degrades as motion gets faster.

## Module 3 — Heater, integral action, and windup

**Estimated effort** · 3–4 hours

Regulate a simulated heater with P control, then add integral action to
reduce the temperature offset. Command an unreachable temperature to
saturate the heater power, then lower the setpoint to a reachable value.

**Readiness check.** Locate where the integral term keeps growing while
applied power is capped. Explain the delayed recovery using the temperature,
integral term, requested power, and applied power traces.

## Module 4 — PID on a DC motor

**Estimated effort** · 3–4 hours

Build a reusable fixed-timestep PID controller and apply it to motor
position. Compare P, PI, and PID on the same move. Take the derivative from
the measured position and repeat with encoder noise.

**Readiness check.** Compare overshoot and peak command across the runs.
Show how encoder noise appears in the derivative term and motor command.

## Module 5 — Feedforward

**Estimated effort** · 3–4 hours

Use steady-speed motor runs to estimate the command needed for a requested
speed. Add that velocity-based feedforward term to the feedback command
and repeat the same position ramp at the same PID gains.

**Readiness check.** Compare mean absolute tracking error and feedback
effort with feedforward on and off. Use separate feedforward and feedback
traces to explain how the total command changed.

## Module 6 — Actuator limits and anti-windup

**Estimated effort** · 4–5 hours

Limit motor command magnitude and how fast the applied command can
change. Use the difference between requested and applied command to
correct the integrator while the actuator is limited. Compare actuator
slew limiting with ramping the setpoint.

**Readiness check.** In the same direction-reversal test, compare recovery
time with anti-windup enabled and disabled. Show that the applied command
stays within both limits. Identify which trace changes first when you
ramp the setpoint and when you rate-limit the actuator.

## Module 7 — Quadcopter altitude cascade

<span id="module-20-gazebo-quadcopter-flight-control-capstone"></span>

**Estimated effort** · 6–8 hours

Simulate vertical quadcopter motion. Tune the inner vertical-speed loop
first, then add the outer altitude loop, which produces a bounded
vertical-speed target. Add the inner loop's thrust correction to the
hover thrust feedforward, then apply thrust limits, slew limiting, and
anti-windup.

**Acceptance check.** Demonstrate takeoff and hover within a declared
altitude band, then return to that band after a vertical disturbance and
after a thrust-limited maneuver. Verify the applied thrust and its rate
stay within their limits. Use the altitude, vertical-speed, and thrust
plots to explain one benefit and one trade-off of the added methods.

## How to compare controllers

Hold the timestep, initial conditions, gains, reference, and disturbance
fixed when testing the effect of a feature. Change one feature per
comparison. Log the reference, measurement, P, I, D, feedforward, and
requested and applied commands. Choose metrics that match the test, such
as tracking error for a ramp, settling time for a step, recovery time
after a push, or peak command rate when testing a slew limit.

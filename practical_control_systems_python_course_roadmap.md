# Practical Control Systems in Python

<!-- --8<-- [start:syllabus] -->
## From Physical Modeling and PID to Cascaded Quadcopter Control and ADRC

**Language:** Python 3.12+  
**Simulation progression:** NumPy/SciPy and C4Dynamics → Gazebo  
**Primary control path:** P → PI → PID → practical PID → cascaded PID → ADRC  
**Final capstone:** cascaded quadcopter flight controller with state filtering and disturbance rejection  
**Estimated duration:** 263–321 hours across Modules 0–20

---

## 1. Course Mission

This course teaches control by solving increasingly realistic physical problems. Every controller begins with the plant—not with a tuning formula or a library call.

For every system, the learner will:

1. Draw the physical system and define coordinates, signs, inputs, and outputs.
2. Derive the governing differential equations.
3. Convert the equations into a numerical or state-space model.
4. Simulate the plant without feedback.
5. Add actuators, sensors, disturbances, noise, and delays.
6. Design and implement a controller in Python.
7. Evaluate stability, transient behavior, robustness, and actuator effort.
8. Explain failure modes and improve the design.

The main objective is to understand why a controller works, when it fails, and how a controller designed on a simple model can be transferred to a more realistic simulator.

## 2. Final Capstone

Build a Python quadcopter controller that performs:

- Motor mixing
- Angular-rate control
- Attitude control
- Vertical-velocity and altitude control
- Horizontal-velocity and position control
- Reference shaping and trajectory following
- IMU and barometer filtering
- Saturation handling and anti-windup
- Disturbance rejection under wind and model uncertainty
- Comparison between cascaded PID and ADRC on selected axes
- Validation first in C4Dynamics and then in Gazebo

The final controller must expose setpoint, measurement, error, filtered state, controller terms, unsaturated command, saturated command, and actuator output for plotting and diagnosis.

## 3. Mathematical and Software Prerequisites

### Python

- Functions, classes, dataclasses, type hints, and packages
- NumPy arrays and vectorized calculations
- Matplotlib plotting
- Basic pytest usage

### Mathematics

- Algebra, trigonometry, derivatives, and integrals
- First- and second-order differential equations at an introductory level
- Vectors and matrices
- Complex numbers at an introductory level
- Mean, variance, and Gaussian noise

The course introduces Laplace transforms, transfer functions, eigenvalues, and state-space models gradually through physical examples.

## 4. Recommended Python Stack

- `numpy`: arrays, vectors, matrices, simulation calculations
- `scipy`: integration, optimization, signal processing
- `matplotlib`: plots and animations
- `control`: transfer functions, state space, poles, frequency response
- `c4dynamics`: transparent physical and control simulations
- `pandas`: experiment logs and parameter sweeps
- `pytest`: controller and model tests
- Gazebo Transport Python bindings or a small bridge for Gazebo integration
- Optional: Jupyter notebooks for derivations; Python packages/scripts for assessed implementations

## 5. Repository Structure

```text
practical-control-course/
├── pyproject.toml
├── README.md
├── control_course/
│   ├── controllers/
│   │   ├── pid.py
│   │   ├── cascade.py
│   │   └── adrc.py
│   ├── filters/
│   ├── models/
│   ├── simulation/
│   ├── metrics/
│   └── visualization/
├── modules/
│   ├── 01_feedback_foundations/
│   ├── 02_first_order_systems/
│   └── ...
├── projects/
│   ├── thermal_control/
│   ├── dc_motor/
│   ├── balancing_robot/
│   └── quadcopter/
├── gazebo/
├── tests/
└── results/
```

## 6. Common Experiment Contract

Every simulation uses a common time-based interface:

```python
measurement = sensor.read(state, t)
estimate = estimator.update(measurement, dt)
command = controller.update(setpoint, estimate, dt)
applied_input = actuator.apply(command, dt)
state = plant.step(applied_input, disturbance, dt)
logger.record(...)
```

Every experiment must log:

- Simulation time and actual `dt`
- Reference/setpoint
- True state and measured state
- Filtered/estimated state
- Error
- P, I, and D contributions
- Raw and saturated control commands
- Actuator state
- Disturbance

This interface makes it possible to reuse the same controller logic across a simple numerical plant, C4Dynamics, and Gazebo.

---

# Course Roadmap

<!-- --8<-- [start:phase-table] -->
| Phase | Modules | Capability | Main project |
|---|---:|---|---|
| Setup | 0 | Create a reproducible Python environment and use it from VS Code | Verified development environment |
| A. Feedback foundations | 1–4 | Model first- and second-order plants and control them with P/PI/PID | Thermal and cruise control |
| B. Practical PID | 5–8 | Handle sampling, noise, saturation, delay, and tuning | DC motor servo |
| C. Estimation and cascades | 9–12 | Filter sensors and design nested control loops | Balancing robot and 1D flight |
| D. Quadcopter flight control | 13–17 | Build rate, attitude, altitude, and position control | C4Dynamics quadcopter |
| E. ADRC and validation | 18–20 | Estimate disturbances, compare controllers, and transfer to Gazebo | Gazebo flight capstone |
<!-- --8<-- [end:phase-table] -->

---

## Module 0 — Development Environment

**Estimated effort:** 1–2 hours

Set up VS Code, `uv`, the course's scientific Python packages, and the project-local virtual environment before starting simulation work.

### Learning outcomes

- Create a Python 3.12 project with `uv` and reproduce it with `uv.lock`.
- Install the course runtime and development packages.
- Select the project's `.venv` interpreter in VS Code and run checks through `uv`.

---

# Phase A — Feedback Foundations

## Module 1 — Feedback Thinking and Simulation Fundamentals

**Estimated effort:** 10–12 hours

**Prerequisite:** complete Module 0 and run the course project with `uv` from
VS Code.

### Physical problem

Move a simulated cart to a target position using progressively better control logic.

### Learning outcomes

- Identify plant, input, output, reference, error, controller, sensor, actuator, and disturbance.
- Distinguish open-loop and closed-loop behavior.
- Understand negative feedback and sign conventions.
- Build deterministic fixed-step simulations.
- Recognize stability, steady-state error, overshoot, and settling time from plots.

### Core concepts

- Point-mass model with drag: \(\dot{x}=v\), \(\dot{v}=(u+d-bv)/m\)
- Fixed-step, deterministic simulation and complete time-series logging
- Feedback error: \(e=r-y\), with proportional control \(u=K_p e\)
- Response metrics: steady-state error, overshoot, settling time, and peak command

### Lesson sequence

1. Apply a constant open-loop force and change the cart mass.
2. Use bang-bang control and identify the repeated target crossings.
3. Sweep proportional gain and compare slow, acceptable, and oscillatory responses.
4. Repeat the experiment with mass uncertainty and an external push.

### Hands-on work

1. Simulate constant force on a point mass.
2. Implement bang-bang control.
3. Implement proportional control.
4. Sweep `Kp` and observe slow response, acceptable response, and oscillation.
5. Add mass uncertainty and an external push.

### Deliverables

- A fixed-step point-mass simulation that logs state, reference, error, and command.
- Bang-bang and proportional-control runs with position and command plots.
- A gain-sweep table containing response metrics for every run.
- A regression test that fails if the feedback sign is reversed.
- Optional AI challenge: use an agent to prepare and verify a minimal C++/CMake
  project for the next implementation.

### Acceptance criteria

- The learner can predict the sign of the control output before running the code.
- Metrics are computed automatically rather than judged only from a plot.
- Tests detect an incorrect feedback sign.

## Module 2 — First-Order Systems and PI Control

**Estimated effort:** 10–12 hours

### Physical problem

Control the temperature of a heated enclosure with heat loss to the environment.

### Model

\[
C\dot T = P_{heater} - k(T-T_{ambient})
\]

### Topics

- Time constant and static gain
- Step response
- Proportional control and steady-state error
- Integral control and disturbance rejection
- PI tuning by experiments
- Integral windup introduction

### Labs

1. Derive the thermal model from energy balance.
2. Estimate model parameters from a synthetic step test.
3. Compare P and PI control under changing ambient temperature.
4. Add heater limits and expose windup.

### Real solution

A thermostat with smooth power control, output limits, logged energy use, and recovery after a door-opening disturbance.

## Module 3 — Second-Order Systems and PID Control

**Estimated effort:** 12–14 hours

### Physical problem

Control the position of a mass–spring–damper system.

### Model

\[
m\ddot x + c\dot x + kx = u + d
\]

### Topics

- Natural frequency and damping ratio
- Underdamped, critically damped, and overdamped response
- Derivative action and damping
- PID terms as distinct physical effects
- State representation with position and velocity

### Labs

1. Derive two coupled first-order equations from the second-order model.
2. Implement Euler, semi-implicit Euler, and `solve_ivp` simulations.
3. Tune P, PD, PI, and PID controllers.
4. Compare error reduction against control effort.
5. Add impulse and sinusoidal disturbances.

## Module 4 — Transfer Functions, Poles, and Closed-Loop Behavior

**Estimated effort:** 12–14 hours

### Physical problem

Maintain vehicle speed on flat ground and on a slope.

### Topics

- From differential equation to transfer function
- Laplace-transform intuition
- Poles, zeros, gain, and stability
- Closed-loop transfer function
- Step, ramp, and disturbance responses
- Rise time, settling time, overshoot, and steady-state error
- Root-locus intuition without turning the module into pure mathematics

### Project A

Build a cruise controller that holds speed under varying slope, drag, vehicle mass, throttle limit, and noisy speed measurements. Compare P, PI, and PID using a reproducible scenario suite.

---

# Phase B — Practical PID Engineering

## Module 5 — Discrete-Time PID Implementation

**Estimated effort:** 10–12 hours

### Physical problem

Run the previous controllers as sampled digital controllers rather than ideal continuous equations.

### Topics

- Sampling period and update frequency
- Numerical integration of error
- Numerical differentiation
- Positional and incremental PID forms
- Variable `dt`, scheduler jitter, and dropped updates
- Unit-safe controller interfaces

### Required implementation

Create a reusable PID class supporting:

- P, PI, PD, and PID modes
- Explicit `dt`
- Output limits
- Integral limits
- Derivative-on-measurement option
- Reset and bumpless initialization
- Per-term diagnostic output

### Tests

- Constant error
- Ramp error
- Zero `dt` and invalid limits
- Saturation
- Reset behavior
- Reproducibility across update rates

## Module 6 — Noise, Derivative Kick, and Reference Shaping

**Estimated effort:** 10–12 hours

### Physical problem

Control a noisy motor-speed measurement without producing violent actuator commands.

### Topics

- Why numerical derivatives amplify noise
- Derivative on error versus derivative on measurement
- Low-pass-filtered derivative
- Setpoint steps and derivative kick
- Setpoint ramp, slew-rate limit, and first-order command filter
- Two-degree-of-freedom PID introduction

### Lab

Compare four derivative implementations with identical sensor noise. Measure output variance, settling time, and peak command.

## Module 7 — Saturation, Anti-Windup, and Real Actuators

**Estimated effort:** 12–14 hours

### Physical problem

Control a DC motor position while respecting voltage, current, speed, and rate limits.

### Topics

- Magnitude and slew-rate saturation
- Dead zone, friction, backlash, and actuator lag
- Integrator clamping
- Conditional integration
- Back-calculation anti-windup
- Bumpless manual/automatic transfer
- Feed-forward plus feedback

### Labs

1. Reproduce integrator windup intentionally.
2. Compare three anti-windup strategies.
3. Add velocity and acceleration feed-forward.
4. Test recovery after prolonged saturation.

## Module 8 — PID Tuning as an Engineering Experiment

**Estimated effort:** 12–14 hours

### Topics

- Manual structured tuning
- Relay/ultimate-gain concepts
- Ziegler–Nichols limitations
- IMC/lambda-style tuning intuition
- Parameter sweeps and cost functions
- Robust tuning across a family of plant parameters
- Why one “best” gain set rarely exists

### Metrics

- IAE: integrated absolute error
- ISE: integrated squared error
- ITAE: time-weighted absolute error
- Overshoot, rise time, settling time
- RMS and peak actuator demand
- Saturation duration

### Project B

Build a DC motor speed-and-position servo with a practical PID implementation, actuator constraints, reference shaping, feed-forward, automated gain sweeps, and a formal tuning report.

---

# Phase C — Filters, State Estimation, and Cascaded Control

## Module 9 — Sensor Models and Basic Filters

**Estimated effort:** 10–12 hours

### Physical problem

Estimate usable position, velocity, angle, and angular rate from imperfect sensors.

### Topics

- Bias, white noise, quantization, drift, outliers, and delay
- Moving average and exponential smoothing
- First-order low-pass filter
- High-pass behavior
- Filter time constant and cutoff frequency
- Phase lag and its effect on control stability

### Labs

1. Generate repeatable sensor errors.
2. Filter noisy rate and altitude signals.
3. Sweep cutoff frequency.
4. Quantify noise reduction against introduced delay.

## Module 10 — Complementary and Kalman Filters

**Estimated effort:** 14–16 hours

### Physical problem

Estimate attitude from gyroscope and accelerometer data, then estimate altitude/vertical velocity from barometer and acceleration.

### Topics

- Gyro integration and drift
- Accelerometer gravity direction and dynamic-acceleration error
- Complementary filter
- State, process model, measurement model, covariance
- One-dimensional Kalman filter for position and velocity
- Innovation and filter-consistency diagnostics
- Difference between filtering a signal and estimating a hidden state

### Labs

1. Implement a roll/pitch complementary filter.
2. Implement a 1D `[position, velocity]` Kalman filter.
3. Inject bias, vibration, and delayed measurements.
4. Tune noise covariances from simulated statistics.

## Module 11 — Why Cascaded Control Works

**Estimated effort:** 12–14 hours

### Physical problem

Control a motor position using an inner velocity loop and outer position loop.

### Topics

- Time-scale separation
- Inner-loop bandwidth versus outer-loop bandwidth
- Position-to-velocity-to-actuator commands
- Tuning from inside outward
- Saturation propagation between loops
- Reset and mode-change behavior
- Command limiting at every interface

### Required experiment

Compare single-loop position PID with cascaded position–velocity control under load disturbances and actuator limits.

## Module 12 — Nonlinear Balance and Multiple Operating Points

**Estimated effort:** 14–16 hours

### Physical problem

Stabilize an inverted pendulum or self-balancing robot.

### Topics

- Nonlinear equations of motion
- Equilibrium points
- Small-angle linearization
- Inner attitude loop and outer position/velocity loop
- Gravity compensation and feed-forward
- Gain scheduling introduction
- Region of attraction and recovery limits

### Project C

Build a balancing controller with filtered angle estimation and cascaded loops. Demonstrate balance, position holding, command tracking, external pushes, sensor noise, and actuator saturation.

---

# Phase D — Quadcopter Modeling and Cascaded PID

## Module 13 — Quadcopter Forces, Moments, and Coordinate Frames

**Estimated effort:** 14–16 hours

### Outcomes

- Define inertial and body frames.
- Explain roll, pitch, yaw, body rates, and Euler-angle limitations.
- Compute thrust and torque from rotor speeds.
- Derive translation and rotation dynamics.

### Topics

- Mass and inertia tensor
- Gravity and thrust
- Drag and disturbances
- Rotor thrust `T_i = k_f omega_i^2`
- Reaction torque `Q_i = k_m omega_i^2`
- Rotation matrices and quaternions
- Six-degree-of-freedom state

### Labs

1. Verify signs by applying each motor independently.
2. Simulate free fall and fixed-level thrust.
3. Calculate hover motor speed.
4. Check energy, symmetry, and coordinate-frame invariants.

## Module 14 — Motor Mixing and Angular-Rate Control

**Estimated effort:** 12–14 hours

### Physical problem

Track commanded body rates `p`, `q`, and `r` using motor thrusts.

### Topics

- Mixer matrix
- Collective thrust and body torques
- Motor dynamics
- Rate PID controller
- Axis coupling
- Mixer saturation and control allocation
- Integrator behavior when motors saturate

### Labs

1. Step-test each body-rate axis independently.
2. Tune roll and pitch before yaw.
3. Apply torque impulses and inertia mismatch.
4. Analyze control authority near maximum collective thrust.

## Module 15 — Attitude Control

**Estimated effort:** 14–16 hours

### Physical problem

Command roll, pitch, and yaw orientation while the rate loop stabilizes fast rotational motion.

### Topics

- Outer attitude loop and inner rate loop
- Euler-angle error for small-angle learning exercises
- Quaternion attitude error for the full controller
- Desired angular-rate limiting
- Yaw setpoint handling
- Reference shaping
- Attitude/rate bandwidth separation

### Labs

1. Roll and pitch step response.
2. Simultaneous attitude command.
3. Large-angle recovery comparison.
4. Wind-torque disturbance rejection.

## Module 16 — Altitude and Vertical Motion Control

**Estimated effort:** 12–14 hours

### Physical problem

Take off, climb, hold altitude, descend, and land.

### Cascade

```text
altitude error
    → desired vertical velocity
    → desired vertical acceleration/thrust
    → attitude/rate/motor system
```

### Topics

- Hover-thrust feed-forward
- Altitude P/PI control
- Vertical-velocity PI/PID control
- Barometer and accelerometer fusion
- Tilt compensation
- Ground effect as a modeled uncertainty
- Takeoff/landing state logic

### Required tests

- Mass error
- Thrust-coefficient error
- Vertical wind gust
- Barometer noise and bias
- Sustained thrust saturation

## Module 17 — Horizontal Position and Trajectory Control

**Estimated effort:** 14–18 hours

### Physical problem

Hold 3D position and follow a smooth waypoint trajectory.

### Cascade

```text
position
  → desired velocity
  → desired acceleration
  → desired roll/pitch and collective thrust
  → desired body rates
  → motor commands
```

### Topics

- Position and velocity loops
- Mapping desired acceleration to attitude and thrust
- Tilt and acceleration limits
- Trajectory generation
- Cross-axis coupling
- Gain scheduling for changing mass or flight condition
- State-machine transitions between disarmed, takeoff, hold, trajectory, landing, and failsafe

### Project D — C4Dynamics Quadcopter

Integrate the complete cascaded PID controller in C4Dynamics. Demonstrate takeoff, hover, waypoint following, wind rejection, sensor noise, motor saturation, mass variation, and safe landing.

---

# Phase E — ADRC and Gazebo Validation

## Module 18 — Active Disturbance Rejection Control Foundations

**Estimated effort:** 14–16 hours

### Motivation

PID reacts to error but does not explicitly estimate the combined effect of unknown dynamics and disturbances. ADRC augments the system with an estimated “total disturbance” and cancels it in the control law.

### Topics

- Plant decomposition into known input gain and total disturbance
- Tracking differentiator concept
- Extended state observer (ESO)
- Linear ADRC as the primary implementation
- Observer bandwidth and noise sensitivity
- Control bandwidth
- Input gain `b0` estimation
- Saturation and disturbance-cancellation limits

### First physical problem

Apply LADRC to the mass–spring–damper or DC motor before using it on the quadcopter.

### Labs

1. Implement a second-order linear ESO.
2. Plot true disturbance versus estimated disturbance.
3. Sweep observer bandwidth under sensor noise.
4. Compare PID and LADRC under parameter mismatch and step disturbances.

## Module 19 — ADRC for Quadcopter Axes

**Estimated effort:** 14–18 hours

### Strategy

Do not replace the entire flight controller at once. Replace one well-defined loop, validate it, and then expand.

### Progression

1. Vertical-velocity/altitude LADRC
2. Roll-rate LADRC
3. Roll-attitude outer loop with LADRC inner loop
4. Optional pitch/yaw extension

### Comparison matrix

| Scenario | PID | LADRC |
|---|---|---|
| Nominal hover | tracking and effort | tracking and effort |
| Mass +20% | recovery and offset | recovery and offset |
| Thrust model error | robustness | disturbance estimate |
| Wind step/gust | peak error and settling | peak error and settling |
| Motor degradation | authority and recovery | estimate and recovery |
| Sensor noise | output variance | observer sensitivity |

### Required conclusion

The learner must identify conditions where ADRC improves robustness and conditions where its observer increases noise sensitivity or demands unrealistic control authority.

## Module 20 — Gazebo Quadcopter Flight-Control Capstone

**Estimated effort:** 30–45 hours

### Objective

Transfer the tested Python controller from C4Dynamics to a Gazebo quadcopter model while keeping the controller API and diagnostic logs consistent.

### Architecture

```mermaid
flowchart TD
    A[Trajectory and mode manager] --> B[Position PID]
    B --> C[Velocity PID]
    C --> D[Attitude controller]
    D --> E[Rate PID or ADRC]
    E --> F[Mixer and actuator limits]
    F --> G[Gazebo quadcopter plant]
    G --> H[IMU, barometer, and pose sensors]
    H --> I[Filters and state estimates]
    I --> B
    I --> C
    I --> D
    I --> E
```

### Capstone milestones

#### Milestone 1 — Interface and timing

- Define command, state, sensor, actuator, and timestamp messages.
- Measure simulator and controller update rates.
- Detect stale measurements and non-monotonic timestamps.
- Record deterministic replay data where possible.

#### Milestone 2 — Plant validation

- Verify mass, inertia, gravity, motor order, spin direction, thrust, and torque signs.
- Measure simulated motor step response.
- Find hover command experimentally.
- Compare Gazebo step tests against the C4Dynamics model.

#### Milestone 3 — Inner loops

- Motor mixer
- Angular-rate controller
- Attitude controller
- Saturation, anti-windup, and controller reset
- Automated roll, pitch, and yaw step tests

#### Milestone 4 — Translation loops

- Altitude and vertical-velocity control
- Horizontal velocity and position control
- Tilt/thrust limiting
- Takeoff, hover, waypoint, and landing logic

#### Milestone 5 — State estimation

- Low-pass gyro/acceleration filtering
- Complementary attitude estimation or simulator truth comparison
- Vertical-state Kalman filter
- Configurable sensor noise, bias, and delay

#### Milestone 6 — Robustness and ADRC

- Wind force and torque disturbances
- Added payload/mass mismatch
- Thrust coefficient mismatch
- PID-versus-LADRC evaluation on selected loops
- Failure behavior under temporary sensor or command loss

### Minimum acceptance criteria

Initial targets to refine after measuring the selected Gazebo vehicle:

- Stable takeoff and hover for 60 seconds.
- Roll/pitch attitude step overshoot below 15% in the nominal model.
- Attitude settling time below 1.5 seconds for moderate commands.
- Altitude error below 0.15 m RMS during nominal hover.
- Position error below 0.35 m RMS during nominal position hold.
- No sustained integrator windup after actuator saturation.
- Recovery from a bounded wind gust without unsafe attitude or altitude loss.
- Controller remains stable with ±20% mass uncertainty.
- Every experiment records latency, error metrics, control effort, and saturation time.
- A reproducible report compares PID and ADRC using identical scenarios.

---

## 7. Controller Evaluation Framework

Every controller is evaluated across five dimensions:

| Dimension | Example measurements |
|---|---|
| Tracking | RMSE, IAE, overshoot, rise and settling time |
| Robustness | error under parameter mismatch and disturbances |
| Control effort | RMS/peak command, command rate, energy proxy |
| Constraint handling | saturation duration and windup recovery |
| Implementation | update time, timing sensitivity, test coverage |

Every major experiment should run a scenario matrix:

1. Nominal model
2. Parameter error
3. Measurement noise
4. Sensor bias
5. External disturbance
6. Actuator saturation
7. Timing jitter or delay
8. Combined realistic case

## 8. Assessment Strategy

Each module contains:

- A readiness check
- Concept explanation and physical derivation
- One from-first-principles implementation
- Guided laboratory
- Real-problem challenge
- Parameter sweep or robustness experiment
- Three to five option-based checkpoints with feedback
- Failure-analysis report
- Automated acceptance tests

### Suggested weighting

| Component | Weight |
|---|---:|
| Quizzes and derivations | 15% |
| Implementations and tests | 20% |
| Module laboratories | 25% |
| Phase projects | 20% |
| Quadcopter capstone | 20% |

## 9. Definition of Done

A controller is not complete until the learner can:

- Derive or justify the plant model.
- State the controller’s assumptions.
- Explain the physical role of every term.
- Demonstrate stable nominal behavior.
- Measure transient and steady-state performance.
- Show actuator-limited behavior.
- Test noise, delay, disturbance, and parameter mismatch.
- Identify failure conditions.
- Reproduce results with one documented command.

## 10. Course Production Roadmap

### Release 0 — Shared infrastructure

- Python project with `uv`, `pyproject.toml`, pytest, ruff, and pyright
- Simulation loop and common interfaces
- Metrics, logging, plotting, and parameter-sweep utilities
- Module, quiz, laboratory, and experiment-report templates

### Release 1 — Feedback foundations

- Modules 1–4
- Thermal and cruise-control projects
- C4Dynamics integration proof of concept

### Release 2 — Production-quality PID

- Modules 5–8
- Reusable tested PID package
- DC motor project and automated tuning experiments

### Release 3 — Filters and cascades

- Modules 9–12
- Sensor/noise library
- Complementary and 1D Kalman filters
- Balancing-system project

### Release 4 — C4Dynamics quadcopter

- Modules 13–17
- Six-DOF quadcopter model
- Complete cascaded PID stack
- Scenario-based evaluation

### Release 5 — ADRC and Gazebo

- Modules 18–20
- LADRC and ESO implementation
- Gazebo controller adapter
- Final PID-versus-ADRC report

## 11. Recommended First Sprint

Build Module 1 and the reusable simulation foundation.

### Deliverables

1. `uv` Python project with runtime and development dependency groups.
2. Typed `Plant`, `Controller`, `Sensor`, `Actuator`, and `Logger` protocols.
3. Fixed-step simulation runner.
4. Point-mass plant.
5. Bang-bang and proportional controllers.
6. Step-response metrics.
7. Matplotlib dashboard showing reference, state, error, and command.
8. pytest tests for plant dynamics and feedback sign.
9. Laboratory instructions and a 10-question quiz.

### Success condition

A learner can derive `m*x_ddot = u`, implement it as two first-order state equations, run open- and closed-loop simulations, explain every signal, and predict what changing `Kp`, mass, disturbance, or `dt` will do before running the experiment.

## 12. Advanced Topics Intentionally Deferred

The following subjects fit after the core course:

- LQR and full-state feedback
- MPC and explicit constraint optimization
- System identification from flight logs
- Extended and unscented Kalman filters
- Nonlinear geometric attitude control
- Control allocation under motor failure
- Adaptive control
- Hardware-in-the-loop and real flight-controller deployment

They are deferred so that PID, cascaded control, estimation, actuator realities, and ADRC receive enough practical depth.

---

## Final Learning Outcome

After completing the course, the learner will be able to start with a real physical system, derive an appropriate model, build and validate a simulation, implement a practical digital controller, filter noisy measurements, design cascaded loops, quantify robustness and constraints, and transfer the controller from a transparent Python model to a higher-fidelity Gazebo simulation.
<!-- --8<-- [end:syllabus] -->

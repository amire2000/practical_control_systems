# Practical Control Systems in Python

## Domain model

- The **plant** is the physical system being controlled. The simulation
  advances its state as applied inputs and disturbances change.
- A **sensor** measures the plant output. An **estimator** uses measurements
  to infer the state used for feedback.
- A **reference** or **setpoint** is the desired output. For the cart,
  tracking error is reference position minus measured position.
- A **controller** turns the tracking error or estimated state into a command.
  The **actuator** applies the command within its physical limits.
- In **cascaded control**, the outer loop supplies a setpoint to a faster inner
  loop. A quadcopter attitude loop can command an inner angular-rate loop.
- **Active disturbance rejection control (ADRC)** uses an observer to estimate
  and compensate for the combined effects of disturbances and model mismatch.
- Experiments compare controllers against the same references, disturbances,
  and actuator limits using tracking, robustness, and control-effort metrics.

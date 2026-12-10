# PID control in a nutshell

PID control turns the difference between a target and a measured output into
an actuator command. The diagram shows the three terms calculated from the
same error and then added before the process receives the command.

[![PID feedback loop. The setpoint minus the measured output gives the error. The P, I, and D terms are summed to drive the process, and the output feeds back to the error junction.](images/pid-control.svg)](images/pid-control.svg)

## Start with the error

The error is the target minus the measured output:

\[
e(t)=r(t)-y(t)
\]

If the target is above the measured output, the error is positive. A
negative-feedback controller should then command the process in the direction
that reduces the error.

## The three terms

- **P** reacts to the error now. Increasing \(K_p\) usually makes the response
  faster, but can increase overshoot.
- **I** accumulates error over time. It removes a persistent offset, but can
  build up while an actuator is saturated. That buildup is called integral
  windup.
- **D** reacts to how quickly the error changes. It acts like a brake during
  fast motion, but measurement noise can make the derivative command noisy.

The combined command is:

\[
u(t)=K_p e(t)+K_i\int_0^t e(\tau)\,d\tau+K_d\frac{de(t)}{dt}
\]

In the practical labs, the command is also limited by the actuator. The
requested command and the applied command should both be logged so that
saturation and anti-windup are visible in the plots.

## How to read the loop

1. Choose a target \(r\).
2. Measure the process output \(y\).
3. Subtract the measurement from the target.
4. Calculate P, I, and D from the error.
5. Add the three contributions.
6. Apply actuator limits and send the resulting command to the process.
7. Measure the new output and repeat at the next timestep.

The [mass–spring–damper module](module-1/index.md) uses this sequence to
compare open loop, P, and PD control before adding integral action in later
modules.

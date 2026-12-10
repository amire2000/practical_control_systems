"""Compare open-loop, P, and PD control on a mass attached to a spring."""

from argparse import ArgumentParser
from math import isclose
from pathlib import Path
from typing import NamedTuple

TARGET = 1.0
STEP_FORCE = 4.0
KP = 12.0
KD = 6.0
DT = 0.01
DURATION = 8.0
PUSH_TIME = 4.0
DEFAULT_MASS = 1.0
DEFAULT_STIFFNESS = 4.0
DEFAULT_DAMPING = 1.0


# --8<-- [start:plant]
def step(position, velocity, command, disturbance, *, mass, stiffness, damping, dt):
    """Advance the mass by one timestep and return its position and velocity."""
    spring_force = -stiffness * position
    damper_force = -damping * velocity
    acceleration = (command + disturbance + spring_force + damper_force) / mass
    velocity += acceleration * dt
    position += velocity * dt
    return position, velocity
# --8<-- [end:plant]


# --8<-- [start:open-loop]
def open_loop(position, velocity):
    """Apply the same constant force regardless of the motion."""
    return STEP_FORCE
# --8<-- [end:open-loop]


# --8<-- [start:proportional]
def proportional(position, velocity):
    """Apply force in proportion to the position error."""
    return KP * (TARGET - position)
# --8<-- [end:proportional]


# --8<-- [start:derivative]
def proportional_derivative(position, velocity):
    """Apply proportional feedback and a force opposing velocity."""
    return proportional(position, velocity) - KD * velocity
# --8<-- [end:derivative]


class Sample(NamedTuple):
    """Store state and forces at the start of one simulation step."""

    time: float
    position: float
    velocity: float
    command: float
    disturbance: float


# --8<-- [start:simulate]
def simulate(controller, *, mass=DEFAULT_MASS, stiffness=DEFAULT_STIFFNESS,
             damping=DEFAULT_DAMPING, push=0.0):
    """Run an eight-second fixed-step experiment from rest."""
    position = velocity = 0.0
    samples = []
    for index in range(round(DURATION / DT) + 1):
        time = index * DT
        disturbance = push if time >= PUSH_TIME else 0.0
        command = controller(position, velocity)
        samples.append(Sample(time, position, velocity, command, disturbance))
        position, velocity = step(
            position, velocity, command, disturbance,
            mass=mass, stiffness=stiffness, damping=damping, dt=DT,
        )
    return samples
# --8<-- [end:simulate]


def save_plot(output, push):
    """Plot the three responses and commanded forces on aligned time axes."""
    from matplotlib import pyplot as plt

    figure, (position_axes, force_axes) = plt.subplots(
        2, 1, sharex=True, figsize=(8, 6), layout="constrained"
    )
    controllers = (
        ("Open loop", open_loop, "#475569"),
        ("P", proportional, "#1d4ed8"),
        ("PD", proportional_derivative, "#b91c1c"),
    )
    for label, controller, color in controllers:
        time, position, _, command, disturbance = zip(*simulate(controller, push=push))
        position_axes.plot(time, position, label=label, color=color)
        force_axes.plot(time, command, label=label, color=color)

    position_axes.axhline(TARGET, color="#0f172a", linestyle="--", label="Target")
    if push:
        force_axes.step(time, disturbance, where="post", color="#0f766e", linestyle=":",
                        label="External force")
    position_axes.set(ylabel="Position (m)", title="Mass–spring–damper step response")
    force_axes.set(xlabel="Time (s)", ylabel="Force (N)")
    for axes in (position_axes, force_axes):
        axes.legend(loc="upper right")
        axes.grid(alpha=0.25)
    figure.savefig(output, dpi=160)
    plt.close(figure)


def check():
    """Check force signs, the feedback equilibria, and the effect of damping."""
    common = {"mass": 1.0, "stiffness": 4.0, "damping": 1.0, "dt": 0.01}
    assert step(1.0, 0.0, 0.0, 0.0, **common)[1] < 0.0
    assert step(0.0, -1.0, 0.0, 0.0, **common)[1] > -1.0
    assert step(1.0, 0.0, STEP_FORCE, 0.0, **common) == (1.0, 0.0)
    assert proportional(0.0, 0.0) > 0.0 > proportional(2.0, 0.0)
    assert proportional_derivative(0.5, 1.0) < proportional(0.5, 1.0)
    p_run = simulate(proportional)
    pd_run = simulate(proportional_derivative)
    assert max(sample.position for sample in pd_run) < max(sample.position for sample in p_run)
    equilibrium = (KP * TARGET) / (DEFAULT_STIFFNESS + KP)
    assert isclose(pd_run[-1].position, equilibrium, abs_tol=1e-4)
    pushed = simulate(proportional_derivative, push=2.0)
    assert pushed[399].disturbance == 0.0 and pushed[400].disturbance == 2.0
    assert isclose(pushed[-1].position, equilibrium + 2.0 / (DEFAULT_STIFFNESS + KP), abs_tol=1e-4)


def main():
    """Run the self-check or save the comparison figure."""
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("mass-spring-damper.png"))
    parser.add_argument("--push", action="store_true", help="Add a +2 N external step at 4 s.")
    parser.add_argument("--check", action="store_true", help="Run model checks without Matplotlib.")
    args = parser.parse_args()
    if args.check:
        check()
        print("Mass–spring–damper checks passed.")
    else:
        save_plot(args.output, push=2.0 if args.push else 0.0)
        print(f"Saved {args.output}")


if __name__ == "__main__":
    main()

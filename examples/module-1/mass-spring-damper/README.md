# Mass–spring–damper simulation

Run this example from the course repository root using Python 3.12 and
Matplotlib. If your repository environment only has the site dependencies,
install Matplotlib into that local environment with `uv pip install matplotlib`.

```bash
uv run python examples/module-1/mass-spring-damper/simulate.py --check
uv run python examples/module-1/mass-spring-damper/simulate.py --output response.png
uv run python examples/module-1/mass-spring-damper/simulate.py --push --output disturbance.png
```

The first command checks the spring and damper signs, the controller signs,
the PD equilibrium, and the disturbance timing. The figures compare the
position and commanded force for open loop, P, and PD. The second figure also
shows the external force step after four seconds.

The model assumes a horizontal guide, a linear spring and damper, ideal
position and velocity measurements, and an actuator without force limits.

# Practical Control Systems in Python

A hands-on control-systems course that starts with physical models and builds
toward a cascaded quadcopter flight controller. You will model plants,
simulate feedback loops, implement practical PID, add filtering and cascades,
and compare PID with ADRC under disturbances and model uncertainty.

The complete course structure, modules, labs, projects, and capstone criteria
are in the [syllabus](practical_control_systems_python_course_roadmap.md).

## View the course site locally

```bash
uv venv
uv pip install -r requirements-docs.txt
uv run mkdocs serve
```

Open the address printed by MkDocs. Use `Ctrl+C` to stop the local server.

To build a static site instead:

```bash
uv run mkdocs build
```

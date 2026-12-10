# Practical Control Systems in Python

A hands-on course in practical PID control using Python simulations. The
course starts with a mass–spring–damper and ends with cascaded quadcopter
altitude control.

The [syllabus](docs/syllabus.md) lists the course sequence, labs, and readiness
checks.

## View the course site locally

```bash
uv venv
uv pip install -r requirements-docs.txt
uv run mkdocs serve
```

Open the address printed by MkDocs. Use `Ctrl+C` to stop the local server.

To build a static site instead:

```bash
uv run mkdocs build --strict
```

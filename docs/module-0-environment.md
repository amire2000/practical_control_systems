# Module 0 — Development Environment

**Goal:** create one reproducible Python environment for every course lab, then make VS Code use it.

You need VS Code and `uv`. You do **not** need to install Python separately: `uv` can download Python 3.12 for this project.

---

## 1. Install the tools

Install [VS Code](https://code.visualstudio.com/) and then install `uv` using the [official installer](https://docs.astral.sh/uv/getting-started/installation/). Restart your terminal afterwards and confirm:

```bash
uv --version
code --version
```

If `code` is not found, open VS Code, press `Ctrl+Shift+P`, and run **Shell Command: Install 'code' command in PATH** (macOS/Linux). On Windows, reopen PowerShell after installing VS Code.

---

## 2. Create the course project and install packages

Use a new folder for simulations; this documentation repository is not the project environment.

```bash
mkdir practical-control-course
cd practical-control-course
uv init --python 3.12
uv add numpy scipy matplotlib control c4dynamics pandas
uv add --dev pytest ruff pyright
uv sync
```

`uv` writes `pyproject.toml` (the dependency list), `uv.lock` (exact reproducible versions), and `.venv` (the local virtual environment). Commit the first two; do not commit `.venv`.

`c4dynamics` and Gazebo work belong to later course phases. If `c4dynamics` cannot install on your platform, remove it for now and add it before Module 13:

```bash
uv remove c4dynamics
```

---

## 3. Set up VS Code

Open the project folder:

```bash
code .
```

Install these extensions from the Extensions view (`Ctrl+Shift+X`):

- **Python** (`ms-python.python`)
- **Pylance** (`ms-python.vscode-pylance`)
- **Ruff** (`charliermarsh.ruff`)

Then press `Ctrl+Shift+P`, run **Python: Select Interpreter**, and choose the interpreter inside this project's `.venv`. VS Code uses that interpreter for running, debugging, testing, and completions. A workspace-local `.venv` is normally discovered automatically.

Enable test discovery once: open the Testing view, choose **Configure Python Tests**, then choose **pytest**. Do not create a `launch.json` or workspace settings file yet; the Python extension configuration above is enough for the first modules.

---

## 4. Verify the environment

Run this from VS Code's integrated terminal:

```bash
uv run python -c "import numpy, scipy, matplotlib, control, c4dynamics, pandas; print('environment ready')"
uv run ruff check .
uv run pyright
uv run pytest
```

The last three commands may report that there are no source files or tests yet; that is expected. When a command fails because a package is missing, run `uv sync` first. When VS Code uses the wrong Python, repeat **Python: Select Interpreter** and choose `.venv`.

---

## Readiness check

Before Module 1, answer from memory:

1. Which file declares the project's dependencies?
2. Which command runs Python with the project's locked environment?
3. Which interpreter must VS Code select?

<details>
<summary>Answers</summary>

1. `pyproject.toml`.
2. `uv run python ...`.
3. The Python executable in this project's `.venv`.
</details>

---

## References

- [uv: working on projects](https://docs.astral.sh/uv/guides/projects/)
- [VS Code: Python environments](https://code.visualstudio.com/docs/python/environments)

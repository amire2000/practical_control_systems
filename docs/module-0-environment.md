# Module 0 — Development Environment

**Goal:** create one reproducible Python environment for every course lab, then make VS Code use it.

**Estimated effort:** 1–2 hours

## By the end, you will be able to

- Create a **[locked project](#2-create-the-course-project-and-install-packages)** with `uv`.
- Select the **[virtual environment](#3-set-up-vs-code)** in VS Code.
- Run an **[environment smoke test](#4-verify-the-environment)**.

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
uv run python -c "import numpy, scipy, matplotlib, control, pandas; print('environment ready')"
uv run ruff check .
uv run pyright
uv run pytest
```

If you installed `c4dynamics`, also run `uv run python -c "import c4dynamics"`.
Ruff, Pyright, and pytest may report that there are no source files or tests
yet. When a package is missing, run `uv sync` first. When VS Code uses the
wrong Python, repeat **Python: Select Interpreter** and choose `.venv`.

---

## Readiness check

<div class="quiz" data-answer="project" data-explanation="pyproject.toml declares the dependencies. uv.lock records the resolved versions.">
  <fieldset>
    <legend>Which file declares the project's dependencies?</legend>
    <label><input type="radio" name="m0-dependencies" value="lock"> uv.lock</label>
    <label><input type="radio" name="m0-dependencies" value="project"> pyproject.toml</label>
    <label><input type="radio" name="m0-dependencies" value="settings"> .vscode/settings.json</label>
  </fieldset>
  <button type="button" class="quiz-check">Check answer</button>
  <p class="quiz-result" aria-live="polite"></p>
</div>

<div class="quiz" data-answer="run" data-explanation="uv run uses the project environment and runs the requested command inside it.">
  <fieldset>
    <legend>Which command runs Python in the course project environment?</legend>
    <label><input type="radio" name="m0-uv" value="sync"> uv sync</label>
    <label><input type="radio" name="m0-uv" value="lock"> uv lock</label>
    <label><input type="radio" name="m0-uv" value="run"> uv run python</label>
  </fieldset>
  <button type="button" class="quiz-check">Check answer</button>
  <p class="quiz-result" aria-live="polite"></p>
</div>

<div class="quiz" data-answer="venv" data-explanation="The project’s .venv contains the interpreter and packages the course commands use.">
  <fieldset>
    <legend>Which interpreter should VS Code select?</legend>
    <label><input type="radio" name="m0-interpreter" value="venv"> The interpreter in the project's .venv</label>
    <label><input type="radio" name="m0-interpreter" value="system"> The system interpreter</label>
    <label><input type="radio" name="m0-interpreter" value="any"> Any interpreter with the same Python version</label>
  </fieldset>
  <button type="button" class="quiz-check">Check answer</button>
  <p class="quiz-result" aria-live="polite"></p>
</div>

Next, build the simulation in [Module 1 — Mass–spring–damper and feedback](module-1/index.md).

---

## References

- [uv: working on projects](https://docs.astral.sh/uv/guides/projects/)
- [VS Code: Python environments](https://code.visualstudio.com/docs/python/environments)

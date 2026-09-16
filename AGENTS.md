# Site maintenance rules

This is an MkDocs Material site for the Practical Control Systems in Python
course. Keep changes small, instructional, and buildable.

## Work locally

Create the documentation environment once, then use `uv` for all site commands:

```bash
uv venv
uv pip install -r requirements-docs.txt
uv run mkdocs serve
uv run mkdocs build --strict
```

Run `uv run mkdocs build --strict` after every documentation or configuration
change. Do not edit the generated `site/` directory.

## Content and navigation

- Write course content in `docs/` using Markdown.
- Put each new numbered module at `docs/module-N/index.md` and add it to
  `mkdocs.yml` navigation.
- Keep the syllabus source of truth in
  `practical_control_systems_python_course_roadmap.md`; `docs/syllabus.md`
  includes that file with `pymdownx.snippets`.
- Each module should state its goal, estimated effort, practical work, and a
  readiness or acceptance check.
- Prefer concrete physical examples, equations, experiments, plots, and
  measurable criteria over generic theory.

## Math and dependencies

- Display equations use `\\[` and `\\]` on separate lines; inline equations use
  `\\(` and `\\)`.
- Preserve the `pymdownx.arithmatex` and MathJax entries in `mkdocs.yml`, plus
  `docs/javascripts/mathjax.js`, so LaTeX renders in Material.
- Add documentation packages only to `requirements-docs.txt`; do not add a
  dependency when Markdown or existing MkDocs Material features suffice.

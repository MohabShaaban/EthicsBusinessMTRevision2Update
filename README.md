# HUM X71 · Midterm 2 Drill Sheets

An interactive practice-exam site built from the *12 Midterm 2 Practice Exams* bank (Alexandria University, Faculty of Engineering – SSP).

- **12 exam sheets**, each with **40 questions** (15 Business MCQs + 25 Ethics & Law True/False) — all 480 questions included
- Pick any sheet from the home screen
- **Instant feedback**: after you answer, the correct answer and the lecture-based explanation appear (classic exam traps are flagged)
- Question map, skip/return, keyboard shortcuts, results screen with review filters
- **Dark mode** (follows your system, toggle in the header or press `D`)
- Progress and best scores are saved in your browser (`localStorage`)
- Plain HTML/CSS/JS — no build step, no dependencies

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000   # then visit http://localhost:8000
```

## Deploy to GitHub Pages

**Option A — simplest (deploy from branch)**
1. Create a new GitHub repository and push the contents of this folder to the `main` branch (so `index.html` is at the repo root).
2. Go to **Settings → Pages**, set **Source** to *Deploy from a branch*, choose `main` and `/ (root)`, then Save.
3. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.

**Option B — GitHub Actions**
A workflow is included at `.github/workflows/pages.yml`. In **Settings → Pages** set **Source** to *GitHub Actions*; every push to `main` then deploys automatically.

## Project layout

```
index.html        page shell
style.css         blueprint / drafting-sheet theme (light + dark)
app.js            routing, exam flow, scoring, storage
data/exam1..12.js question banks (questions, answers, explanations)
```

Question format (in `data/examN.js`): `m` = 15 MCQs `[text, options, correctIndex, explanation, source]`, `t` = 25 True/False `[text, isTrue, explanation, source]`. An explanation starting with `!` marks a classic exam trap.

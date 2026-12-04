# EduSustain AI — Generative AI Adoption in Education

Built as a survey and analytics dashboard to look into how perceived AI threats and knowledge management affect generative AI adoption in education for social sustainability.

Generative AI can help teaching and learning, but people also worry about job loss, privacy, unfair assessment and becoming too dependent on it. This project asks one question: **does good knowledge management (training, clear ethical guidelines, shared support) help schools and colleges adopt AI in a way that stays fair and inclusive?**

The dashboard collects survey responses from educators, students and administrators, turns them into simple metrics and charts, and suggests a small pilot program for responsible AI use.

---

## What you can do with it

| Screen | What it does |
|---|---|
| **Overview** | Four headline numbers, four charts, filters by role and adoption level, and an institution comparison with saved snapshots |
| **Survey tool** | A short survey (about 2 minutes) that adds a new response to the sample right away |
| **Deep insights** | The main argument in plain words, three recommendations, the five-stage pilot plan, and a pilot tracker |

Header actions:

- **Download PDF** — a one-page executive summary for the role and adoption view you have selected. Made on demand and saved only to your device.
- **Export summary** — the same headline numbers as a plain text file.
- **Reset sample** — brings back the original 184 sample responses and clears the filters.

The app has no sign-in. Saved comparisons and pilot progress are shared by everyone who opens it.

---

## How each metric is calculated

All survey ratings use a 1–5 scale (1 = not in place, 5 = strongly established).

| Metric | In plain words | Calculation |
|---|---|---|
| **Total survey sample** | How many responses match the current filters | Count of responses |
| **Average AI adoption** | How much people already use AI in their work | Average adoption rating ÷ 5 × 100 |
| **Perceived threat index** | How many kinds of risk people worry about | Average number of threats each person ticked, out of 5 (job displacement, over-reliance, evaluation fairness, data privacy, digital inequity) |
| **KM readiness** | How well the institution supports people with training, ethics guidance and help | Average of the three knowledge-management ratings ÷ 5 × 100 |
| **Social sustainability signal** | Whether AI is seen as improving access, inclusion and affordability | Average of each of the three ratings, out of 5 |

**Institution comparison** shows response count, adoption and KM readiness for each institution type you select (public university, private college, community college, research institute). Choose at least two and give the comparison a name to save it.

> The 184 sample responses are realistic but made up for demonstration. Treat the results as a working example of the method, not as published findings.

---

## Charts

1. **Adoption and perceived threat by role** — compares educators, students and administrators.
2. **What people are most concerned about** — how often each threat was selected.
3. **Knowledge management maturity** — training, ethics, support, access and inclusion on one radar.
4. **Social sustainability signal** — access, inclusion and affordability scores.

All charts update when you change the role or adoption filter.

---

## The pilot program

A five-stage plan for trying AI responsibly at small scale:

1. **Institutional AI audit** — map current tools, concerns and confidence.
2. **Open knowledge repository** — a shared library of prompts and policies.
3. **Faculty co-design** — build assessment rubrics together with teachers.
4. **Student equity sandbox** — remove licence and access barriers.
5. **Quarterly social review** — check the effect on fairness and inclusion.

Tick off stages in the **Pilot tracker** on the Deep insights screen. Progress is saved.

---

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui, Recharts, TanStack Query
- **Backend:** FastAPI (Python), Pydantic v2, Motor (async MongoDB driver), ReportLab for the PDF
- **Database:** MongoDB

```
backend/
  server.py              App entry point; every route is under /api
  routers/research.py    Survey, sample data, snapshots, pilot tasks, PDF report
  models/research.py     Request and response models
  lib/db.py              MongoDB connection and indexes
frontend/
  src/components/ResearchDashboard.tsx   Overview, survey and insights screens
  src/components/WorkspacePanels.tsx     Institution comparison and pilot tracker
  src/types/research.ts                  TypeScript types matching the backend models
memory/SPEC.md           Short project specification
```

---

## Running it locally

You need Python 3.11+, Node.js 20+ with Yarn, and a running MongoDB.

```bash
git clone https://github.com/robinchaudhary157/generative-ai-adoption-in-edu.git
cd generative-ai-adoption-in-edu
```

**1. Backend**

```bash
cd backend
cp .env.example .env        # then edit the values
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

`backend/.env` settings (placeholders only — use your own values):

```
MONGO_URL="mongodb://localhost:27017"
DB_NAME="edusustain"
CORS_ORIGINS="http://localhost:3000"
```

**2. Frontend**

```bash
cd frontend
yarn install
yarn dev                    # opens on http://localhost:3000
```

The frontend calls the backend through relative `/api` paths, and the Vite dev server forwards them to port 8001.

The first time you open the dashboard, the 184 sample responses and the five pilot stages are created automatically.

---

## API reference

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/research/responses` | All survey responses |
| POST | `/api/research/responses` | Add a survey response |
| POST | `/api/research/reset-sample` | Restore the 184 sample responses |
| GET | `/api/research/report.pdf?role=…&adoption_level=…` | Download the PDF summary |
| GET / POST | `/api/research/snapshots` | List or save named institution comparisons |
| DELETE | `/api/research/snapshots/{id}` | Delete a saved comparison |
| GET | `/api/research/pilot-tasks` | The five pilot stages and their status |
| PATCH | `/api/research/pilot-tasks/{id}` | Mark a stage done or not done |

---

## Limitations

- Sample data is synthetic. Collect real responses before drawing conclusions.
- No sign-in, so anyone with the link can add responses, save comparisons and update pilot progress.
- "Reset sample" removes every survey response, including new ones.

---

## What is not in this repository

To keep credentials private, these files are deliberately left out (see `.gitignore`):

- `backend/.env` and `frontend/.env` — real settings and connection strings. Copy `backend/.env.example` and fill in your own values.
- Credential, token and key files, local logs, test output and editor or platform working folders.

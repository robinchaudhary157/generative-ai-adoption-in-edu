# EduSustain AI Research Dashboard

## What it does
No-login research dashboard for a college project examining how perceived AI threats and knowledge-management readiness relate to generative AI adoption and social sustainability in education.

## Data model
`research_responses` stores respondent role, institution type, adoption level (1–5), selected perceived threats, knowledge-management ratings, social-sustainability ratings, benefits, concerns, optional qualitative feedback, a UUID string id, and UTC submission timestamp.

## Key flows
- Overview loads 184 deterministic sample responses from `GET /api/research/responses`, derives KPIs and charts, and filters by role/adoption level.
- Survey captures a new response and persists it through `POST /api/research/responses`; success invalidates the research query and returns the user to Overview.
- Insights presents a plain-language sustainable adoption thesis and five-stage pilot framework.
- Reset Sample explicitly restores the deterministic 184-response sample through `POST /api/research/reset-sample`.
- Export Summary downloads a local text summary of the active filtered view.
- Download PDF generates a viva-ready PDF executive summary on demand from the current role/adoption view; it is downloaded locally and not stored.
- Institution Compare shows institution-type comparisons and lets users save/load/delete named snapshots in the shared no-login workspace.
- Pilot Tracker persists completion state for the five responsible-AI pilot stages in MongoDB.

## Roles/auth
There is no sign-in, role-based access control, or seeded account in this prototype. Respondent role is survey data, not an authenticated role.

## Integrations
MongoDB persists research responses, named institution snapshots, and pilot task progress. No object storage is used because PDFs download locally on demand. No AI chat, payments, email, or third-party account integration is used.
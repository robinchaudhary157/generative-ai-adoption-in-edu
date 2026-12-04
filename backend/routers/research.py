import asyncio
import random
from io import BytesIO
from datetime import datetime, timezone
from typing import List

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import Response
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from pymongo import ReturnDocument

from lib.db import db
from models.research import (
    InstitutionSnapshot,
    InstitutionSnapshotCreate,
    PilotTask,
    PilotTaskUpdate,
    ResearchResponse,
    ResearchResponseCreate,
    SampleResetResponse,
)

router = APIRouter(prefix="/research", tags=["research"])
sample_data_lock = asyncio.Lock()

ROLES = ["Educator", "Student", "Administrator"]
INSTITUTIONS = ["Public University", "Private College", "Community College", "Research Institute"]
THREATS = [
    "Job displacement",
    "Cognitive over-reliance",
    "Evaluation fairness",
    "Data privacy",
    "Digital inequity",
]
BENEFITS = ["Personalized support", "Faster content creation", "Accessibility", "Tutoring access", "Administrative efficiency"]
CONCERNS = ["Privacy and IP", "Accuracy", "Over-reliance", "Academic integrity", "Unequal access"]
PILOT_TASKS = [
    ("01", "Institutional AI audit", "Map current tools, threats, and confidence."),
    ("02", "Open knowledge repository", "Launch a shared prompt and policy library."),
    ("03", "Faculty co-design", "Build assessment rubrics with faculty."),
    ("04", "Student equity sandbox", "Remove licensing and access barriers."),
    ("05", "Quarterly social review", "Run a quarterly social impact audit."),
]


def _bounded(value: int) -> int:
    return max(1, min(5, value))


def build_sample_responses() -> List[dict]:
    rng = random.Random(2026)
    counts = {"Educator": 68, "Student": 82, "Administrator": 34}
    documents: List[dict] = []
    role_bias = {"Educator": (3, 4), "Student": (3, 5), "Administrator": (2, 3)}

    for role in ROLES:
        for index in range(counts[role]):
            low, high = role_bias[role]
            adoption = _bounded(round(rng.triangular(low, high, (low + high) / 2)))
            if role == "Student" and index % 5 == 0:
                adoption = 5
            if role == "Administrator" and index % 4 == 0:
                adoption = 2
            threat_base = 4 if role == "Educator" else 3
            if role == "Student" and index % 3 == 0:
                threat_base = 4
            if role == "Administrator" and index % 4 == 0:
                threat_base = 2
            threats = rng.sample(THREATS, k=2 + (index % 3))
            if role == "Educator" and "Job displacement" not in threats:
                threats[0] = "Job displacement"
            if role == "Student" and "Evaluation fairness" not in threats:
                threats[0] = "Evaluation fairness"
            km_training = _bounded(threat_base - 1 + rng.randint(0, 2))
            km_guidelines = _bounded(threat_base - 1 + rng.randint(0, 2))
            km_support = _bounded(threat_base + rng.randint(-1, 1))
            access = _bounded(adoption + rng.randint(-1, 1))
            inclusion = _bounded(adoption + rng.randint(-1, 1))
            affordability = _bounded(3 + rng.randint(-1, 1))
            benefits = rng.sample(BENEFITS, k=2 + (index % 2))
            concerns = rng.sample(CONCERNS, k=2 + (index % 2))
            documents.append(
                ResearchResponse(
                    respondent_role=role,
                    institution_type=INSTITUTIONS[index % len(INSTITUTIONS)],
                    adoption_level=adoption,
                    perceived_threats=threats,
                    km_training=km_training,
                    km_guidelines=km_guidelines,
                    km_support=km_support,
                    sustainability_access=access,
                    sustainability_inclusion=inclusion,
                    sustainability_affordability=affordability,
                    benefits=benefits,
                    concerns=concerns,
                    qualitative_feedback="Sample research response",
                ).model_dump()
            )
    return documents


async def ensure_sample_data() -> None:
    async with sample_data_lock:
        if await db.research_responses.count_documents({}) == 0:
            await db.research_responses.insert_many(build_sample_responses())


@router.get("/responses", response_model=List[ResearchResponse])
async def get_research_responses():
    await ensure_sample_data()
    records = await db.research_responses.find().sort("submitted_at", 1).to_list(500)
    return [ResearchResponse(**record) for record in records]


@router.post("/responses", response_model=ResearchResponse)
async def create_research_response(input: ResearchResponseCreate):
    response = ResearchResponse(**input.model_dump())
    await db.research_responses.insert_one(response.model_dump())
    return response


@router.post("/reset-sample", response_model=SampleResetResponse)
async def reset_sample_data():
    async with sample_data_lock:
        await db.research_responses.delete_many({})
        sample = build_sample_responses()
        await db.research_responses.insert_many(sample)
    return SampleResetResponse(message="Sample data restored", count=len(sample))


async def ensure_pilot_tasks() -> None:
    async with sample_data_lock:
        if await db.pilot_tasks.count_documents({}) == 0:
            await db.pilot_tasks.insert_many([
                PilotTask(id=f"pilot-{stage}", stage=stage, title=title, description=description).model_dump()
                for stage, title, description in PILOT_TASKS
            ])


def _filtered_records(records: List[ResearchResponse], role: str, adoption_level: str, institutions: List[str]) -> List[ResearchResponse]:
    selected = [item for item in records if not institutions or item.institution_type in institutions]
    if role and role != "All roles":
        selected = [item for item in selected if item.respondent_role == role]
    if adoption_level == "High adoption":
        selected = [item for item in selected if item.adoption_level >= 4]
    elif adoption_level == "Moderate":
        selected = [item for item in selected if item.adoption_level == 3]
    elif adoption_level == "Low / hesitant":
        selected = [item for item in selected if item.adoption_level <= 2]
    return selected


@router.get("/snapshots", response_model=List[InstitutionSnapshot])
async def get_snapshots():
    records = await db.institution_snapshots.find().sort("created_at", -1).to_list(100)
    return [InstitutionSnapshot(**record) for record in records]


@router.post("/snapshots", response_model=InstitutionSnapshot)
async def create_snapshot(input: InstitutionSnapshotCreate):
    snapshot = InstitutionSnapshot(**input.model_dump())
    await db.institution_snapshots.insert_one(snapshot.model_dump())
    return snapshot


@router.delete("/snapshots/{snapshot_id}", status_code=204)
async def delete_snapshot(snapshot_id: str):
    result = await db.institution_snapshots.delete_one({"id": snapshot_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Snapshot not found")


@router.get("/pilot-tasks", response_model=List[PilotTask])
async def get_pilot_tasks():
    await ensure_pilot_tasks()
    records = await db.pilot_tasks.find().sort("stage", 1).to_list(20)
    return [PilotTask(**record) for record in records]


@router.patch("/pilot-tasks/{task_id}", response_model=PilotTask)
async def update_pilot_task(task_id: str, input: PilotTaskUpdate):
    updated_at = datetime.now(timezone.utc)
    result = await db.pilot_tasks.find_one_and_update(
        {"id": task_id},
        {"$set": {"completed": input.completed, "updated_at": updated_at}},
        return_document=ReturnDocument.AFTER,
    )
    if not result:
        raise HTTPException(status_code=404, detail="Pilot task not found")
    return PilotTask(**result)


@router.get("/report.pdf")
async def download_report_pdf(
    role: str = Query(default="All roles"),
    adoption_level: str = Query(default="All levels"),
    institutions: str = Query(default=""),
):
    await ensure_sample_data()
    records = await db.research_responses.find().to_list(500)
    parsed = [ResearchResponse(**record) for record in records]
    institution_list = [item for item in institutions.split(",") if item]
    selected = _filtered_records(parsed, role, adoption_level, institution_list)
    count = len(selected)
    adoption = sum(item.adoption_level for item in selected) / count if count else 0
    km_values = [value for item in selected for value in (item.km_training, item.km_guidelines, item.km_support)]
    km = sum(km_values) / len(km_values) if km_values else 0
    threat_counts = {threat: sum(threat in item.perceived_threats for item in selected) for threat in THREATS}
    top_threats = sorted(threat_counts.items(), key=lambda pair: pair[1], reverse=True)[:3]
    styles = getSampleStyleSheet()
    styles["Title"].textColor = colors.HexColor("#064E3B")
    styles["Heading2"].textColor = colors.HexColor("#064E3B")
    buffer = BytesIO()
    document = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=0.65 * inch, leftMargin=0.65 * inch, topMargin=0.6 * inch, bottomMargin=0.6 * inch)
    story = [Paragraph("EduSustain AI", styles["Title"]), Paragraph("Executive research summary · Responsible generative AI in education", styles["Heading2"]), Spacer(1, 0.18 * inch)]
    view_label = f"{'All stakeholders' if role == 'All roles' else role + 's'} · {adoption_level}"
    story.append(Paragraph(f"<b>View:</b> {view_label} &nbsp;·&nbsp; <b>Generated:</b> {datetime.now(timezone.utc).strftime('%d %b %Y')}", styles["BodyText"]))
    story.append(Spacer(1, 0.08 * inch))
    story.append(Paragraph(f"This viva-ready summary reflects {count} responses in the selected view. It is directional evidence for responsible implementation, not a substitute for a broader institutional study.", styles["BodyText"]))
    story.append(Spacer(1, 0.18 * inch))
    summary_table = Table([["Responses", "Average adoption", "Threat index", "KM readiness"], [str(count), f"{round(adoption / 5 * 100)}%", f"{round(sum(len(item.perceived_threats) for item in selected) / count, 1) if count else 0} / 5", f"{round(km / 5 * 100)}%"]], colWidths=[1.65 * inch] * 4)
    summary_table.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#EAEFEA")), ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#064E3B")), ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#D4E0D7")), ("ALIGN", (0, 0), (-1, -1), "CENTER"), ("TOPPADDING", (0, 0), (-1, -1), 9), ("BOTTOMPADDING", (0, 0), (-1, -1), 9)]))
    story.extend([summary_table, Spacer(1, 0.25 * inch), Paragraph("What to discuss", styles["Heading2"])])
    story.append(Paragraph("Knowledge management is the practical lever: visible guidance, faculty training, and shared support can turn threat perception into manageable governance.", styles["BodyText"]))
    story.append(Spacer(1, 0.12 * inch))
    story.append(Paragraph("Top perceived threats", styles["Heading2"]))
    story.append(Table([[threat, f"{mentions} mentions"] for threat, mentions in top_threats], colWidths=[4.3 * inch, 1.2 * inch], style=[("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#D4E0D7")), ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F4F7F5")), ("TOPPADDING", (0, 0), (-1, -1), 7), ("BOTTOMPADDING", (0, 0), (-1, -1), 7)]))
    story.extend([Spacer(1, 0.25 * inch), Paragraph("Recommended next step", styles["Heading2"]), Paragraph("Start with a small equity-aware pilot: audit current use, publish an open knowledge repository, co-design assessment practices, remove access barriers, and review social impact quarterly.", styles["BodyText"])])
    document.build(story)
    return Response(content=buffer.getvalue(), media_type="application/pdf", headers={"Content-Disposition": "attachment; filename=edusustain-executive-summary.pdf"})
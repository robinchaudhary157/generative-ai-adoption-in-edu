import uuid

from .conftest import api_url


def test_submit_research_response_returns_created_row(client):
    marker = f"tscheck-survey-{uuid.uuid4().hex[:10]}"
    payload = {
        "respondent_role": "Student",
        "institution_type": "Public University",
        "adoption_level": 3,
        "perceived_threats": ["Digital inequity"],
        "km_training": 3,
        "km_guidelines": 4,
        "km_support": 3,
        "sustainability_access": 4,
        "sustainability_inclusion": 4,
        "sustainability_affordability": 3,
        "benefits": ["Personalised learning"],
        "concerns": ["Privacy and data use"],
        "qualitative_feedback": marker,
    }
    response = client.post(api_url("/research/responses"), json=payload)
    assert response.status_code == 200, response.text[:300]
    created = response.json()
    assert created["id"]
    assert created["qualitative_feedback"] == marker

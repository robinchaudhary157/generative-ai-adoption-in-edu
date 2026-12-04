from .conftest import api_url


def test_research_responses_seeded_shape(client):
    response = client.get(api_url("/research/responses"))
    assert response.status_code == 200, response.text[:300]
    rows = response.json()
    assert len(rows) >= 184
    assert {row["respondent_role"] for row in rows} >= {"Educator", "Student", "Administrator"}
    assert all("adoption_level" in row and "km_training" in row for row in rows)

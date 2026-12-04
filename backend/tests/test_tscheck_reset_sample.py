from .conftest import api_url


def test_reset_sample_restores_deterministic_count(client):
    response = client.post(api_url("/research/reset-sample"))
    assert response.status_code == 200, response.text[:300]
    result = response.json()
    assert result["count"] == 184
    rows = client.get(api_url("/research/responses"))
    assert rows.status_code == 200
    assert len(rows.json()) == 184

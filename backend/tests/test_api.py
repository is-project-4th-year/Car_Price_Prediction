from fastapi.testclient import TestClient

from backend.main import app


def run_smoke_test() -> None:
    client = TestClient(app)
    payload = {
        "make": "Toyota",
        "model": "Fielder",
        "manufacture_year": 2015,
        "engine_capacity": "1500 CC",
        "local_foreign": "Kenyan Used ",
        "transmission": "Automatic",
    }
    response = client.post("/predict", json={**payload})
    print("Raw response:", response.text)
    response.raise_for_status()
    data = response.json()

    print("Prediction response:", data)
    assert "price" in data
    assert data["price"] > 0


if __name__ == "__main__":
    run_smoke_test()



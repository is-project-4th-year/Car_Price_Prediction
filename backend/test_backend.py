import requests
import json

BASE_URL = "http://localhost:8000"

def test_data():
    try:
        response = requests.get(f"{BASE_URL}/data")
        if response.status_code == 200:
            print("GET /data: SUCCESS")
            data = response.json()
            print(f"Makes count: {len(data.get('makes', []))}")
            print(f"Example Make: {data.get('makes', [])[0] if data.get('makes') else 'None'}")
        else:
            print(f"GET /data: FAILED ({response.status_code})")
            print(response.text)
    except Exception as e:
        print(f"GET /data: ERROR ({e})")

def test_predict():
    payload = {
        "make": "Toyota",
        "model": "Vitz",
        "manufacture_year": 2015,
        "engine_capacity_range": "1000-1500 CC",
        "transmission": "Automatic",
        "local_foreign": "Foreign Used"
    }
    try:
        response = requests.post(f"{BASE_URL}/predict", json=payload)
        if response.status_code == 200:
            print("POST /predict: SUCCESS")
            print(response.json())
        else:
            print(f"POST /predict: FAILED ({response.status_code})")
            print(response.text)
    except Exception as e:
        print(f"POST /predict: ERROR ({e})")

if __name__ == "__main__":
    test_data()
    test_predict()

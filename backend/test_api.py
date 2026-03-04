import requests
import json

BASE_URL = "http://localhost:8000"

def test_endpoints():
    """Test all API endpoints"""
    
    endpoints = [
        "/",
        "/health",
        "/api/hospital/upload-bill",
        "/api/hospital/submit-claim", 
        "/api/hospital/claims/test123",
        "/api/agent/companies",
        "/api/agent/claims/Star Health Insurance",
        "/api/agent/review/test123",
        "/api/patient/claim/test123",
        "/api/patient/search?claim_number=test123"
    ]
    
    print("🔍 Testing API Endpoints...\n")
    
    for endpoint in endpoints:
        url = f"{BASE_URL}{endpoint}"
        try:
            if "post" in endpoint.lower():
                response = requests.post(url, json={})
            else:
                response = requests.get(url)
            
            print(f"📌 {endpoint}: {response.status_code}")
        except Exception as e:
            print(f"❌ {endpoint}: Error - {e}")

if __name__ == "__main__":
    test_endpoints()
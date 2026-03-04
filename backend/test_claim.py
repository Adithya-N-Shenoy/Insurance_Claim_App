import requests
import json

url = "http://localhost:8000/api/hospital/submit-claim"

# Test data
data = {
    "insurance_company": "Star Health Insurance",
    "patient_info": json.dumps({
        "full_name": "Test Patient",
        "date_of_birth": "1990-01-01",
        "gender": "Male",
        "contact_number": "9876543210",
        "policy_number": "POL123456",
        "address": "Test Address"
    }),
    "admission_details": json.dumps({
        "admission_date": "2026-03-01",
        "discharge_date": "2026-03-05",
        "admission_type": "Emergency",
        "length_of_stay": 4
    }),
    "medical_charges": json.dumps({
        "general_ward": 1000,
        "private_room": 5000,
        "doctor_consultation": 1000,
        "laboratory_tests": 2000
    }),
    "hospital_staff": json.dumps({
        "staff_name": "Dr. Test",
        "designation": "Doctor",
        "contact_number": "1234567890",
        "email": "test@hospital.com"
    })
}

# Create dummy files
files = {
    'bill_file': ('bill.pdf', b'dummy content', 'application/pdf'),
    'room_photo': ('photo.jpg', b'dummy image', 'image/jpeg')
}

print("Testing claim submission...")
response = requests.post(url, data=data, files=files)
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")
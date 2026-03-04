db = db.getSiblingDB('aikyam');

// Create collections
db.createCollection('claims');
db.createCollection('documents');

// Create indexes
db.claims.createIndex({ "claim_number": 1 }, { unique: true });
db.claims.createIndex({ "insurance_company": 1 });
db.claims.createIndex({ "status": 1 });
db.claims.createIndex({ "patient_info.policy_number": 1 });
db.claims.createIndex({ "patient_info.full_name": 1 });

db.documents.createIndex({ "claim_number": 1 });
db.documents.createIndex({ "uploaded_at": -1 });

// Insert sample data
db.claims.insertMany([
  {
    claim_number: "CLM-20260301052304-F70F",
    insurance_company: "Star Health Insurance",
    patient_info: {
      full_name: "Dr. Ramesh S",
      date_of_birth: "1980-01-01",
      gender: "Male",
      contact_number: "+919742103996",
      policy_number: "4684444644",
      address: "123 Main St, City"
    },
    admission_details: {
      admission_date: "2026-02-12",
      discharge_date: "2026-02-19",
      admission_type: "Emergency",
      length_of_stay: 7
    },
    medical_charges: {
      private_room: { requested: 15000, approved: 14000, rejected: 1000, reason: "max payable", status: "Partial" },
      doctor_consultation: { requested: 5000, approved: 500, rejected: 4500, reason: "max", status: "Partial" },
      surgeon_fees: { requested: 15555, approved: 15000, rejected: 555, reason: "max", status: "Partial" },
      anesthesia_charges: { requested: 3000, approved: 0, rejected: 0, reason: "not included in policy", status: "Pending" },
      laboratory_tests: { requested: 9000, approved: 0, rejected: 0, reason: "na", status: "Pending" },
      mri_ct_scan: { requested: 9500, approved: 0, rejected: 0, reason: "na", status: "Pending" },
      ecg_eeg: { requested: 5000, approved: 0, rejected: 0, reason: "na", status: "Pending" },
      surgery_charges: { requested: 8000, approved: 0, rejected: 0, reason: "na", status: "Pending" }
    },
    hospital_staff: {
      staff_name: "John Doe",
      designation: "Admin",
      contact_number: "1234567890",
      email: "hospital@example.com"
    },
    status: "Under Review",
    created_at: new Date("2026-03-01T05:23:04Z"),
    updated_at: new Date("2026-03-01T05:23:04Z")
  }
]);

print("Database initialized successfully!");
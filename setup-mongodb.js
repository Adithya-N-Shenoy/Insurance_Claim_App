// ============================================
// AIKYAM - Complete MongoDB Setup Script
// This single file creates everything automatically
// ============================================

// Connect to MongoDB and create/use aikyam database
db = db.getSiblingDB('aikyam');

print("\n🚀 Starting Aikyam Database Setup...\n");

// ============================================
// 1. CREATE COLLECTIONS
// ============================================
print("📁 Creating collections...");

try {
    db.createCollection('claims');
    print("  ✅ claims collection created");
} catch(e) {
    print("  ⚠️ claims collection already exists");
}

try {
    db.createCollection('documents');
    print("  ✅ documents collection created");
} catch(e) {
    print("  ⚠️ documents collection already exists");
}

// ============================================
// 2. CREATE INDEXES for claims collection
// ============================================
print("\n📊 Creating indexes for claims collection...");

// Drop existing indexes to avoid conflicts (optional)
// db.claims.dropIndexes();
// print("  ⚠️ Dropped existing indexes");

// Index 1: claim_number (UNIQUE)
try {
    db.claims.createIndex(
        { "claim_number": 1 },
        { 
            unique: true,
            name: "claim_number_unique"
        }
    );
    print("  ✅ Index created: claim_number (UNIQUE)");
} catch(e) {
    print("  ❌ Error creating claim_number index: " + e.message);
}

// Index 2: insurance_company
try {
    db.claims.createIndex(
        { "insurance_company": 1 },
        { 
            name: "insurance_company_index"
        }
    );
    print("  ✅ Index created: insurance_company");
} catch(e) {
    print("  ❌ Error: " + e.message);
}

// Index 3: status
try {
    db.claims.createIndex(
        { "status": 1 },
        { 
            name: "status_index"
        }
    );
    print("  ✅ Index created: status");
} catch(e) {
    print("  ❌ Error: " + e.message);
}

// Index 4: policy_number (nested field) - SPARSE
try {
    db.claims.createIndex(
        { "patient_info.policy_number": 1 },
        { 
            sparse: true,
            name: "policy_number_sparse"
        }
    );
    print("  ✅ Index created: patient_info.policy_number (SPARSE)");
} catch(e) {
    print("  ❌ Error: " + e.message);
}

// Index 5: patient_name (nested field) - SPARSE
try {
    db.claims.createIndex(
        { "patient_info.full_name": 1 },
        { 
            sparse: true,
            name: "patient_name_sparse"
        }
    );
    print("  ✅ Index created: patient_info.full_name (SPARSE)");
} catch(e) {
    print("  ❌ Error: " + e.message);
}

// Additional useful indexes
try {
    db.claims.createIndex(
        { "created_at": -1 },
        { 
            name: "created_at_desc"
        }
    );
    print("  ✅ Index created: created_at (descending)");
} catch(e) {
    print("  ❌ Error: " + e.message);
}

try {
    db.claims.createIndex(
        { "admission_details.admission_date": -1 },
        { 
            name: "admission_date_desc"
        }
    );
    print("  ✅ Index created: admission_date");
} catch(e) {
    print("  ❌ Error: " + e.message);
}

// ============================================
// 3. CREATE INDEXES for documents collection
// ============================================
print("\n📊 Creating indexes for documents collection...");

try {
    db.documents.createIndex(
        { "claim_number": 1 },
        { 
            name: "doc_claim_number"
        }
    );
    print("  ✅ Index created: documents.claim_number");
} catch(e) {
    print("  ❌ Error: " + e.message);
}

try {
    db.documents.createIndex(
        { "uploaded_at": -1 },
        { 
            name: "doc_uploaded_at_desc"
        }
    );
    print("  ✅ Index created: documents.uploaded_at");
} catch(e) {
    print("  ❌ Error: " + e.message);
}

// ============================================
// 4. INSERT SAMPLE DATA
// ============================================
print("\n📝 Inserting sample data...");

// Check if sample data already exists
const existingClaim = db.claims.findOne({ claim_number: "CLM-20260301052304-F70F" });

if (!existingClaim) {
    // Insert sample claim
    const result = db.claims.insertOne({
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
            private_room: { 
                requested: 15000, 
                approved: 14000, 
                rejected: 1000, 
                reason: "max payable", 
                status: "Partial" 
            },
            doctor_consultation: { 
                requested: 5000, 
                approved: 500, 
                rejected: 4500, 
                reason: "max", 
                status: "Partial" 
            },
            surgeon_fees: { 
                requested: 15555, 
                approved: 15000, 
                rejected: 555, 
                reason: "max", 
                status: "Partial" 
            },
            anesthesia_charges: { 
                requested: 3000, 
                approved: 0, 
                rejected: 0, 
                reason: "not included in policy", 
                status: "Pending" 
            },
            laboratory_tests: { 
                requested: 9000, 
                approved: 0, 
                rejected: 0, 
                reason: "na", 
                status: "Pending" 
            },
            mri_ct_scan: { 
                requested: 9500, 
                approved: 0, 
                rejected: 0, 
                reason: "na", 
                status: "Pending" 
            },
            ecg_eeg: { 
                requested: 5000, 
                approved: 0, 
                rejected: 0, 
                reason: "na", 
                status: "Pending" 
            },
            surgery_charges: { 
                requested: 8000, 
                approved: 0, 
                rejected: 0, 
                reason: "na", 
                status: "Pending" 
            }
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
    });
    
    print("  ✅ Sample claim inserted with ID: " + result.insertedId);
} else {
    print("  ⚠️ Sample claim already exists, skipping insert");
}

// Insert a second sample claim (approved)
const existingClaim2 = db.claims.findOne({ claim_number: "CLM-20260302123456-A1B2" });

if (!existingClaim2) {
    db.claims.insertOne({
        claim_number: "CLM-20260302123456-A1B2",
        insurance_company: "HDFC ERGO",
        patient_info: {
            full_name: "Priya Sharma",
            date_of_birth: "1992-05-15",
            gender: "Female",
            contact_number: "+919876543210",
            policy_number: "HDFC12345678",
            address: "456 Park Avenue, Mumbai"
        },
        admission_details: {
            admission_date: "2026-02-15",
            discharge_date: "2026-02-20",
            admission_type: "Planned",
            length_of_stay: 5
        },
        medical_charges: {
            private_room: { 
                requested: 20000, 
                approved: 18000, 
                rejected: 2000, 
                reason: "max limit", 
                status: "Partial" 
            },
            doctor_consultation: { 
                requested: 3000, 
                approved: 3000, 
                rejected: 0, 
                reason: "", 
                status: "Approved" 
            },
            surgery_charges: { 
                requested: 25000, 
                approved: 25000, 
                rejected: 0, 
                reason: "", 
                status: "Approved" 
            },
            pharmacy_medications: { 
                requested: 5000, 
                approved: 4500, 
                rejected: 500, 
                reason: "non-formulary", 
                status: "Partial" 
            }
        },
        hospital_staff: {
            staff_name: "Jane Smith",
            designation: "Nurse",
            contact_number: "0987654321",
            email: "jane@hospital.com"
        },
        status: "Approved",
        created_at: new Date(),
        updated_at: new Date()
    });
    print("  ✅ Second sample claim inserted (HDFC ERGO - Approved)");
}

// ============================================
// 5. VERIFY SETUP
// ============================================
print("\n🔍 Verifying setup...");

const claimCount = db.claims.countDocuments();
const docCount = db.documents.countDocuments();
const indexCount = db.claims.getIndexes().length;

print("\n📊 DATABASE SUMMARY:");
print("  📁 Database: aikyam");
print("  📁 Collections: claims, documents");
print("  📄 Total claims: " + claimCount);
print("  📄 Total documents: " + docCount);
print("  🔍 Indexes in claims: " + indexCount);

print("\n📋 All indexes in claims collection:");
db.claims.getIndexes().forEach(function(index) {
    print("    - " + index.name + ": " + JSON.stringify(index.key));
});

// ============================================
// 6. SUCCESS MESSAGE
// ============================================
print("\n" + "=".repeat(50));
print("✅✅✅ DATABASE SETUP COMPLETE! ✅✅✅");
print("=".repeat(50));
print("\n🎯 Connection Details:");
print("   MongoDB URL: mongodb://localhost:27017");
print("   Database: aikyam");
print("   Collections: claims, documents");
print("\n🚀 You can now run your Aikyam application!");
print("   Frontend: http://localhost:3000");
print("   Backend: http://localhost:8000");
print("\n📝 Sample Data:");
print("   Claim 1: CLM-20260301052304-F70F (Star Health - Under Review)");
print("   Claim 2: CLM-20260302123456-A1B2 (HDFC ERGO - Approved)");
print("\n" + "=".repeat(50));
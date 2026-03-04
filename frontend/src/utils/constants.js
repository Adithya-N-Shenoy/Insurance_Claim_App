// Insurance Companies
export const INSURANCE_COMPANIES = [
  'ICICI Lombard',
  'HDFC ERGO',
  'Star Health Insurance',
  'Care Health Insurance',
  'Max Bupa Health Insurance',
  'Bajaj Allianz',
  'Niva Bupa',
  'PolicyBazaar',
  'Acko General Insurance',
  'Digit Insurance',
  'Other',
];

// Claim Status
export const CLAIM_STATUS = {
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under Review',
  DOCUMENTS_REQUESTED: 'Documents Requested',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  COMPLETED: 'Completed',
};

// Medical Field Categories
export const MEDICAL_CATEGORIES = {
  'Room & Accommodation': [
    'general_ward',
    'semi_private_room',
    'private_room',
    'icu_charges',
    'nicu_picu_charges',
    'emergency_room',
  ],
  'Medical Services': [
    'doctor_consultation',
    'surgeon_fees',
    'specialist_consultation',
    'nursing_charges',
    'anesthesia_charges',
  ],
  'Diagnostics & Tests': [
    'laboratory_tests',
    'xray_charges',
    'mri_ct_scan',
    'ultrasound',
    'ecg_eeg',
  ],
  'Treatment & Procedures': [
    'surgery_charges',
    'dialysis',
    'chemotherapy_radiotherapy',
    'blood_transfusion',
  ],
  'Medications & Supplies': [
    'pharmacy_medications',
    'medical_supplies',
    'implants_prosthetics',
    'surgical_equipment',
  ],
  'Other Services': [
    'ambulance_charges',
    'physiotherapy',
    'rehabilitation',
    'miscellaneous',
  ],
};

// Field Labels
export const FIELD_LABELS = {
  general_ward: 'General Ward',
  semi_private_room: 'Semi-Private Room',
  private_room: 'Private Room',
  icu_charges: 'ICU Charges',
  nicu_picu_charges: 'NICU/PICU Charges',
  emergency_room: 'Emergency Room',
  doctor_consultation: 'Doctor Consultation',
  surgeon_fees: 'Surgeon Fees',
  specialist_consultation: 'Specialist Consultation',
  nursing_charges: 'Nursing Charges',
  anesthesia_charges: 'Anesthesia Charges',
  laboratory_tests: 'Laboratory Tests',
  xray_charges: 'X-Ray Charges',
  mri_ct_scan: 'MRI/CT Scan',
  ultrasound: 'Ultrasound',
  ecg_eeg: 'ECG/EEG',
  surgery_charges: 'Surgery Charges',
  dialysis: 'Dialysis',
  chemotherapy_radiotherapy: 'Chemotherapy/Radiotherapy',
  blood_transfusion: 'Blood Transfusion',
  pharmacy_medications: 'Pharmacy/Medications',
  medical_supplies: 'Medical Supplies',
  implants_prosthetics: 'Implants/Prosthetics',
  surgical_equipment: 'Surgical Equipment',
  ambulance_charges: 'Ambulance Charges',
  physiotherapy: 'Physiotherapy',
  rehabilitation: 'Rehabilitation',
  miscellaneous: 'Miscellaneous',
};

// API Endpoints
export const API_ENDPOINTS = {
  BASE: 'http://localhost:8000',
  HOSPITAL: {
    UPLOAD_BILL: '/api/hospital/upload-bill',
    SUBMIT_CLAIM: '/api/hospital/submit-claim',
    GET_CLAIM: '/api/hospital/claims',
  },
  AGENT: {
    COMPANIES: '/api/agent/companies',
    CLAIMS: '/api/agent/claims',
    REVIEW: '/api/agent/review',
    REQUEST_DOCUMENT: '/api/agent/request-document',
  },
  PATIENT: {
    GET_CLAIM: '/api/patient/claim',
    UPLOAD_DOCUMENT: '/api/patient/upload-document',
    SEARCH: '/api/patient/search',
  },
};

// File Upload Limits
export const FILE_LIMITS = {
  MAX_SIZE: 50 * 1024 * 1024, // 50MB
  ALLOWED_TYPES: {
    'application/pdf': ['.pdf'],
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
  },
};
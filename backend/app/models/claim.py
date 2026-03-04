from pydantic import BaseModel, Field, validator
from typing import Optional, Dict, Any, Union
from datetime import datetime
import uuid

class MedicalCharge(BaseModel):
    requested: float = 0
    approved: Optional[float] = 0
    rejected: Optional[float] = 0
    reason: Optional[str] = ""
    status: str = "Pending"  # Pending, Partial, Approved, Rejected

class MedicalCharges(BaseModel):
    # Room & Accommodation
    general_ward: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    semi_private_room: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    private_room: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    icu_charges: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    nicu_picu_charges: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    emergency_room: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    
    # Medical Services
    doctor_consultation: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    surgeon_fees: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    specialist_consultation: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    nursing_charges: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    anesthesia_charges: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    
    # Diagnostics & Tests
    laboratory_tests: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    xray_charges: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    mri_ct_scan: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    ultrasound: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    ecg_eeg: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    
    # Treatment & Procedures
    surgery_charges: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    dialysis: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    chemotherapy_radiotherapy: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    blood_transfusion: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    
    # Medications & Supplies
    pharmacy_medications: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    medical_supplies: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    implants_prosthetics: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    surgical_equipment: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    
    # Other Services
    ambulance_charges: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    physiotherapy: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    rehabilitation: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)
    miscellaneous: Union[float, MedicalCharge] = Field(default_factory=MedicalCharge)

    @validator('*', pre=True)
    def convert_to_medical_charge(cls, v):
        """Convert simple numbers to MedicalCharge objects"""
        if isinstance(v, (int, float)):
            return MedicalCharge(requested=float(v))
        return v

    def dict(self, *args, **kwargs):
        """Override dict to ensure proper serialization"""
        d = super().dict(*args, **kwargs)
        # Convert MedicalCharge objects to dicts
        for key, value in d.items():
            if isinstance(value, MedicalCharge):
                d[key] = value.dict()
        return d

class PatientInfo(BaseModel):
    full_name: str
    date_of_birth: str
    gender: str
    contact_number: str
    policy_number: str
    address: str

class AdmissionDetails(BaseModel):
    admission_date: str
    discharge_date: str
    admission_type: str
    length_of_stay: int

class HospitalStaff(BaseModel):
    staff_name: str
    designation: str
    contact_number: str
    email: str

class Claim(BaseModel):
    claim_number: str = Field(default_factory=lambda: f"CLM-{datetime.now().strftime('%Y%m%d%H%M%S')}-{uuid.uuid4().hex[:4].upper()}")
    insurance_company: str
    patient_info: PatientInfo
    admission_details: AdmissionDetails
    medical_charges: MedicalCharges
    hospital_staff: HospitalStaff
    documents: Dict[str, str] = {}  # file_id -> filename
    room_photo_id: Optional[str] = None
    status: str = "Submitted"  # Submitted, Under Review, Documents Requested, Completed
    agent_info: Optional[Dict] = None
    review_notes: Optional[str] = ""
    requested_documents: list = []
    submitted_documents: list = []
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    
    @property
    def total_requested(self):
        """Calculate total requested amount"""
        total = 0
        charges_dict = self.medical_charges.dict()
        for key, value in charges_dict.items():
            if isinstance(value, dict):
                total += value.get('requested', 0)
            elif isinstance(value, (int, float)):
                total += value
        return total
    
    @property
    def total_approved(self):
        """Calculate total approved amount"""
        total = 0
        charges_dict = self.medical_charges.dict()
        for key, value in charges_dict.items():
            if isinstance(value, dict):
                total += value.get('approved', 0)
        return total

    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }
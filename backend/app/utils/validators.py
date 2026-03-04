import re
from datetime import datetime
from typing import Dict, Any, List, Optional
import logging

logger = logging.getLogger(__name__)

class Validator:
    @staticmethod
    def validate_email(email: str) -> bool:
        """Validate email format"""
        pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        return bool(re.match(pattern, email))
    
    @staticmethod
    def validate_phone(phone: str) -> bool:
        """Validate Indian phone number"""
        # Remove any non-digit characters
        phone = re.sub(r'\D', '', phone)
        # Check if it's a valid Indian mobile number (10 digits starting with 6-9)
        return bool(re.match(r'^[6-9]\d{9}$', phone))
    
    @staticmethod
    def validate_policy_number(policy: str) -> bool:
        """Validate insurance policy number format"""
        # Policy numbers are typically alphanumeric, 8-20 characters
        return bool(re.match(r'^[A-Z0-9]{8,20}$', policy.upper()))
    
    @staticmethod
    def validate_date(date_str: str, format: str = "%Y-%m-%d") -> bool:
        """Validate date format"""
        try:
            datetime.strptime(date_str, format)
            return True
        except ValueError:
            return False
    
    @staticmethod
    def validate_amount(amount: float) -> bool:
        """Validate amount is positive and within reasonable range"""
        return amount >= 0 and amount <= 10_000_000  # Max 1 crore
    
    @staticmethod
    def validate_file_size(size: int, max_size: int = 50 * 1024 * 1024) -> bool:
        """Validate file size (default 50MB)"""
        return size <= max_size
    
    @staticmethod
    def validate_file_type(filename: str, allowed_types: List[str]) -> bool:
        """Validate file type by extension"""
        ext = filename.lower().split('.')[-1]
        return ext in allowed_types

class ClaimValidator:
    """Validate claim data"""
    
    @staticmethod
    def validate_patient_info(data: Dict[str, Any]) -> Dict[str, str]:
        """Validate patient information"""
        errors = {}
        
        required_fields = ['full_name', 'date_of_birth', 'gender', 'contact_number', 'policy_number', 'address']
        
        for field in required_fields:
            if not data.get(field):
                errors[field] = f"{field} is required"
        
        if 'contact_number' in data and not Validator.validate_phone(data['contact_number']):
            errors['contact_number'] = "Invalid phone number format"
        
        if 'date_of_birth' in data and not Validator.validate_date(data['date_of_birth']):
            errors['date_of_birth'] = "Invalid date format (YYYY-MM-DD)"
        
        if 'policy_number' in data and not Validator.validate_policy_number(data['policy_number']):
            errors['policy_number'] = "Policy number must be 8-20 alphanumeric characters"
        
        if 'gender' in data and data['gender'] not in ['Male', 'Female', 'Other']:
            errors['gender'] = "Gender must be Male, Female, or Other"
        
        return errors
    
    @staticmethod
    def validate_admission_details(data: Dict[str, Any]) -> Dict[str, str]:
        """Validate admission details"""
        errors = {}
        
        required_fields = ['admission_date', 'discharge_date', 'admission_type', 'length_of_stay']
        
        for field in required_fields:
            if not data.get(field):
                errors[field] = f"{field} is required"
        
        if 'admission_date' in data and 'discharge_date' in data:
            if Validator.validate_date(data['admission_date']) and Validator.validate_date(data['discharge_date']):
                adm_date = datetime.strptime(data['admission_date'], "%Y-%m-%d")
                dis_date = datetime.strptime(data['discharge_date'], "%Y-%m-%d")
                
                if dis_date < adm_date:
                    errors['discharge_date'] = "Discharge date cannot be before admission date"
                
                # Calculate length of stay
                calculated_stay = (dis_date - adm_date).days
                if 'length_of_stay' in data and data['length_of_stay'] != calculated_stay:
                    errors['length_of_stay'] = f"Length of stay should be {calculated_stay} days"
        
        if 'admission_type' in data and data['admission_type'] not in ['Planned', 'Emergency', 'Urgent']:
            errors['admission_type'] = "Admission type must be Planned, Emergency, or Urgent"
        
        if 'length_of_stay' in data:
            try:
                stay = int(data['length_of_stay'])
                if stay < 1 or stay > 365:
                    errors['length_of_stay'] = "Length of stay must be between 1 and 365 days"
            except ValueError:
                errors['length_of_stay'] = "Length of stay must be a number"
        
        return errors
    
    @staticmethod
    def validate_medical_charges(data: Dict[str, Any]) -> Dict[str, str]:
        """Validate medical charges"""
        errors = {}
        
        for field, value in data.items():
            if isinstance(value, (int, float)):
                if not Validator.validate_amount(value):
                    errors[field] = f"{field} amount exceeds maximum limit"
            elif isinstance(value, dict):
                if 'requested' in value and not Validator.validate_amount(value['requested']):
                    errors[field] = f"{field} requested amount exceeds maximum limit"
        
        return errors
    
    @staticmethod
    def validate_hospital_staff(data: Dict[str, Any]) -> Dict[str, str]:
        """Validate hospital staff information"""
        errors = {}
        
        required_fields = ['staff_name', 'designation', 'contact_number', 'email']
        
        for field in required_fields:
            if not data.get(field):
                errors[field] = f"{field} is required"
        
        if 'contact_number' in data and not Validator.validate_phone(data['contact_number']):
            errors['contact_number'] = "Invalid contact number format"
        
        if 'email' in data and not Validator.validate_email(data['email']):
            errors['email'] = "Invalid email format"
        
        return errors

def validate_claim_data(claim_data: Dict[str, Any]) -> Dict[str, Any]:
    """Validate complete claim data"""
    errors = {}
    
    # Validate each section
    if 'patient_info' in claim_data:
        patient_errors = ClaimValidator.validate_patient_info(claim_data['patient_info'])
        if patient_errors:
            errors['patient_info'] = patient_errors
    
    if 'admission_details' in claim_data:
        admission_errors = ClaimValidator.validate_admission_details(claim_data['admission_details'])
        if admission_errors:
            errors['admission_details'] = admission_errors
    
    if 'medical_charges' in claim_data:
        medical_errors = ClaimValidator.validate_medical_charges(claim_data['medical_charges'])
        if medical_errors:
            errors['medical_charges'] = medical_errors
    
    if 'hospital_staff' in claim_data:
        staff_errors = ClaimValidator.validate_hospital_staff(claim_data['hospital_staff'])
        if staff_errors:
            errors['hospital_staff'] = staff_errors
    
    return errors
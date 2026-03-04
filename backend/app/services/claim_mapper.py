import re
import logging
from typing import Dict, Any, List
from ..models.claim import MedicalCharges

logger = logging.getLogger(__name__)

class ClaimMapper:
    """Maps OCR extracted text to claim fields"""
    
    def __init__(self):
        self.field_patterns = {
            # Room & Accommodation
            'general_ward': [
                r'general\s*ward.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'ward\s*charges.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'general\s*room.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'semi_private_room': [
                r'semi[-\s]*private.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'semi\s*private\s*room.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'private_room': [
                r'private\s*room.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'private\s*ward.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'deluxe\s*room.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'icu_charges': [
                r'icu.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'intensive\s*care.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'critical\s*care.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'nicu_picu_charges': [
                r'nicu.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'picu.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'neonatal.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'pediatric\s*icu.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'emergency_room': [
                r'emergency.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'casualty.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'er\s*charges.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            
            # Medical Services
            'doctor_consultation': [
                r'doctor.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'consultation.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'physician.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'consultant.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'surgeon_fees': [
                r'surgeon.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'surgery\s*fee.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'operative.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'specialist_consultation': [
                r'specialist.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'super\s*specialist.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'nursing_charges': [
                r'nursing.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'nurse.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'nursing\s*care.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'anesthesia_charges': [
                r'anesth[ae]sia.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'anaesth[ae]tist.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            
            # Diagnostics & Tests
            'laboratory_tests': [
                r'lab.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'laboratory.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'pathology.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'blood\s*test.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'xray_charges': [
                r'x-ray.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'xray.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'radiology.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'mri_ct_scan': [
                r'mri.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'ct\s*scan.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'magnetic\s*resonance.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'ultrasound': [
                r'ultrasound.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'sonography.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'usg.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'ecg_eeg': [
                r'ecg.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'eeg.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'electrocardiogram.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            
            # Treatment & Procedures
            'surgery_charges': [
                r'surgery.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'operation.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'surgical.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'procedure.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'dialysis': [
                r'dialysis.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'hemodialysis.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'chemotherapy_radiotherapy': [
                r'chemo.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'chemotherapy.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'radiotherapy.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'radiation.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'blood_transfusion': [
                r'blood.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'transfusion.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'blood\s*component.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            
            # Medications & Supplies
            'pharmacy_medications': [
                r'pharmacy.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'medication.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'medicine.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'drug.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'tablet.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'injection.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'medical_supplies': [
                r'supplies.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'consumables.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'disposables.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'implants_prosthetics': [
                r'implant.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'prosthetic.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'stent.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'pacemaker.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'surgical_equipment': [
                r'surgical\s*equipment.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'instruments.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            
            # Other Services
            'ambulance_charges': [
                r'ambulance.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'transport.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'physiotherapy': [
                r'physio.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'physical\s*therapy.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'rehabilitation': [
                r'rehab.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'rehabilitation.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ],
            'miscellaneous': [
                r'misc.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'miscellaneous.*?(\d+(?:,\d{3})*(?:\.\d{2})?)',
                r'other\s*charges.*?(\d+(?:,\d{3})*(?:\.\d{2})?)'
            ]
        }
        
        self.total_patterns = [
            r'total.*?(?:amount|bill|charges)?\s*[:\s]*[₹]?\s*(\d+(?:,\d{3})*(?:\.\d{2})?)',
            r'grand\s*total.*?[₹]?\s*(\d+(?:,\d{3})*(?:\.\d{2})?)',
            r'net\s*amount.*?[₹]?\s*(\d+(?:,\d{3})*(?:\.\d{2})?)',
            r'bill\s*amount.*?[₹]?\s*(\d+(?:,\d{3})*(?:\.\d{2})?)'
        ]
        
        self.patient_info_patterns = {
            'full_name': [
                r'(?:patient|name|pt\.?)\s*[:\-]?\s*([A-Za-z\s.]+?)(?:\d|$)',
                r'(?:mr|mrs|ms|dr)\.?\s*([A-Za-z\s.]+)'
            ],
            'date_of_birth': [
                r'(?:dob|date\s*of\s*birth|birth\s*date)\s*[:\-]?\s*(\d{1,2}[/\-.]\d{1,2}[/\-.]\d{2,4})',
                r'(?:age|aged)\s*[:\-]?\s*(\d{1,3})\s*(?:years|yrs|yr)'
            ],
            'contact_number': [
                r'(?:phone|mobile|contact|cell)\s*(?:no|number)?\s*[:\-]?\s*([+]?\d{1,3}[-.\s]?\d{3,5}[-.\s]?\d{4,6})',
                r'(\+?\d{1,3}[-.\s]?\d{3,5}[-.\s]?\d{4,6})'
            ],
            'policy_number': [
                r'(?:policy|insurance|pol)\s*(?:no|number)?\s*[:\-]?\s*([A-Z0-9]{6,20})',
                r'([A-Z]{2,5}\d{6,15})'
            ]
        }
    
    def map_fields(self, text: str) -> Dict[str, float]:
        """Map OCR text to medical charge fields"""
        mapped = {}
        text_lower = text.lower()
        
        for field, patterns in self.field_patterns.items():
            for pattern in patterns:
                match = re.search(pattern, text_lower, re.IGNORECASE)
                if match:
                    try:
                        # Clean the amount string
                        amount_str = match.group(1).replace(',', '').strip()
                        amount = float(amount_str)
                        mapped[field] = amount
                        logger.info(f"Mapped {field}: ₹{amount}")
                        break
                    except (ValueError, IndexError) as e:
                        logger.error(f"Failed to parse amount for {field}: {e}")
                        continue
        
        return mapped
    
    def extract_total_amount(self, text: str) -> float:
        """Extract total bill amount"""
        text_lower = text.lower()
        
        for pattern in self.total_patterns:
            match = re.search(pattern, text_lower, re.IGNORECASE)
            if match:
                try:
                    amount_str = match.group(1).replace(',', '').strip()
                    return float(amount_str)
                except (ValueError, IndexError):
                    continue
        
        return 0.0
    
    def extract_patient_info(self, text: str) -> Dict[str, str]:
        """Extract patient information from OCR text"""
        info = {}
        text_lower = text.lower()
        
        for field, patterns in self.patient_info_patterns.items():
            for pattern in patterns:
                match = re.search(pattern, text, re.IGNORECASE)
                if match:
                    value = match.group(1).strip()
                    
                    # Clean up the value
                    if field == 'full_name':
                        # Remove common prefixes
                        value = re.sub(r'^(?:patient|name|pt\.?|mr|mrs|ms|dr)\.?\s*', '', value, flags=re.IGNORECASE)
                        value = re.sub(r'[^A-Za-z\s.]', '', value).strip()
                    elif field == 'contact_number':
                        # Keep only digits and +
                        value = re.sub(r'[^\d+]', '', value)
                    
                    info[field] = value
                    break
        
        return info
    
    def validate_and_correct(self, mapped_fields: Dict[str, float], total: float) -> Dict[str, float]:
        """Validate and correct mapped fields based on total"""
        if not mapped_fields or total == 0:
            return mapped_fields
        
        # Calculate sum of mapped fields
        mapped_sum = sum(mapped_fields.values())
        
        # If mapped sum is close to total, assume mapping is correct
        if abs(mapped_sum - total) < 100:  # Within ₹100
            return mapped_fields
        
        # If mapped sum is much less than total, there might be missing fields
        if mapped_sum < total * 0.7:  # Less than 70% mapped
            logger.warning(f"Only mapped {mapped_sum} out of {total}. Missing {total - mapped_sum}")
            # Add to miscellaneous
            if 'miscellaneous' in mapped_fields:
                mapped_fields['miscellaneous'] += (total - mapped_sum)
            else:
                mapped_fields['miscellaneous'] = total - mapped_sum
        
        return mapped_fields

claim_mapper = ClaimMapper()
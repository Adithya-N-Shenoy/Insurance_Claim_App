import pytesseract
from PIL import Image
import pdf2image
import io
import re
import logging
import cv2
import numpy as np
from typing import Dict, Any
import os
from ..config import settings  # 👈 ADD THIS LINE

logger = logging.getLogger(__name__)

class OCRService:
    def __init__(self, tesseract_cmd: str = "/usr/bin/tesseract"):
        pytesseract.pytesseract.tesseract_cmd = tesseract_cmd
    
    def preprocess_image(self, image):
        """Preprocess image for better OCR accuracy"""
        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Apply thresholding
        _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        
        # Denoise
        denoised = cv2.medianBlur(thresh, 1)
        
        return denoised
    
    def extract_text_from_image(self, image_bytes):
        """Extract text from image bytes"""
        try:
            # Convert bytes to image
            nparr = np.frombuffer(image_bytes, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            # Preprocess
            processed_img = self.preprocess_image(img)
            
            # Extract text
            text = pytesseract.image_to_string(processed_img, lang='eng')
            return text
        except Exception as e:
            logger.error(f"OCR failed: {e}")
            return ""
    
    def extract_text_from_pdf(self, pdf_bytes):
        """Extract text from PDF bytes"""
        try:
            # Convert PDF to images
            images = pdf2image.convert_from_bytes(pdf_bytes)
            
            # Extract text from each page
            full_text = ""
            for img in images:
                # Convert PIL to cv2 format
                img_cv = cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)
                processed = self.preprocess_image(img_cv)
                text = pytesseract.image_to_string(processed, lang='eng')
                full_text += text + "\n"
            
            return full_text
        except Exception as e:
            logger.error(f"PDF OCR failed: {e}")
            return ""
    
    def extract_amounts(self, text):
        """Extract amounts from text"""
        # Pattern for Indian currency (₹, Rs., INR)
        patterns = [
            r'[₹]\s*(\d+(?:,\d{3})*(?:\.\d{2})?)',
            r'Rs\.?\s*(\d+(?:,\d{3})*(?:\.\d{2})?)',
            r'INR\s*(\d+(?:,\d{3})*(?:\.\d{2})?)',
            r'(\d+(?:,\d{3})*(?:\.\d{2})?)\s*(?:rupees|Rs\.?)',
            r'(?:total|amount|bill|charges)\s*:?\s*[₹]?\s*(\d+(?:,\d{3})*(?:\.\d{2})?)'
        ]
        
        amounts = []
        for pattern in patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            for match in matches:
                # Clean the amount
                clean_amount = match.replace(',', '')
                try:
                    amounts.append(float(clean_amount))
                except ValueError:
                    continue
        
        return amounts
    
    def map_to_claim_fields(self, text):
        """Map OCR text to claim fields"""
        text_lower = text.lower()
        mapped_fields = {}
        
        # Keywords mapping to fields
        field_keywords = {
            'general_ward': ['general ward', 'general room', 'ward charges'],
            'semi_private_room': ['semi private', 'semi-private'],
            'private_room': ['private room', 'private ward'],
            'icu_charges': ['icu', 'intensive care', 'critical care'],
            'nicu_picu_charges': ['nicu', 'picu', 'neonatal', 'pediatric icu'],
            'emergency_room': ['emergency', 'casualty', 'er charges'],
            
            'doctor_consultation': ['doctor consultation', 'consultation fee', 'doctor fee', 'physician charges'],
            'surgeon_fees': ['surgeon', 'surgery fee', 'operative charges'],
            'specialist_consultation': ['specialist', 'consultant'],
            'nursing_charges': ['nursing', 'nurse', 'nursing care'],
            'anesthesia_charges': ['anesthesia', 'anaesthesia', 'anaesthetist'],
            
            'laboratory_tests': ['lab', 'laboratory', 'blood test', 'pathology', 'investigation'],
            'xray_charges': ['x-ray', 'xray', 'radiology'],
            'mri_ct_scan': ['mri', 'ct scan', 'magnetic resonance'],
            'ultrasound': ['ultrasound', 'sonography', 'usg'],
            'ecg_eeg': ['ecg', 'eeg', 'electrocardiogram', 'electroencephalogram'],
            
            'surgery_charges': ['surgery', 'operation', 'surgical', 'procedure'],
            'dialysis': ['dialysis', 'hemodialysis'],
            'chemotherapy_radiotherapy': ['chemo', 'chemotherapy', 'radiotherapy', 'radiation'],
            'blood_transfusion': ['blood', 'transfusion', 'blood component'],
            
            'pharmacy_medications': ['pharmacy', 'medication', 'medicine', 'drug', 'tablet', 'injection'],
            'medical_supplies': ['supplies', 'disposables', 'consumables'],
            'implants_prosthetics': ['implant', 'prosthetic', 'stent', 'pacemaker', 'prosthesis'],
            'surgical_equipment': ['surgical equipment', 'instruments', 'surgical items'],
            
            'ambulance_charges': ['ambulance', 'transport'],
            'physiotherapy': ['physio', 'physical therapy'],
            'rehabilitation': ['rehab', 'rehabilitation'],
            'miscellaneous': ['misc', 'other', 'miscellaneous']
        }
        
        # Find amounts near keywords
        for field, keywords in field_keywords.items():
            for keyword in keywords:
                pattern = rf'{keyword}.{{0,50}}?[₹]?\s*(\d+(?:,\d{{3}})*(?:\.\d{{2}})?)'
                match = re.search(pattern, text_lower, re.IGNORECASE)
                if match:
                    try:
                        amount = float(match.group(1).replace(',', ''))
                        mapped_fields[field] = amount
                        break
                    except ValueError:
                        continue
        
        return mapped_fields

# This line now works because settings is imported
ocr_service = OCRService(settings.TESSERACT_CMD)
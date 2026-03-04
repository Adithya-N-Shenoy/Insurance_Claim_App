from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks
from typing import Optional, Dict, Any
from ..models.claim import Claim, MedicalCharges, PatientInfo, AdmissionDetails, HospitalStaff
from ..services.ocr_service import ocr_service
from ..services.file_service import file_service
from ..database import get_db
from datetime import datetime
import json
import logging

router = APIRouter(prefix="/api/hospital", tags=["hospital"])  # ✅ This is correct
logger = logging.getLogger(__name__)

@router.post("/upload-bill")
async def upload_bill(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...)
):
    """Upload bill for OCR processing"""
    try:
        # Validate file size
        content = await file.read()
        if len(content) > 50 * 1024 * 1024:  # 50MB
            raise HTTPException(status_code=400, detail="File too large")
        
        # Process OCR based on file type
        text = ""
        if file.content_type == "application/pdf":
            text = ocr_service.extract_text_from_pdf(content)
        elif file.content_type.startswith("image/"):
            text = ocr_service.extract_text_from_image(content)
        else:
            raise HTTPException(status_code=400, detail="Unsupported file type")
        
        # Extract amounts and map fields
        amounts = ocr_service.extract_amounts(text)
        mapped_fields = ocr_service.map_to_claim_fields(text)
        
        return {
            "success": True,
            "extracted_text": text[:500] + "..." if len(text) > 500 else text,
            "mapped_fields": mapped_fields,
            "amounts_found": amounts[:10]
        }
        
    except Exception as e:
        logger.error(f"Bill upload failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/submit-claim")
async def submit_claim(
    background_tasks: BackgroundTasks,
    insurance_company: str = Form(...),
    patient_info: str = Form(...),  # JSON string
    admission_details: str = Form(...),  # JSON string
    medical_charges: str = Form(...),  # JSON string
    hospital_staff: str = Form(...),  # JSON string
    bill_file: UploadFile = File(...),
    room_photo: UploadFile = File(...)
):
    """Submit a new insurance claim"""
    try:
        # Parse JSON data
        patient_data = json.loads(patient_info)
        admission_data = json.loads(admission_details)
        medical_data = json.loads(medical_charges)
        staff_data = json.loads(hospital_staff)
        
        # Log received data for debugging
        logger.info(f"Received medical charges: {medical_data}")
        
        # Create claim object - the model will handle conversion
        claim = Claim(
            insurance_company=insurance_company,
            patient_info=PatientInfo(**patient_data),
            admission_details=AdmissionDetails(**admission_data),
            medical_charges=MedicalCharges(**medical_data),
            hospital_staff=HospitalStaff(**staff_data)
        )
        
        # Save files
        db = get_db()
        
        # Save bill
        bill_id = await file_service.save_file(bill_file, claim.claim_number, "bill")
        claim.documents["bill"] = bill_id
        
        # Save room photo
        photo_id = await file_service.save_file(room_photo, claim.claim_number, "room_photo")
        claim.room_photo_id = photo_id
        
        # Convert to dict for MongoDB
        claim_dict = claim.dict()
        
        # Save to database
        result = await db.claims.insert_one(claim_dict)
        
        # Background task for notification
        background_tasks.add_task(notify_insurance_company, claim.claim_number)
        
        logger.info(f"Claim {claim.claim_number} submitted successfully")
        
        return {
            "success": True,
            "claim_number": claim.claim_number,
            "message": "Claim submitted successfully"
        }
        
    except Exception as e:
        logger.error(f"Claim submission failed: {str(e)}")
        logger.error(f"Error type: {type(e)}")
        import traceback
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/claims/{claim_number}")
async def get_claim(claim_number: str):
    """Get claim details"""
    try:
        db = get_db()
        claim = await db.claims.find_one({"claim_number": claim_number})
        
        if not claim:
            raise HTTPException(status_code=404, detail="Claim not found")
        
        # Convert ObjectId to string
        claim["_id"] = str(claim["_id"])
        
        return claim
        
    except Exception as e:
        logger.error(f"Claim retrieval failed: {e}")
        raise

async def notify_insurance_company(claim_number: str):
    """Background task to notify insurance company"""
    # Implement notification logic
    logger.info(f"Notification sent for claim {claim_number}")
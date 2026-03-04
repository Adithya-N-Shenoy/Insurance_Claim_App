from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from typing import Optional
from ..services.file_service import file_service
from ..database import get_db
from datetime import datetime
import logging
import json
import traceback

router = APIRouter(prefix="/api/patient", tags=["patient"])
logger = logging.getLogger(__name__)

@router.get("/claim/{claim_number}")
async def get_claim_status(claim_number: str):
    """Get claim status for patient"""
    try:
        logger.info(f"Fetching claim status for claim number: {claim_number}")
        db = get_db()
        claim = await db.claims.find_one({"claim_number": claim_number})
        
        if not claim:
            logger.error(f"Claim not found: {claim_number}")
            raise HTTPException(status_code=404, detail="Claim not found")
        
        # Remove sensitive information
        claim.pop("_id", None)
        
        logger.info(f"Claim found: {claim_number}")
        return claim
        
    except Exception as e:
        logger.error(f"Failed to get claim status: {e}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/upload-document/{claim_number}")
async def upload_document(
    claim_number: str,
    file: UploadFile = File(...),
    document_id: str = Form(...)
):
    """Upload requested document"""
    try:
        logger.info(f"=== UPLOAD DOCUMENT START ===")
        logger.info(f"Claim number: {claim_number}")
        logger.info(f"Document ID: {document_id}")
        logger.info(f"File name: {file.filename}")
        logger.info(f"File content type: {file.content_type}")
        
        db = get_db()
        
        # First, find the claim to check structure
        claim = await db.claims.find_one({"claim_number": claim_number})
        if not claim:
            logger.error(f"Claim not found: {claim_number}")
            raise HTTPException(status_code=404, detail="Claim not found")
        
        logger.info(f"Found claim. Requested documents: {json.dumps(claim.get('requested_documents', []), default=str)}")
        
        # Save document with proper metadata - this returns a file_id
        file_id = await file_service.save_file(file, claim_number, "patient_document")
        
        logger.info(f"File saved with ID: {file_id}")
        
        # Get current time
        now = datetime.now()
        
        # Prepare file info
        file_info = {
            "document_id": document_id,
            "file_id": file_id,
            "filename": file.filename,
            "submitted_at": now,
            "submitted_by": "patient"
        }
        
        # Find the index of the document with matching document_id
        doc_index = -1
        requested_docs = claim.get('requested_documents', [])
        for i, doc in enumerate(requested_docs):
            if doc.get('document_id') == document_id:
                doc_index = i
                logger.info(f"Found matching document at index {i}: {doc}")
                break
        
        update_result = None
        
        if doc_index >= 0:
            # Update the specific document in requested_documents array
            update_result = await db.claims.update_one(
                {"claim_number": claim_number},
                {
                    "$set": {
                        f"requested_documents.{doc_index}.status": "Submitted",
                        f"requested_documents.{doc_index}.submitted_at": now,
                        f"requested_documents.{doc_index}.file_id": file_id,
                        f"requested_documents.{doc_index}.filename": file.filename
                    },
                    "$push": {
                        "submitted_documents": file_info
                    },
                    "$set": {"updated_at": now}
                }
            )
            
            logger.info(f"Update by index: matched={update_result.matched_count}, modified={update_result.modified_count}")
        else:
            # Try update by document_id
            update_result = await db.claims.update_one(
                {
                    "claim_number": claim_number,
                    "requested_documents.document_id": document_id
                },
                {
                    "$set": {
                        "requested_documents.$.status": "Submitted",
                        "requested_documents.$.submitted_at": now,
                        "requested_documents.$.file_id": file_id,
                        "requested_documents.$.filename": file.filename
                    },
                    "$push": {
                        "submitted_documents": file_info
                    },
                    "$set": {"updated_at": now}
                }
            )
            
            logger.info(f"Update by document_id: matched={update_result.matched_count}, modified={update_result.modified_count}")
        
        if not update_result or update_result.modified_count == 0:
            # Just add to submitted_documents
            update_result = await db.claims.update_one(
                {"claim_number": claim_number},
                {
                    "$push": {
                        "submitted_documents": file_info
                    },
                    "$set": {"updated_at": now}
                }
            )
            logger.info(f"Fallback update: matched={update_result.matched_count}")
        
        # Verify the update
        updated_claim = await db.claims.find_one({"claim_number": claim_number})
        logger.info(f"Updated claim - requested_documents: {json.dumps(updated_claim.get('requested_documents', []), default=str)}")
        logger.info(f"Updated claim - submitted_documents: {json.dumps(updated_claim.get('submitted_documents', []), default=str)}")
        
        logger.info(f"=== UPLOAD DOCUMENT SUCCESS ===")
        
        return {
            "success": True,
            "message": "Document uploaded successfully",
            "file_id": file_id,
            "filename": file.filename
        }
        
    except Exception as e:
        logger.error(f"=== UPLOAD DOCUMENT ERROR ===")
        logger.error(f"Error: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/test-upload")
async def test_upload(
    file: UploadFile = File(...)
):
    """Test endpoint for file upload"""
    try:
        logger.info(f"Test upload - File: {file.filename}")
        content = await file.read()
        logger.info(f"File size: {len(content)} bytes")
        
        return {
            "success": True,
            "filename": file.filename,
            "size": len(content)
        }
    except Exception as e:
        logger.error(f"Test upload failed: {e}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/search")
async def search_claim(
    claim_number: Optional[str] = None,
    policy_number: Optional[str] = None,
    patient_name: Optional[str] = None
):
    """Search for a claim"""
    try:
        logger.info(f"Searching claim - claim_number: {claim_number}, policy_number: {policy_number}, patient_name: {patient_name}")
        db = get_db()
        query = {}
        
        if claim_number:
            query["claim_number"] = claim_number
        if policy_number:
            query["patient_info.policy_number"] = policy_number
        if patient_name:
            query["patient_info.full_name"] = {"$regex": patient_name, "$options": "i"}
        
        claim = await db.claims.find_one(query)
        
        if not claim:
            logger.info("Claim not found")
            return {"found": False}
        
        # Convert ObjectId to string
        claim["_id"] = str(claim["_id"])
        
        logger.info(f"Claim found: {claim.get('claim_number')}")
        
        return {
            "found": True,
            "claim": claim
        }
        
    except Exception as e:
        logger.error(f"Claim search failed: {e}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))
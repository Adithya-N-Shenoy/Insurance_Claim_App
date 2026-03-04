from fastapi import APIRouter, HTTPException, Body
from typing import Dict, Any, List
from ..models.claim import MedicalCharge
from ..database import get_db
from datetime import datetime
import logging

router = APIRouter(prefix="/api/agent", tags=["agent"])  # ✅ This is correct
logger = logging.getLogger(__name__)

@router.get("/companies")
async def get_insurance_companies():
    """Get all insurance companies with claim counts"""
    try:
        db = get_db()
        
        # Aggregate claim counts by company
        pipeline = [
            {
                "$group": {
                    "_id": "$insurance_company",
                    "total_claims": {"$sum": 1},
                    "pending": {
                        "$sum": {
                            "$cond": [{"$eq": ["$status", "Submitted"]}, 1, 0]
                        }
                    },
                    "approved": {
                        "$sum": {
                            "$cond": [{"$eq": ["$status", "Approved"]}, 1, 0]
                        }
                    },
                    "under_review": {
                        "$sum": {
                            "$cond": [{"$eq": ["$status", "Under Review"]}, 1, 0]
                        }
                    }
                }
            },
            {"$sort": {"_id": 1}}
        ]
        
        results = await db.claims.aggregate(pipeline).to_list(None)
        
        companies = []
        for result in results:
            companies.append({
                "name": result["_id"],
                "total_claims": result["total_claims"],
                "pending": result["pending"],
                "approved": result["approved"],
                "under_review": result["under_review"]
            })
        
        return companies
        
    except Exception as e:
        logger.error(f"Failed to get companies: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/claims/{company_name}")
async def get_company_claims(company_name: str):
    """Get all claims for a specific company"""
    try:
        db = get_db()
        claims = await db.claims.find(
            {"insurance_company": company_name}
        ).sort("created_at", -1).to_list(None)
        
        # Convert ObjectId to string
        for claim in claims:
            claim["_id"] = str(claim["_id"])
        
        return claims
        
    except Exception as e:
        logger.error(f"Failed to get claims: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/review/{claim_number}")
async def review_claim(
    claim_number: str,
    review_data: Dict[str, Any] = Body(...)
):
    """Review and update claim"""
    try:
        db = get_db()
        
        # Update medical charges with approved amounts
        medical_charges = review_data.get("medical_charges", {})
        agent_info = review_data.get("agent_info", {})
        review_notes = review_data.get("review_notes", "")
        
        # Prepare update
        update_data = {
            "agent_info": agent_info,
            "review_notes": review_notes,
            "status": review_data.get("status", "Under Review"),
            "updated_at": datetime.now()
        }
        
        # Update each medical charge field
        for field, values in medical_charges.items():
            if isinstance(values, dict):
                update_data[f"medical_charges.{field}"] = values
        
        # Check if documents are requested
        if "requested_documents" in review_data:
            update_data["requested_documents"] = review_data["requested_documents"]
            update_data["status"] = "Documents Requested"
        
        result = await db.claims.update_one(
            {"claim_number": claim_number},
            {"$set": update_data}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Claim not found")
        
        return {
            "success": True,
            "message": "Claim reviewed successfully"
        }
        
    except Exception as e:
        logger.error(f"Claim review failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/request-document/{claim_number}")
async def request_document(
    claim_number: str,
    document_request: Dict[str, Any] = Body(...)
):
    """Request additional document from patient/hospital"""
    try:
        db = get_db()
        
        document = {
            "document_id": document_request.get("document_id"),
            "description": document_request.get("description"),
            "requested_at": datetime.now(),
            "status": "Pending",
            "requested_by": "agent"
        }
        
        result = await db.claims.update_one(
            {"claim_number": claim_number},
            {
                "$push": {"requested_documents": document},
                "$set": {"status": "Documents Requested", "updated_at": datetime.now()}
            }
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Claim not found")
        
        return {
            "success": True,
            "message": "Document requested successfully"
        }
        
    except Exception as e:
        logger.error(f"Document request failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))
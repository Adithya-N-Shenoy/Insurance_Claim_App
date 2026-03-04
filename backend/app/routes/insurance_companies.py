from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from ..database import get_db
import logging

router = APIRouter(prefix="/api/insurance-companies", tags=["insurance-companies"])
logger = logging.getLogger(__name__)

# Static list of insurance companies
INSURANCE_COMPANIES = [
    {"name": "ICICI Lombard", "code": "ICICI", "active": True},
    {"name": "HDFC ERGO", "code": "HDFC", "active": True},
    {"name": "Star Health Insurance", "code": "STAR", "active": True},
    {"name": "Care Health Insurance", "code": "CARE", "active": True},
    {"name": "Max Bupa Health Insurance", "code": "MAX", "active": True},
    {"name": "Bajaj Allianz", "code": "BAJAJ", "active": True},
    {"name": "Niva Bupa", "code": "NIVA", "active": True},
    {"name": "PolicyBazaar", "code": "POLICY", "active": True},
    {"name": "Acko General Insurance", "code": "ACKO", "active": True},
    {"name": "Digit Insurance", "code": "DIGIT", "active": True},
    {"name": "Other", "code": "OTHER", "active": True}
]

@router.get("/")
async def get_insurance_companies():
    """Get list of all insurance companies"""
    try:
        return {
            "success": True,
            "companies": INSURANCE_COMPANIES
        }
    except Exception as e:
        logger.error(f"Failed to get insurance companies: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{company_code}")
async def get_insurance_company(company_code: str):
    """Get specific insurance company by code"""
    try:
        company = next(
            (c for c in INSURANCE_COMPANIES if c["code"] == company_code.upper()),
            None
        )
        
        if not company:
            raise HTTPException(status_code=404, detail="Insurance company not found")
        
        return {
            "success": True,
            "company": company
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get insurance company: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/stats/all")
async def get_all_companies_stats():
    """Get statistics for all insurance companies"""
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
                    "under_review": {
                        "$sum": {
                            "$cond": [{"$eq": ["$status", "Under Review"]}, 1, 0]
                        }
                    },
                    "approved": {
                        "$sum": {
                            "$cond": [{"$eq": ["$status", "Approved"]}, 1, 0]
                        }
                    },
                    "rejected": {
                        "$sum": {
                            "$cond": [{"$eq": ["$status", "Rejected"]}, 1, 0]
                        }
                    },
                    "documents_requested": {
                        "$sum": {
                            "$cond": [{"$eq": ["$status", "Documents Requested"]}, 1, 0]
                        }
                    }
                }
            },
            {"$sort": {"_id": 1}}
        ]
        
        results = await db.claims.aggregate(pipeline).to_list(None)
        
        # Combine with static company list
        companies_stats = []
        for company in INSURANCE_COMPANIES:
            stats = next(
                (r for r in results if r["_id"] == company["name"]),
                {
                    "_id": company["name"],
                    "total_claims": 0,
                    "pending": 0,
                    "under_review": 0,
                    "approved": 0,
                    "rejected": 0,
                    "documents_requested": 0
                }
            )
            
            companies_stats.append({
                "name": company["name"],
                "code": company["code"],
                "active": company["active"],
                "total_claims": stats["total_claims"],
                "pending": stats["pending"],
                "under_review": stats["under_review"],
                "approved": stats["approved"],
                "rejected": stats["rejected"],
                "documents_requested": stats["documents_requested"]
            })
        
        return {
            "success": True,
            "companies": companies_stats
        }
    except Exception as e:
        logger.error(f"Failed to get companies stats: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{company_name}/claims")
async def get_company_claims(company_name: str):
    """Get all claims for a specific company"""
    try:
        db = get_db()
        
        # Find the company in static list
        company = next(
            (c for c in INSURANCE_COMPANIES if c["name"].lower() == company_name.lower()),
            None
        )
        
        if not company:
            raise HTTPException(status_code=404, detail="Insurance company not found")
        
        # Get claims for this company
        cursor = db.claims.find(
            {"insurance_company": company["name"]}
        ).sort("created_at", -1)
        
        claims = await cursor.to_list(length=100)
        
        # Convert ObjectId to string for JSON serialization
        for claim in claims:
            claim["_id"] = str(claim["_id"])
        
        return {
            "success": True,
            "company": company,
            "claims": claims
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get company claims: {e}")
        raise HTTPException(status_code=500, detail=str(e))
from fastapi import APIRouter, HTTPException
from bson import ObjectId
from ..database import get_db
from ..services.file_service import file_service
import logging
import io
from fastapi.responses import StreamingResponse

router = APIRouter(prefix="/api/documents", tags=["documents"])
logger = logging.getLogger(__name__)

@router.get("/{file_id}")
async def get_document_info(file_id: str):
    """Get document metadata"""
    try:
        file_info = await file_service.get_file_info(file_id)
        
        if not file_info:
            raise HTTPException(status_code=404, detail="Document not found")
        
        return {
            "success": True,
            "document": file_info
        }
        
    except Exception as e:
        logger.error(f"Failed to get document info: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{file_id}/view")
async def view_document(file_id: str):
    """View document in browser"""
    try:
        return await file_service.view_file(file_id)
    except Exception as e:
        logger.error(f"Failed to view document: {e}")
        raise HTTPException(status_code=404, detail="File not found")

@router.get("/{file_id}/download")
async def download_document(file_id: str):
    """Download document"""
    try:
        return await file_service.download_file(file_id)
    except Exception as e:
        logger.error(f"Failed to download document: {e}")
        raise HTTPException(status_code=404, detail="File not found")
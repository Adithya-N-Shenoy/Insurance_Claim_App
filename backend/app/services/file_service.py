import aiofiles
import os
from bson import ObjectId
from gridfs import GridFS
from pymongo import MongoClient
from fastapi import UploadFile, HTTPException
from fastapi.responses import StreamingResponse
from ..database import get_db
from ..config import settings
import logging
import hashlib
from datetime import datetime
import io
import mimetypes

logger = logging.getLogger(__name__)

class FileService:
    def __init__(self):
        # Create a synchronous MongoDB client for GridFS
        self.sync_client = MongoClient(settings.MONGODB_URL)
        self.sync_db = self.sync_client[settings.MONGODB_DB_NAME]
    
    async def save_file(self, file: UploadFile, claim_number: str, file_type: str):
        """Save file to MongoDB GridFS"""
        try:
            # Get async db for metadata checks
            db = get_db()
            
            # Read file content
            content = await file.read()
            
            # Calculate hash for deduplication
            file_hash = hashlib.md5(content).hexdigest()
            
            # Check if file already exists using async db
            existing = await db['fs.files'].find_one({"md5": file_hash})
            if existing:
                logger.info(f"File already exists with ID: {existing['_id']}")
                return str(existing['_id'])
            
            # Use synchronous GridFS with synchronous client
            fs = GridFS(self.sync_db)
            
            # Save file (synchronous operation)
            file_id = fs.put(
                content,
                filename=file.filename,
                content_type=file.content_type,
                metadata={
                    "claim_number": claim_number,
                    "file_type": file_type,
                    "uploaded_at": datetime.now(),
                    "size": len(content)
                }
            )
            
            logger.info(f"File saved with ID: {file_id}, filename: {file.filename}")
            return str(file_id)
            
        except Exception as e:
            logger.error(f"File save failed: {e}")
            import traceback
            logger.error(traceback.format_exc())
            raise
    
    async def get_file_info(self, file_id: str):
        """Get file metadata from GridFS"""
        try:
            db = get_db()
            
            # Find document in GridFS using async db
            file_data = await db['fs.files'].find_one({"_id": ObjectId(file_id)})
            
            if not file_data:
                return None
            
            return {
                "id": str(file_data['_id']),
                "filename": file_data['filename'],
                "content_type": file_data.get('contentType', 'application/octet-stream'),
                "size": file_data['length'],
                "uploaded_at": file_data['uploadDate'],
                "metadata": file_data.get('metadata', {})
            }
            
        except Exception as e:
            logger.error(f"Failed to get file info: {e}")
            return None
    
    async def get_file_content(self, file_id: str):
        """Retrieve file content from GridFS"""
        try:
            # Use synchronous GridFS with synchronous client
            fs = GridFS(self.sync_db)
            
            # Get file from GridFS (synchronous)
            grid_out = fs.get(ObjectId(file_id))
            
            # Read file content
            file_content = grid_out.read()
            
            return {
                "content": file_content,
                "filename": grid_out.filename,
                "content_type": grid_out.content_type or 'application/octet-stream',
                "length": grid_out.length
            }
            
        except Exception as e:
            logger.error(f"File retrieval failed: {e}")
            raise HTTPException(status_code=404, detail="File not found")
    
    async def download_file(self, file_id: str):
        """Download file as response"""
        try:
            file_data = await self.get_file_content(file_id)
            
            # Return as streaming response
            return StreamingResponse(
                io.BytesIO(file_data["content"]),
                media_type=file_data["content_type"],
                headers={
                    "Content-Disposition": f"attachment; filename={file_data['filename']}",
                    "Content-Length": str(file_data["length"])
                }
            )
            
        except Exception as e:
            logger.error(f"File download failed: {e}")
            raise HTTPException(status_code=404, detail="File not found")
    
    async def view_file(self, file_id: str):
        """View file in browser"""
        try:
            file_data = await self.get_file_content(file_id)
            
            # Return as streaming response for inline viewing
            return StreamingResponse(
                io.BytesIO(file_data["content"]),
                media_type=file_data["content_type"],
                headers={
                    "Content-Disposition": f"inline; filename={file_data['filename']}"
                }
            )
            
        except Exception as e:
            logger.error(f"File view failed: {e}")
            raise HTTPException(status_code=404, detail="File not found")

file_service = FileService()
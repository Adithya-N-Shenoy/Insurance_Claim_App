from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class Document(BaseModel):
    file_id: str
    filename: str
    content_type: str
    size: int
    claim_number: str
    document_type: str  # bill, room_photo, requested_doc
    uploaded_by: str  # hospital, patient
    uploaded_at: datetime = datetime.now()
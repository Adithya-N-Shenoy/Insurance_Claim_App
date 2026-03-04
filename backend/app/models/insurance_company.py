from pydantic import BaseModel
from typing import List, Optional

class InsuranceCompany(BaseModel):
    name: str
    code: str
    is_active: bool = True

# Static list of insurance companies
INSURANCE_COMPANIES = [
    {"name": "ICICI Lombard", "code": "ICICI"},
    {"name": "HDFC ERGO", "code": "HDFC"},
    {"name": "Star Health Insurance", "code": "STAR"},
    {"name": "Care Health Insurance", "code": "CARE"},
    {"name": "Max Bupa Health Insurance", "code": "MAX"},
    {"name": "Bajaj Allianz", "code": "BAJAJ"},
    {"name": "Niva Bupa", "code": "NIVA"},
    {"name": "PolicyBazaar", "code": "POLICY"},
    {"name": "Acko General Insurance", "code": "ACKO"},
    {"name": "Digit Insurance", "code": "DIGIT"},
    {"name": "Other", "code": "OTHER"}
]
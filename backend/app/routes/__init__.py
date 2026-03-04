from .hospital import router as hospital_router
from .agent import router as agent_router
from .patient import router as patient_router
from .documents import router as documents_router  # 👈 Add this

__all__ = [
    'hospital_router',
    'agent_router', 
    'patient_router',
    'documents_router'  # 👈 Add this
]
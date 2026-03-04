from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging
import os

from .config import settings
from .database import connect_to_mongo, close_mongo_connection
from .routes import hospital, agent, patient, documents  # 👈 Add documents here
from .utils.error_handlers import add_exception_handlers

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

app = FastAPI(
    title="Aikyam Healthcare Insurance Platform",
    description="Transparent Healthcare Insurance Claiming Platform",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add exception handlers
add_exception_handlers(app)

# Include routers
app.include_router(hospital.router)
app.include_router(agent.router)
app.include_router(patient.router)
app.include_router(documents.router)  # 👈 Add this line

@app.on_event("startup")
async def startup_event():
    await connect_to_mongo()
    
    # Create upload directory if it doesn't exist
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

@app.on_event("shutdown")
async def shutdown_event():
    await close_mongo_connection()

@app.get("/")
async def root():
    return {
        "message": "Welcome to Aikyam Healthcare Insurance Platform",
        "version": "1.0.0",
        "status": "operational"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
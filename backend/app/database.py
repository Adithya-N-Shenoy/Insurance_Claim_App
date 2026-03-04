from motor.motor_asyncio import AsyncIOMotorClient
from .config import settings
import logging

logger = logging.getLogger(__name__)

class MongoDB:
    client: AsyncIOMotorClient = None
    db = None

mongodb = MongoDB()

async def create_indexes_if_not_exist():
    """Create indexes only if they don't already exist"""
    try:
        # Get existing indexes
        existing_indexes = await mongodb.db.claims.index_information()
        logger.info(f"Existing indexes: {list(existing_indexes.keys())}")
        
        # Define indexes we want to create
        indexes_to_create = []
        
        # Check and add claim_number index if not exists
        if "claim_number_1" not in existing_indexes and "claim_number_unique" not in existing_indexes:
            indexes_to_create.append(
                ("claim_number", [("claim_number", 1)], {"unique": True, "name": "claim_number_unique"})
            )
            logger.info("Will create claim_number unique index")
        
        # Check insurance_company index
        if "insurance_company_1" not in existing_indexes:
            indexes_to_create.append(
                ("insurance_company", [("insurance_company", 1)], {"name": "insurance_company_1"})
            )
            logger.info("Will create insurance_company index")
        
        # Check status index
        if "status_1" not in existing_indexes:
            indexes_to_create.append(
                ("status", [("status", 1)], {"name": "status_1"})
            )
            logger.info("Will create status index")
        
        # Check policy_number index (nested)
        if "patient_info.policy_number_1" not in existing_indexes:
            indexes_to_create.append(
                ("policy_number", [("patient_info.policy_number", 1)], {"name": "patient_info.policy_number_1", "sparse": True})
            )
            logger.info("Will create policy_number index")
        
        # Check patient_name index (nested)
        if "patient_info.full_name_1" not in existing_indexes:
            indexes_to_create.append(
                ("patient_name", [("patient_info.full_name", 1)], {"name": "patient_info.full_name_1", "sparse": True})
            )
            logger.info("Will create patient_name index")
        
        # Create indexes that don't exist
        for index_name, keys, kwargs in indexes_to_create:
            try:
                await mongodb.db.claims.create_index(keys, **kwargs)
                logger.info(f"Created index: {index_name}")
            except Exception as e:
                logger.error(f"Failed to create index {index_name}: {e}")
        
        # Create indexes for documents collection
        existing_doc_indexes = await mongodb.db.documents.index_information()
        
        if "claim_number_1" not in existing_doc_indexes:
            await mongodb.db.documents.create_index([("claim_number", 1)], name="claim_number_1")
            logger.info("Created documents.claim_number index")
        
        if "uploaded_at_-1" not in existing_doc_indexes:
            await mongodb.db.documents.create_index([("uploaded_at", -1)], name="uploaded_at_-1")
            logger.info("Created documents.uploaded_at index")
        
    except Exception as e:
        logger.error(f"Error creating indexes: {e}")

async def connect_to_mongo():
    try:
        mongodb.client = AsyncIOMotorClient(settings.MONGODB_URL)
        mongodb.db = mongodb.client[settings.MONGODB_DB_NAME]
        
        # Test connection
        await mongodb.client.admin.command('ping')
        logger.info("Connected to MongoDB")
        
        # Create indexes if they don't exist
        await create_indexes_if_not_exist()
        
    except Exception as e:
        logger.error(f"Failed to connect to MongoDB: {e}")
        raise

async def close_mongo_connection():
    if mongodb.client:
        mongodb.client.close()
        logger.info("Closed MongoDB connection")

def get_db():
    return mongodb.db
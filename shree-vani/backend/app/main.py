"""FastAPI backend application for Digital Accessibility and Evaluation of Public Websites."""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import logging
import time
import os

from .services.database import init_db
from .services.pii_redaction import redact_sensitive_text
from .routers import health, portals, observations, audit, remediate, assistant, reports, settings, resources, tts, transcribe

# Configure logger with redaction
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("accessibility_backend")

# Ensure DB is initialized at import time as well
init_db()

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing database on lifespan start...")
    init_db()
    logger.info("Database and demo seeds ready.")
    yield
    logger.info("Accessibility backend shutting down.")

app = FastAPI(
    title="Digital Accessibility and Evaluation of Public Websites Backend",
    description="Academic Community Project API (1BCP308) – Navkis College of Engineering, Hassan / VTU",
    version="1.0.0-phaseA",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Active PII Logging Middleware: ensures no raw Aadhaar or OTP ever enters logs
@app.middleware("http")
async def pii_redaction_logging_middleware(request: Request, call_next):
    start_time = time.time()
    path = request.url.path
    query = redact_sensitive_text(str(request.query_params))
    logger.info(f"Incoming request: {request.method} {path} (params: {query})")
    
    response = await call_next(request)
    duration = round((time.time() - start_time) * 1000, 2)
    logger.info(f"Completed {request.method} {path} -> status {response.status_code} in {duration}ms")
    return response

# Mount routers under /api
app.include_router(health.router, prefix="/api")
app.include_router(portals.router, prefix="/api")
app.include_router(observations.router, prefix="/api")
app.include_router(audit.router, prefix="/api")
app.include_router(remediate.router, prefix="/api")
app.include_router(assistant.router, prefix="/api")
app.include_router(reports.router, prefix="/api")
app.include_router(settings.router, prefix="/api")
app.include_router(resources.router, prefix="/api")
app.include_router(tts.router, prefix="/api")
app.include_router(transcribe.router, prefix="/api")

# Mount static files for local resources & resolved website copies with full CSS & assets
RESOURCES_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "resourcees"))
RESOLVED_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "resolved_websites"))

if os.path.exists(RESOURCES_DIR):
    app.mount("/resources/raw", StaticFiles(directory=RESOURCES_DIR, html=True), name="resources_raw")

if os.path.exists(RESOLVED_DIR):
    app.mount("/resources/resolved", StaticFiles(directory=RESOLVED_DIR, html=True), name="resources_resolved")

@app.get("/")
def root():
    return {
        "project": "Digital Accessibility and Evaluation of Public Websites",
        "academic_affiliation": "Department of AI & ML, Navkis College of Engineering, Hassan / VTU",
        "documentation": "/docs",
        "status": "online"
    }

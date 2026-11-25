"""Settings and preferences router."""
from fastapi import APIRouter
from typing import Dict, Any
from pydantic import BaseModel

router = APIRouter(prefix="/settings", tags=["settings"])

class UserSettings(BaseModel):
    language: str = "en"
    font_size: str = "medium"  # medium, large, x-large
    high_contrast: bool = False
    simple_mode: bool = False
    reduced_motion: bool = False
    tts_engine: str = "edge-tts"  # edge-tts or browser
    tts_speed: float = 1.0

CURRENT_SETTINGS = UserSettings()

@router.get("", response_model=UserSettings)
def get_user_settings():
    return CURRENT_SETTINGS

@router.post("", response_model=UserSettings)
def update_user_settings(new_settings: UserSettings):
    global CURRENT_SETTINGS
    CURRENT_SETTINGS = new_settings
    return CURRENT_SETTINGS

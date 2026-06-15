from fastapi import APIRouter, UploadFile, File, Form
from app.services.fuse_multispectral_frames import FusionService
from typing import Optional

router = APIRouter()
@router.post("/run")
async def run_api(
    rgb_image: Optional[UploadFile] = File(None),
    thermal_image: Optional[UploadFile] = File(None),
    blend_alpha: float = Form(0.5),
    color_map: str = Form("JET")
):
    rgb_bytes = await rgb_image.read() if rgb_image else None
    thermal_bytes = await thermal_image.read() if thermal_image else None
    
    result = FusionService().execute(
        rgb_bytes=rgb_bytes,
        thermal_bytes=thermal_bytes,
        alpha=blend_alpha,
        colormap_name=color_map
    )
    return result
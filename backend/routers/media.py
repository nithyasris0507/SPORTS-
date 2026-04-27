from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
import os
import shutil

from database import get_db
from models import OfficialMedia
from core.hasher import hash_image, hash_video

router = APIRouter(prefix="/media", tags=["Media Management"])

UPLOAD_DIR = "uploads/official"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload")
async def upload_official_media(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """
    Upload official sports media. The system saves the file,
    computes its perceptual hash, and stores it in the database.
    """
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Determine type
    ext = file.filename.split(".")[-1].lower()
    media_type = "video" if ext in ["mp4", "avi", "mov"] else "image"
    
    # Compute Hash
    phash = None
    if media_type == "image":
        phash = hash_image(file_path)
    else:
        phash = hash_video(file_path)
        
    if not phash:
        os.remove(file_path)
        raise HTTPException(status_code=400, detail="Failed to process and hash media.")
        
    # Save to database
    db_media = OfficialMedia(
        filename=file.filename,
        media_type=media_type,
        phash=phash
    )
    db.add(db_media)
    db.commit()
    db.refresh(db_media)
    
    return {"message": "Media uploaded successfully", "id": db_media.id, "hash": phash}

@router.get("/")
def list_official_media(db: Session = Depends(get_db)):
    return db.query(OfficialMedia).order_by(OfficialMedia.uploaded_at.desc()).all()

from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel
import os
import shutil

from database import get_db
from models import OfficialMedia, DetectedMatch
from core.crawler import fetch_media_from_url
from core.hasher import hash_image
from core.matcher import calculate_similarity, is_match

router = APIRouter(prefix="/scanner", tags=["Scanning & Detection"])

class ScanRequest(BaseModel):
    target_url: str

def run_scan(target_url: str, db: Session):
    print(f"Starting scan on {target_url}...")
    scraped_assets = fetch_media_from_url(target_url)
    print(f"Downloaded {len(scraped_assets)} assets to analyze.")
    
    official_records = db.query(OfficialMedia).all()
    if not official_records:
        print("No official media to compare against.")
        return
        
    for asset in scraped_assets:
        local_path = asset['local_path']
        img_url = asset['url']
        
        # Calculate hash for the scraped image
        scraped_hash = hash_image(local_path)
        if not scraped_hash:
            continue
            
        # Compare against all official media
        for official in official_records:
            sim_score = calculate_similarity(scraped_hash, official.phash)
            
            if is_match(sim_score, threshold=90.0):
                print(f"Match found! {sim_score}% similarity with {official.filename}")
                
                # Check if we already recorded this to avoid spam
                existing = db.query(DetectedMatch).filter(
                    DetectedMatch.original_media_id == official.id,
                    DetectedMatch.found_image_url == img_url
                ).first()
                
                if not existing:
                    match_record = DetectedMatch(
                        original_media_id=official.id,
                        source_url=target_url,
                        found_image_url=img_url,
                        similarity_score=sim_score
                    )
                    db.add(match_record)
                    db.commit()
                    
    # Cleanup temp directory (the parent dir)
    if scraped_assets:
        temp_dir = os.path.dirname(scraped_assets[0]['local_path'])
        shutil.rmtree(temp_dir, ignore_errors=True)

@router.post("/trigger")
async def trigger_scan(req: ScanRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """
    Trigger a background scan of a target URL.
    """
    background_tasks.add_task(run_scan, req.target_url, db)
    return {"message": f"Scan started in background for {req.target_url}"}

@router.get("/matches")
def get_matches(db: Session = Depends(get_db)):
    """
    Get all detected matches along with the original media details.
    """
    matches = db.query(DetectedMatch).order_by(DetectedMatch.detected_at.desc()).all()
    results = []
    for match in matches:
        official = db.query(OfficialMedia).filter(OfficialMedia.id == match.original_media_id).first()
        results.append({
            "id": match.id,
            "original_filename": official.filename if official else "Unknown",
            "source_url": match.source_url,
            "found_image_url": match.found_image_url,
            "similarity_score": match.similarity_score,
            "detected_at": match.detected_at
        })
    return results

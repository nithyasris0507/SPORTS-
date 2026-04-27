from sqlalchemy import Column, Integer, String, Float, DateTime
from database import Base
import datetime

class OfficialMedia(Base):
    __tablename__ = "official_media"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, index=True)
    media_type = Column(String)  # 'image' or 'video'
    phash = Column(String)       # Hex string of the perceptual hash
    uploaded_at = Column(DateTime, default=datetime.datetime.utcnow)

class DetectedMatch(Base):
    __tablename__ = "detected_matches"

    id = Column(Integer, primary_key=True, index=True)
    original_media_id = Column(Integer)
    source_url = Column(String)
    found_image_url = Column(String)
    similarity_score = Column(Float)
    detected_at = Column(DateTime, default=datetime.datetime.utcnow)

import imagehash
from PIL import Image
import cv2
import os

def hash_image(image_path: str) -> str:
    """
    Generate a perceptual hash for an image.
    Uses pHash (perceptual hash) which is robust to minor modifications.
    """
    try:
        img = Image.open(image_path)
        return str(imagehash.phash(img))
    except Exception as e:
        print(f"Error hashing image {image_path}: {e}")
        return None

def hash_video(video_path: str) -> str:
    """
    Extract a middle frame from the video and hash it.
    For a more robust system, we would hash multiple keyframes.
    Here we take the frame at 50% duration for simplicity.
    """
    try:
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            return None
        
        # Get total frames and pick the middle one
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        mid_frame = total_frames // 2
        
        cap.set(cv2.CAP_PROP_POS_FRAMES, mid_frame)
        ret, frame = cap.read()
        cap.release()
        
        if not ret:
            return None
            
        # Convert cv2 image (BGR) to PIL image (RGB)
        frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        img = Image.fromarray(frame_rgb)
        
        return str(imagehash.phash(img))
    except Exception as e:
        print(f"Error hashing video {video_path}: {e}")
        return None

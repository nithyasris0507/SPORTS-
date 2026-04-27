"""
setup_samples.py - Prepares sample data for testing Sports Media Shield.

This script:
1. Copies the official sample images to the correct directories.
2. Creates slightly modified "stolen" versions (cropped, compressed, color-shifted)
   to simulate unauthorized usage on the mock website.

Run this ONCE before testing: python setup_samples.py
"""

from PIL import Image, ImageEnhance, ImageFilter
import os
import shutil

# Paths
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPT_DIR)
OFFICIAL_DIR = os.path.join(SCRIPT_DIR, "official")
MOCK_IMAGES_DIR = os.path.join(SCRIPT_DIR, "mock_site", "images")

os.makedirs(OFFICIAL_DIR, exist_ok=True)
os.makedirs(MOCK_IMAGES_DIR, exist_ok=True)

def create_sample_images():
    """
    Create simple solid-color sample images if real ones aren't provided.
    These act as 'official' sports images.
    """
    # Soccer image - a green-dominant image
    soccer = Image.new("RGB", (640, 480), color=(34, 139, 34))
    soccer_path = os.path.join(OFFICIAL_DIR, "soccer_match.jpg")
    soccer.save(soccer_path, "JPEG", quality=95)
    print(f"Created: {soccer_path}")

    # Basketball image - an orange-dominant image
    bball = Image.new("RGB", (640, 480), color=(255, 140, 0))
    bball_path = os.path.join(OFFICIAL_DIR, "basketball_game.jpg")
    bball.save(bball_path, "JPEG", quality=95)
    print(f"Created: {bball_path}")

    return soccer_path, bball_path


def create_stolen_versions(original_path, stolen_name):
    """
    Create a slightly modified version of the original image.
    Applies: slight crop + brightness change + re-compression.
    The perceptual hash should still match the original.
    """
    img = Image.open(original_path)
    
    # Crop 5% from each edge
    w, h = img.size
    cropped = img.crop((int(w*0.05), int(h*0.05), int(w*0.95), int(h*0.95)))
    
    # Slightly change brightness
    enhancer = ImageEnhance.Brightness(cropped)
    modified = enhancer.enhance(1.1)  # 10% brighter
    
    # Save with lower quality (re-compression)
    stolen_path = os.path.join(MOCK_IMAGES_DIR, stolen_name)
    modified.save(stolen_path, "JPEG", quality=60)
    print(f"Created stolen version: {stolen_path}")


if __name__ == "__main__":
    print("=" * 50)
    print("Setting up sample data for Sports Media Shield")
    print("=" * 50)
    
    soccer_path, bball_path = create_sample_images()
    
    create_stolen_versions(soccer_path, "stolen_soccer.jpg")
    create_stolen_versions(bball_path, "stolen_basketball.jpg")
    
    print("\n✅ Sample data is ready!")
    print(f"   Official images: {OFFICIAL_DIR}")
    print(f"   Mock stolen images: {MOCK_IMAGES_DIR}")
    print("\nNext steps:")
    print("   1. Upload official images via the UI or API")
    print("   2. Start the mock site: python serve_mock.py")
    print("   3. Trigger a scan from the dashboard targeting http://localhost:9000")

import httpx
from bs4 import BeautifulSoup
from urllib.parse import urljoin
import os
import tempfile

def fetch_media_from_url(target_url: str) -> list[dict]:
    """
    Simulates a web crawler that visits a URL, finds all image tags,
    and downloads them to a temporary directory for analysis.
    Returns a list of dictionaries with 'url' and 'local_path'.
    """
    media_assets = []
    
    try:
        # Fetch the HTML content
        with httpx.Client(timeout=10.0) as client:
            response = client.get(target_url)
            response.raise_for_status()
            
            soup = BeautifulSoup(response.text, 'html.parser')
            
            # Find all image tags
            img_tags = soup.find_all('img')
            
            # Create a temporary directory to store downloaded images
            temp_dir = tempfile.mkdtemp(prefix="sms_crawler_")
            
            for idx, img in enumerate(img_tags):
                src = img.get('src')
                if not src:
                    continue
                    
                # Handle relative URLs
                full_url = urljoin(target_url, src)
                
                try:
                    # Download the image
                    img_resp = client.get(full_url)
                    if img_resp.status_code == 200:
                        # Extract extension or default to jpg
                        ext = os.path.splitext(full_url)[1].split('?')[0]
                        if not ext or len(ext) > 5:
                            ext = '.jpg'
                            
                        local_path = os.path.join(temp_dir, f"scraped_{idx}{ext}")
                        
                        with open(local_path, 'wb') as f:
                            f.write(img_resp.content)
                            
                        media_assets.append({
                            'url': full_url,
                            'local_path': local_path
                        })
                except Exception as img_e:
                    print(f"Failed to download image {full_url}: {img_e}")
                    
    except Exception as e:
        print(f"Crawler encountered an error at {target_url}: {e}")
        
    return media_assets

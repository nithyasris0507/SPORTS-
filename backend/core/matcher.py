import imagehash

def calculate_similarity(hash1_hex: str, hash2_hex: str) -> float:
    """
    Calculate similarity between two hex string perceptual hashes.
    Returns a percentage (0.0 to 100.0).
    """
    try:
        # Convert hex strings back to imagehash objects
        h1 = imagehash.hex_to_hash(hash1_hex)
        h2 = imagehash.hex_to_hash(hash2_hex)
        
        # Calculate Hamming distance (number of differing bits)
        # Max distance for a 64-bit hash (default pHash) is 64
        distance = h1 - h2
        
        # Calculate similarity percentage
        similarity = max(0.0, 100.0 - (distance / 64.0 * 100.0))
        return similarity
    except Exception as e:
        print(f"Error calculating similarity: {e}")
        return 0.0

def is_match(similarity_score: float, threshold: float = 90.0) -> bool:
    """
    Determine if a similarity score meets the threshold for a match.
    """
    return similarity_score >= threshold

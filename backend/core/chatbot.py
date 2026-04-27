import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# Configure the Gemini API
# This assumes GEMINI_API_KEY is set in the environment or .env file
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

# We use the recommended model for text generation
MODEL_NAME = "gemini-1.5-flash"

def get_chatbot_response(message: str) -> str:
    """
    Generate a response from the Gemini model based on user input.
    Provides system instructions to contextually ground the chatbot in the application domain.
    """
    if not api_key:
        return "System Warning: GEMINI_API_KEY is not configured on the server. Chatbot is offline."

    system_instruction = (
        "You are the AI assistant for 'Sports Media Shield', a platform designed to detect "
        "unauthorized use of sports media content (images and videos) across the internet. "
        "Your job is to help users understand how the platform works, what perceptual hashing is, "
        "how similarity scores are calculated, and what actions they can take if their content "
        "is found on unauthorized sources (e.g., advising on DMCA takedown templates). "
        "Keep your answers concise, professional, and helpful."
    )

    try:
        # Initializing the model with system instructions
        model = genai.GenerativeModel(
            model_name=MODEL_NAME,
            system_instruction=system_instruction
        )
        
        # Start a quick single-turn chat or just generate content
        # For a simple implementation, we generate content directly.
        response = model.generate_content(message)
        return response.text
        
    except Exception as e:
        print(f"Error in chatbot generation: {e}")
        return "I'm sorry, I'm having trouble connecting to my AI brain right now. Please try again later."

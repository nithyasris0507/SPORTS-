from fastapi import APIRouter
from pydantic import BaseModel
from core.chatbot import get_chatbot_response

router = APIRouter(prefix="/chat", tags=["Chatbot"])

class ChatRequest(BaseModel):
    message: str

@router.post("/")
async def chat_with_bot(req: ChatRequest):
    """
    Send a message to the Gemini-powered AI chatbot.
    """
    response_text = get_chatbot_response(req.message)
    return {"reply": response_text}

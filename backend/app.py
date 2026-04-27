from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from database import engine, Base
from routers import media, scanner, chat
import os

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Sports Media Shield API")

# Configure CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For production, restrict this to the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure upload directory exists
os.makedirs("uploads/official", exist_ok=True)

# Mount the static directory to serve uploaded images (for preview in UI)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Include Routers
app.include_router(media.router)
app.include_router(scanner.router)
app.include_router(chat.router)

@app.get("/")
def root():
    return {"message": "Welcome to Sports Media Shield API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)

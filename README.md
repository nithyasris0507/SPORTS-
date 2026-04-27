# 🛡️ Sports Media Shield

A scalable system to detect unauthorized use of sports media content (images, videos, and short clips) across the internet. Built with **React**, **FastAPI**, **SQLite**, **OpenCV**, **perceptual hashing**, and a **Gemini AI chatbot**.

---

## 📁 Folder Structure

```
sports-media-shield/
├── backend/                    # Python FastAPI Backend
│   ├── core/                   # Core logic modules
│   │   ├── chatbot.py          # Gemini API integration
│   │   ├── crawler.py          # Web scraper (BeautifulSoup)
│   │   ├── hasher.py           # Perceptual hashing (pHash) for images & videos
│   │   └── matcher.py          # Similarity comparison (Hamming distance)
│   ├── routers/                # API route handlers
│   │   ├── chat.py             # /chat endpoint
│   │   ├── media.py            # /media upload & list endpoints
│   │   └── scanner.py          # /scanner trigger & results endpoints
│   ├── app.py                  # Main FastAPI application
│   ├── database.py             # SQLite database setup
│   ├── models.py               # SQLAlchemy ORM models
│   ├── requirements.txt        # Python dependencies
│   └── .env                    # Environment variables (GEMINI_API_KEY)
│
├── frontend/                   # React (Vite) Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Chatbot.jsx     # Floating Gemini AI chatbot widget
│   │   │   └── MatchCard.jsx   # Match result card with similarity meter
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx   # Main dashboard with stats & scanner
│   │   │   └── UploadPage.jsx  # Drag-and-drop media upload
│   │   ├── App.jsx             # App routing & sidebar layout
│   │   ├── main.jsx            # React entry point
│   │   └── index.css           # Complete design system (dark mode)
│   └── package.json
│
├── sample_data/                # Test data & mock site
│   ├── official/               # Sample official sports images
│   ├── mock_site/              # Simulated unauthorized website
│   │   ├── index.html          # HTML page with stolen images
│   │   └── images/             # Modified versions of official images
│   ├── setup_samples.py        # Script to generate sample data
│   └── serve_mock.py           # HTTP server for mock site (port 9000)
│
└── README.md                   # This file
```

---

## 🚀 Step-by-Step Setup Instructions

### Prerequisites
- **Python 3.9+** installed
- **Node.js 18+** installed
- A **Gemini API Key** (get one free at [Google AI Studio](https://aistudio.google.com/app/apikey))

---

### Step 1: Clone & Navigate
```bash
cd sports-media-shield
```

### Step 2: Backend Setup
```bash
cd backend

# Create a virtual environment (recommended)
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# Mac/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### Step 3: Configure Your Gemini API Key
Edit `backend/.env` and replace the placeholder:
```
GEMINI_API_KEY=your_actual_api_key_here
```

### Step 4: Prepare Sample Data
```bash
cd ../sample_data
python setup_samples.py
```
This creates official images and their modified "stolen" versions.

### Step 5: Start the Mock Unauthorized Website
```bash
python serve_mock.py
```
This runs a simple HTTP server at `http://localhost:9000` serving the mock stolen content. **Keep this terminal open.**

### Step 6: Start the Backend API
Open a new terminal:
```bash
cd backend
python app.py
```
The API will be available at `http://localhost:8000`. **Keep this terminal open.**

### Step 7: Start the Frontend
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
The UI will be available at `http://localhost:5173`.

---

## 🧪 Example Test Case

1. **Open the frontend** at `http://localhost:5173`
2. **Navigate to "Upload Media"** in the sidebar
3. **Upload** one of the sample images from `sample_data/official/` (e.g., `soccer_match.jpg`)
4. **Go to the Dashboard**
5. **Enter the scan URL**: `http://localhost:9000` (the mock site)
6. **Click "Scan Now"**
7. **Wait ~5 seconds**, then the dashboard will show a **detected match** with a **high similarity score (>90%)** because the mock site hosts a modified version of your uploaded image.
8. **Open the Chatbot** (blue bubble, bottom-right) and ask: *"What is perceptual hashing?"*

---

## 🧠 How Detection Works

### 1. Fingerprinting (Perceptual Hashing)
When you upload an official image, the system generates a **perceptual hash (pHash)**:
- The image is resized to 32x32 pixels
- A Discrete Cosine Transform (DCT) is applied
- The result is encoded into a **64-bit binary hash**
- This hash is **robust to small changes** like cropping, recompression, and color shifts

### 2. Web Crawling
When you trigger a scan:
- The **crawler** visits the target URL using `httpx` + `BeautifulSoup`
- It finds all `<img>` tags and downloads the images temporarily
- Each downloaded image gets its own pHash computed

### 3. Similarity Matching
- The system compares each scraped image's hash against **all official hashes** in the database
- It uses **Hamming distance** (number of differing bits between two hashes)
- Similarity = `100 - (distance / 64 * 100)`
- If similarity ≥ **90%**, it's flagged as a match

### 4. Video Support
- For video files, OpenCV extracts the **middle frame**
- That frame is hashed using the same pHash algorithm
- This enables detection of reposted video clips

### 5. Gemini AI Chatbot
- The chatbot uses the **Gemini 1.5 Flash** model
- It's configured with system instructions to assist with content protection topics
- It can explain how detection works, suggest DMCA takedown steps, and answer general questions

---

## 📊 API Endpoints

| Method | Endpoint            | Description                          |
|--------|---------------------|--------------------------------------|
| POST   | `/media/upload`     | Upload official media & generate hash |
| GET    | `/media/`           | List all official media              |
| POST   | `/scanner/trigger`  | Start a background scan of a URL     |
| GET    | `/scanner/matches`  | Get all detected matches             |
| POST   | `/chat/`            | Send a message to Gemini chatbot     |

---

## ⚡ Optimized for Low-Resource Environments
- **SQLite** requires no database server installation
- **pHash** is computationally lightweight (no GPU needed)
- **Gemini Flash** model is the fastest and cheapest Gemini option
- Background scanning doesn't block the API
- Minimal frontend dependencies (no heavy UI libraries)

---

## 📄 License
This project is for educational purposes. Built as a college-level project with real-world relevance.

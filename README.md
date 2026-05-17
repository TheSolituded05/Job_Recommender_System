# Hirewise — AI-Powered Job Recommender System

Hirewise is a full-stack, microservices-based job recommendation platform. It features automated real-world job ingestion, NLP-powered resume parsing, and a Reinforcement Learning (RL) feedback loop that personalizes job matching over time.

---

## 🏛️ System Architecture

The application is split into three distinct, decoupled components:

1. **Frontend (`/frontend`)**: A React/Vite application providing a dynamic, brutalist-inspired UI with user authentication, dashboard analytics, resume drag-and-drop, and interactive job recommendation cards.
2. **Backend (`/backend`)**: A Node.js/Express service that handles MySQL database orchestration, JWT authentication, Google OAuth, automated background cron jobs for Adzuna API, and API routing.
3. **Recommender Service (`/recommender-service`)**: A stateless Python/FastAPI microservice handling heavy NLP operations (via `spaCy`) and mathematical scoring logic.

---

## ✨ Key Features

- **Microservice NLP Pipeline**: Node.js forwards uploaded PDF/DOCX resumes and Adzuna job descriptions to the Python microservice for precise `spaCy` skill extraction and taxonomy normalization.
- **Automated Data Ingestion**: A daily Node.js cron job fetches real-time job listings across 9 tech categories from the Adzuna API and syncs them to MySQL.
- **Reinforcement Learning (RL) Feedback Loop**: Uses an Epsilon-Greedy-inspired algorithm. When users rate job matches (1-5 stars), the system positively or negatively weights those specific skills in the database, automatically improving future recommendation scoring.
- **Full-Stack Authentication**: JWT-based persistence combined with Passport.js for Google OAuth 2.0.

---

## 🚀 Setup Instructions

### 1. Database Setup
Ensure MySQL is running, then create the database:
```sql
CREATE DATABASE job_recommender;
```

### 2. Configure Environment Variables
In the `backend/` directory, create a `.env` file:
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=job_recommender

# Auth
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:5173

# Optional: Google OAuth
GOOGLE_CLIENT_ID=your_google_id
GOOGLE_CLIENT_SECRET=your_google_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# Optional: Adzuna API (for background cron ingestion)
ADZUNA_APP_ID=your_app_id
ADZUNA_APP_KEY=your_app_key

# Microservice Route
PYTHON_SERVICE_URL=http://localhost:8000
```

### 3. Run the Node.js Backend
```bash
cd backend
npm install
node scripts/seedJobs.js # Optional: Initial schema seeding
npm run dev
```

### 4. Run the Python Recommender Service
```bash
cd recommender-service
python -m venv venv

# Activate venv (Windows)
.\venv\Scripts\Activate.ps1
# Activate venv (Mac/Linux)
source venv/bin/activate

pip install -r requirements.txt
python -m spacy download en_core_web_sm

# Start FastAPI server
python app.py
```

### 5. Run the React Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 📡 Core API Flow

1. **`POST /upload`**: Client sends PDF -> Node.js passes to Python (`/parse-resume`) -> Python extracts skills via `spaCy` -> Node.js inserts to MySQL.
2. **`GET /recommend/:userId`**: Node.js fetches jobs and RL weights from MySQL -> Posts to Python (`/score-jobs`) -> Python calculates overlap, calculates RL percentages, and identifies skill gaps -> Returns ranked list to Frontend.
3. **`POST /admin/sync-adzuna`**: Manually forces the cron job to fetch latest jobs from Adzuna API and ingest them into the ML pipeline.

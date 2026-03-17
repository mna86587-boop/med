# AI-Assisted X-Ray Authenticity and Misuse Detection System

**Important Notice:** *This system is a Risk Awareness and Verfication Platform only. It does NOT provide medical diagnosis. It algorithmically detects duplicate or highly similar X-ray images mathematically across identity contexts to alert human operators of potential misuse or system duplication.*

## Project Architecture

This is a full-stack monorepo containing three distinct layers:
1. **Frontend (`/frontend`)**: React + Vite application styled with Tailwind.
2. **Backend (`/backend`)**: Firebase Cloud Functions orchestrating upload events and saving state.
3. **AI Service (`/ai-service`)**: Python FastAPI application using PyTorch/ResNet50 to compute feature embeddings via deep neural networks and comparing similarities.

## Technologies Used
* **Frontend**: React, Vite, Tailwind CSS, React Router, Lucide Icons
* **Database & Auth & Storage**: Firebase
* **AI Engine**: Python, FastAPI, PyTorch, TorchVision (ResNet50), OpenCV, NumPy
* **Deployment target**: Netlify (Frontend)

---

## 🚀 Setup Instructions

### 1. Firebase Preparation
1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/).
2. Enable Authentication (Email/Password).
3. Enable Firestore Database.
4. Enable Firebase Storage.
5. Upgrade to the **Blaze (Pay as you go)** plan to enable Cloud Functions containing external API calls.
6. Retrieve your Firebase Config object.

### 2. Frontend Setup
1. `cd frontend`
2. Run `npm install` (requires Node.js)
3. Create a `.env.local` file in `/frontend` with your credentials:
```env
VITE_FIREBASE_API_KEY="..."
VITE_FIREBASE_AUTH_DOMAIN="..."
VITE_FIREBASE_PROJECT_ID="..."
VITE_FIREBASE_STORAGE_BUCKET="..."
VITE_FIREBASE_MESSAGING_SENDER_ID="..."
VITE_FIREBASE_APP_ID="..."
```
4. Run `npm run dev` to start the frontend locally.

### 3. AI Service Setup
1. `cd ai-service`
2. Create virtual env: `python -m venv venv`
3. Activate env: `source venv/bin/activate` or `.\venv\Scripts\activate` on Windows
4. Install dependencies: `pip install -r requirements.txt`
5. Start server: `uvicorn main:app --reload --host 0.0.0.0 --port 8000`

### 4. Backend Cloud Functions Setup
1. `cd backend`
2. Install firebase tools globally: `npm install -g firebase-tools`
3. Login: `firebase login`
4. Initialize the project mapping to your created account `firebase use --add [YOUR_PROJECT_ID]`
5. Set your AI Service URL (needed if running securely in cloud): `firebase functions:config:set ai_service.url="https://YOUR-AI-URL"`
6. Deploy functions and rules: `firebase deploy`

---

## ☁️ Netlify Deployment Guide

The frontend is configured perfectly for Netlify.
1. Commit this structure to GitHub/GitLab.
2. In Netlify, create a "New Site from Git".
3. **Base directory:** `frontend`
4. **Build command:** `npm run build`
5. **Publish directory:** `frontend/dist`
6. Add all the `VITE_FIREBASE_*` environment variables directly into the Netlify UI under **Site settings > Environment variables**.
7. Click **Deploy**.

*Note: You must also deploy your AI service somewhere accessible (e.g. Google Cloud Run, Heroku, or AWS EC2) for the Firebase Cloud function to orchestrate properly in production.*

---

## 🧪 Testing Dataset & Validation

### Example Datasets
To test the AI Similarity feature, you can use public X-ray datasets such as:
- **Kaggle Chest X-Ray Images (Pneumonia)**: The dataset contains thousands of authentic X-rays. 
  - [Download Here](https://www.kaggle.com/paultimothymooney/chest-xray-pneumonia)
- **NIH Chest X-ray Dataset**:
  - [Data Viewer](https://cloud.google.com/healthcare-api/docs/resources/public-datasets/nih-chest)

### Testing Script Simulation
If you wish to test the API directly without the UI:
```bash
curl -X POST "http://localhost:8000/extract-embedding" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@/path/to/test/xray.jpeg"
```
It will return a 2048-dimensional embedding array representing the visual features.

---

## Limitations & Future Improvements
* **Local Processing:** Currently, embeddings run immediately. Large files or massive historic DBs may warrant batched pub/sub workers.
* **Adversarial Robustness:** Consider adding rotations, crops, or slight noise during inference tests to prevent malicious circumvention.
* **Real-time Alerting:** Add email or SMS alerts for Admins whenever a `HIGH` risk similarity is flagged.

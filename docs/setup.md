# Setup & Deployment Guide

## 1. MongoDB Atlas
1. Create a cluster and database named `dellivery_ndr`.
2. Copy the connection string into `MONGO_URI`.

## 2. Backend Deployment (Render)
- **Root Directory**: `server`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Environment Variables**:
  - `PORT=5000`
  - `MONGO_URI=<your-atlas-uri>`
  - `OPENAI_API_KEY=<your-openai-key>`
  - `OPENAI_MODEL=gpt-4.1-mini`
  - `TMS_BASE_URL=https://d2fx6o52qv8n2b.cloudfront.net`
  - `TMS_API_KEY=<your-sandbox-key>`
  - `CLIENT_URL=https://<your-vercel-domain>.vercel.app,http://localhost:5173`
  - `ENABLE_EVAL_ENDPOINTS=true`
  - `REMINDER_AFTER_MINUTES=30`
  - `ESCALATE_AFTER_MINUTES=30`

## 3. Frontend Deployment (Vercel)
- **Root Directory**: `client`
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variable**:
  - `VITE_API_BASE_URL=https://dellivery-ndr-rescue-m6fk.onrender.com/api`

# TrendIQ AI — YouTube Trend Analyzer

A production-ready full-stack AI SaaS application that analyzes YouTube trends, understands video performance, and generates content strategies using multi-agent AI workflows.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone & Setup Backend

```bash
cd backend
npm install
cp .env.example .env   # Edit with your keys (optional — works with mock data)
npm run dev            # Starts on http://localhost:5000
```

### 2. Setup Frontend

```bash
cd frontend
npm install
npm run dev            # Starts on http://localhost:5173
```

### 3. Open the App

Visit **http://localhost:5173** → Register an account → Explore all features!

---

## 📦 Features

| Feature | Description |
|---------|-------------|
| 🎯 Landing Page | Hero, features, AI pipeline explainer, CTA |
| 🔐 Auth | JWT register/login/profile |
| 📊 Dashboard | KPIs + 4 Recharts + trending videos |
| 🎬 Video Analyzer | Paste URL → full AI report |
| 🤖 AI Trend Agent | Animated 4-step agent pipeline |
| 🔍 Trend Explorer | Topics / Keywords / Creators browser |
| ✍️ Content Generator | AI video ideas, titles, hashtags |
| 📈 Analytics | Line, Bar, Pie, Radar charts |
| 🛠️ Admin Panel | User table, API usage, activity feed |

---

## 🔑 Optional API Keys

Add to `backend/.env` to enable live data:

```env
YOUTUBE_API_KEY=your_youtube_data_api_v3_key
OPENAI_API_KEY=your_openai_api_key
```

Without keys, the app uses **rich mock data** that covers all features.

---

## 🏗️ Tech Stack

**Frontend**: React 18, Vite 5, Tailwind CSS 3, React Router, Recharts, Lucide Icons  
**Backend**: Node.js, Express, MongoDB/Mongoose, JWT, bcryptjs  
**AI Layer**: 4-agent pipeline (Data Collection → Trend Analysis → Content Strategy → Report)  
**Design**: Glassmorphism, dark mode, gradient accents, micro-animations

---

## 📁 Project Structure

```
Youtube Trend Analyzer/
├── backend/
│   ├── agents/          # 4 AI agents
│   ├── controllers/     # Route handlers
│   ├── data/            # Mock YouTube data
│   ├── middleware/       # JWT auth
│   ├── models/          # MongoDB schemas
│   ├── routes/          # Express routes
│   ├── services/        # YouTube & LLM wrappers
│   └── server.js
└── frontend/
    └── src/
        ├── components/  # Reusable UI
        ├── context/     # Auth context
        ├── pages/       # All 9 pages
        └── services/    # API layer
```

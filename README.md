# 🧠 AI-Powered Multi-Agent Virality Simulator

> Predict social media virality **before** you publish — powered by Groq AI, NetworkX, FastAPI, and React.

![Virality Simulator](https://img.shields.io/badge/Powered%20By-Groq%20AI-orange?style=flat-square) ![Stack](https://img.shields.io/badge/Stack-FastAPI%20%7C%20React%20%7C%20NetworkX-blue?style=flat-square)

---

## 🚀 What It Does

The Virality Simulator models how a piece of content would propagate across a 500-node synthetic social network **before you post it**. It uses:

- **Groq AI (Llama3-70b / 8b)** to generate realistic adversarial agent comments and A/B hook mutations
- **NetworkX Stochastic Block Model** to create 5 realistic echo-chamber clusters
- **WebSocket live ticks** to stream real-time node state changes to the frontend
- **Triangular Matrix Visualization** where each node glows based on its reaction state
- **Persistent Vault** to save and compare past simulation runs via SQLite

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4 |
| Backend | FastAPI, Uvicorn, WebSockets |
| AI Engine | Groq SDK (llama3-70b-8192 + llama3-8b-8192) |
| Graph Engine | NetworkX (Stochastic Block Model) |
| Database | SQLite (via SQLAlchemy async) |

---

## ⚙️ Setup & Run

### 1. Clone the Repository
```bash
git clone https://github.com/PavaniPatluri/Virality-Simulator.git
cd Virality-Simulator
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# Mac/Linux
source venv/bin/activate

pip install -r requirements.txt
```

Create a `.env` file inside `backend/`:
```env
GROQ_API_KEY=your_groq_api_key_here
DATABASE_URL=sqlite+aiosqlite:///./virality_simulator.db
```

Start the backend:
```bash
cd ..
python -m uvicorn backend.main:app --reload
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Open the App
- **Frontend:** http://localhost:5173
- **API Docs:** http://localhost:8000/docs

---

## 🎮 How to Use

1. Enter your **content idea or script** in the Media Vault (left panel)
2. Select a **Distribution Profile** (TikTok FYP, LinkedIn, etc.)
3. Click **Simulate** — watch the triangular matrix light up in real-time
4. Hover any node to inspect its **Agent ID, Persona, State, and Resistance score**
5. Click **A/B Hooks** to generate 3 AI-powered alternative hooks for your content
6. Click **Halt & Save** to persist the simulation result in your Persistent Vault

---

## 📡 Node States

| Color | State | Meaning |
|---|---|---|
| 🔵 Blue | Watched | Agent viewed the content |
| 🟢 Green | Liked | Agent liked the content |
| 🟣 Purple | Commented | Agent commented (AI-generated) |
| 🟠 Orange | Shared | Agent shared to neighbors |
| ⚫ Grey | Inactive | Agent not yet reached |

---

## 📁 Project Structure

```
virality-simulator/
├── backend/
│   ├── main.py              # FastAPI app + WebSocket engine
│   ├── agent_orchestrator.py # NetworkX graph + Groq AI agents
│   ├── database.py          # SQLAlchemy async DB setup
│   ├── models.py            # MediaVaultItem ORM model
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NetworkGraph.tsx   # Triangular matrix visualization
│   │   │   ├── MediaVault.tsx     # Content input + Persistent Vault
│   │   │   ├── TelemetryPanel.tsx # Live stats
│   │   │   ├── ThreadLog.tsx      # Adversarial debate feed
│   │   │   └── TopBar.tsx
│   │   ├── hooks/
│   │   │   └── useSimulation.ts   # Native WebSocket state management
│   │   └── context/
│   │       └── SimulationContext.tsx
│   └── package.json
└── README.md
```

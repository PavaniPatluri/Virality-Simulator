from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import asyncio
import os
import json
from contextlib import asynccontextmanager
from .agent_orchestrator import SimulationEngine, generate_ab_hooks
from .database import engine, Base, get_db
from .models import MediaVaultItem
from sqlalchemy.future import select
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield

app = FastAPI(title="Virality Simulator API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

sim_engine = SimulationEngine(num_nodes=500)

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()

class HookRequest(BaseModel):
    transcript: str

class VaultSaveRequest(BaseModel):
    transcript: str
    predicted_views: int
    engagement_rate: float
    virality_score: float

@app.get("/api/vault")
async def get_vault_items(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(MediaVaultItem).order_by(MediaVaultItem.created_at.desc()))
    items = result.scalars().all()
    return items

@app.post("/api/vault")
async def save_vault_item(request: VaultSaveRequest, db: AsyncSession = Depends(get_db)):
    item = MediaVaultItem(
        title=request.transcript[:30] + "...",
        transcript=request.transcript,
        predicted_views=request.predicted_views,
        engagement_rate=request.engagement_rate,
        virality_score=request.virality_score
    )
    db.add(item)
    await db.commit()
    return {"status": "saved", "id": item.id}

@app.post("/api/generate-hooks")
async def api_generate_hooks(request: HookRequest):
    hooks = await generate_ab_hooks(request.transcript)
    return {"hooks": hooks}

@app.get("/api/graph")
async def get_graph():
    return sim_engine.get_graph_data()

@app.websocket("/ws/simulate")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            payload = json.loads(data)
            action = payload.get("action")
            
            if action == "start":
                transcript = payload.get("transcript", "Default video transcript")
                mode = payload.get("mode", "TikTok FYP Matrix")
                seed_node = sim_engine.start_simulation(transcript, mode)
                await manager.broadcast(json.dumps({"type": "sim_started", "seed_node": seed_node}))
                
                # Run the simulation ticks in the background
                asyncio.create_task(run_simulation_loop())
                
            elif action == "stop":
                sim_engine.active = False
                await manager.broadcast(json.dumps({"type": "sim_stopped"}))
                
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        
async def run_simulation_loop():
    while sim_engine.active:
        updates = await sim_engine.tick()
        if updates and (updates["updates"] or updates["stats"]):
            await manager.broadcast(json.dumps({
                "type": "tick",
                "data": updates
            }))
        await asyncio.sleep(sim_engine.tick_rate)


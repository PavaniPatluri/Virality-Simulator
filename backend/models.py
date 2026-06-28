from sqlalchemy import Column, Integer, String, Text, DateTime, Float, JSON
from datetime import datetime
from .database import Base

class MediaVaultItem(Base):
    __tablename__ = "media_vault"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    transcript = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Storing predicted stats from the simulation
    predicted_views = Column(Integer, default=0)
    engagement_rate = Column(Float, default=0.0)
    virality_score = Column(Float, default=0.0)
    
    # Store variations and their performance
    ab_variations = Column(JSON, default=list)

class TelemetryLog(Base):
    __tablename__ = "telemetry_logs"

    id = Column(Integer, primary_key=True, index=True)
    vault_id = Column(Integer, index=True)
    event_type = Column(String) # e.g., "SIMULATION_START", "AGENT_COMMENT"
    event_data = Column(JSON)
    timestamp = Column(DateTime, default=datetime.utcnow)

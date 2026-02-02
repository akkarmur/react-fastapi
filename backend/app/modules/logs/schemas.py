from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field
from .models import LogSeverity

class LogBase(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000, description="Log message content")
    severity: LogSeverity
    source: str = Field(..., min_length=1, max_length=100, description="Originating service or source")
    timestamp: Optional[datetime] = None

class LogCreate(LogBase):
    pass

class LogUpdate(BaseModel):
    message: Optional[str] = Field(None, min_length=1, max_length=1000)
    severity: Optional[LogSeverity] = None
    source: Optional[str] = Field(None, min_length=1, max_length=100)
    timestamp: Optional[datetime] = None

class LogRead(LogBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class LogStats(BaseModel):
    timestamp: datetime
    count: int
    severity: Optional[LogSeverity] = None

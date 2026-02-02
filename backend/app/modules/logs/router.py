from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from .models import LogSeverity
from . import schemas
from .repository import LogRepository
from .service import LogService

router = APIRouter()

def get_log_service(db: AsyncSession = Depends(get_db)) -> LogService:
    repository = LogRepository(db)
    return LogService(repository)

@router.post("/", response_model=schemas.LogRead, status_code=201)
async def create_log(
    log_in: schemas.LogCreate,
    service: LogService = Depends(get_log_service)
):
    return await service.create_log(log_in)

@router.get("/", response_model=List[schemas.LogRead])
async def list_logs(
    skip: int = 0,
    limit: int = 100,
    severity: Optional[LogSeverity] = None,
    source: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    search: Optional[str] = None,
    sort_by: str = Query("timestamp", description="Field to sort by"),
    sort_order: str = Query("desc", description="desc or asc"),
    service: LogService = Depends(get_log_service)
):
    return await service.get_logs(
        skip=skip,
        limit=limit,
        severity=severity,
        source=source,
        start_date=start_date,
        end_date=end_date,
        search=search,
        sort_by=sort_by,
        sort_order=sort_order
    )

@router.get("/stats")
async def get_log_stats(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    source: Optional[str] = None,
    interval: str = Query('day', description="Aggregation interval: minute, hour, day"),
    service: LogService = Depends(get_log_service)
):
    return await service.get_stats(
        start_date=start_date,
        end_date=end_date,
        source=source,
        interval=interval
    )

@router.get("/stats/sources")
async def get_source_stats(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    service: LogService = Depends(get_log_service)
):
    return await service.get_source_stats(start_date, end_date)

@router.get("/{log_id}", response_model=schemas.LogRead)
async def get_log(
    log_id: int,
    service: LogService = Depends(get_log_service)
):
    return await service.get_log(log_id)

@router.put("/{log_id}", response_model=schemas.LogRead)
async def update_log(
    log_id: int,
    log_in: schemas.LogUpdate,
    service: LogService = Depends(get_log_service)
):
    return await service.update_log(log_id, log_in)

@router.delete("/{log_id}")
async def delete_log(
    log_id: int,
    service: LogService = Depends(get_log_service)
):
    await service.delete_log(log_id)
    return {"ok": True}

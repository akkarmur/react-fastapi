from typing import List, Optional, Sequence
from datetime import datetime
from fastapi import HTTPException
from .repository import LogRepository
from .models import Log, LogSeverity
from . import schemas

class LogService:
    def __init__(self, log_repository: LogRepository):
        self.repository = log_repository

    async def create_log(self, log_in: schemas.LogCreate) -> Log:
        log = await self.repository.create(log_in.model_dump())
        await self.repository.db.commit()
        await self.repository.db.refresh(log)
        return log

    async def get_log(self, log_id: int) -> Log:
        log = await self.repository.get_by_id(log_id)
        if not log:
            raise HTTPException(status_code=404, detail="Log not found")
        return log

    async def get_logs(
        self,
        skip: int = 0,
        limit: int = 100,
        severity: Optional[LogSeverity] = None,
        source: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        search: Optional[str] = None,
        sort_by: str = "timestamp",
        sort_order: str = "desc"
    ) -> Sequence[Log]:
        return await self.repository.get_all(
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

    async def update_log(self, log_id: int, log_in: schemas.LogUpdate) -> Log:
        log = await self.get_log(log_id)
        update_data = log_in.model_dump(exclude_unset=True)
        updated_log = await self.repository.update(log, update_data)
        await self.repository.db.commit()
        await self.repository.db.refresh(updated_log)
        return updated_log

    async def delete_log(self, log_id: int) -> None:
        log = await self.get_log(log_id)
        await self.repository.delete(log)
        await self.repository.db.commit()

    async def get_stats(
        self,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        source: Optional[str] = None,
        interval: str = 'day'
    ) -> List[dict]:
        return await self.repository.get_stats(
            start_date=start_date,
            end_date=end_date,
            source=source,
            interval=interval
        )

    async def get_source_stats(
        self,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        limit: int = 5
    ) -> List[dict]:
        return await self.repository.get_source_stats(start_date, end_date, limit)

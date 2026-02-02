from datetime import datetime, timezone
from typing import List, Optional, Sequence
from sqlalchemy import select, func, desc
from sqlalchemy.ext.asyncio import AsyncSession
from .models import Log, LogSeverity

class LogRepository:
    """
    Repository for performing database operations on Log entities.
    """
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, log_data: dict) -> Log:
        """
        Create a new log entry.
        """
        if "timestamp" not in log_data or not log_data["timestamp"]:
            log_data["timestamp"] = datetime.now(timezone.utc).replace(tzinfo=None)
        elif log_data["timestamp"].tzinfo is not None:
            # Convert to UTC and then make naive for DB compatibility
            log_data["timestamp"] = log_data["timestamp"].astimezone(timezone.utc).replace(tzinfo=None)
            
        db_log = Log(**log_data)
        self.db.add(db_log)
        # Transaction is managed by the Service layer
        return db_log

    async def get_by_id(self, log_id: int) -> Optional[Log]:
        """
        Retrieve a log by its ID.
        """
        result = await self.db.execute(select(Log).where(Log.id == log_id))
        return result.scalars().first()

    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        severity: Optional[LogSeverity] = None,
        source: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        search: Optional[str] = None,
        sort_by: str = "timestamp",
        sort_order: str = "desc",
    ) -> Sequence[Log]:
        """
        Retrieve a list of logs with filtering and sorting.
        """
        query = select(Log)

        if severity:
            query = query.where(Log.severity == severity)
        if source:
            query = query.where(Log.source.ilike(f"%{source}%"))
        if start_date:
            if start_date.tzinfo:
                start_date = start_date.replace(tzinfo=None)
            query = query.where(Log.timestamp >= start_date)
        if end_date:
            if end_date.tzinfo:
                end_date = end_date.replace(tzinfo=None)
            query = query.where(Log.timestamp <= end_date)
        if search:
            query = query.where(Log.message.ilike(f"%{search}%"))

        # Dynamic Sorting
        valid_sort_fields = {
            "timestamp": Log.timestamp,
            "severity": Log.severity,
            "source": Log.source,
            "message": Log.message
        }
        
        sort_column = valid_sort_fields.get(sort_by, Log.timestamp)
        
        if sort_order.lower() == "asc":
            query = query.order_by(sort_column.asc())
        else:
            query = query.order_by(sort_column.desc())

        query = query.offset(skip).limit(limit)
        
        result = await self.db.execute(query)
        return result.scalars().all()

    async def update(self, log: Log, update_data: dict) -> Log:
        """
        Update an existing log entry.
        """
        for key, value in update_data.items():
            setattr(log, key, value)
        
        self.db.add(log)
        return log

    async def delete(self, log: Log) -> None:
        """
        Delete a log entry.
        """
        await self.db.delete(log)

    async def get_stats(
        self,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        source: Optional[str] = None,
        interval: str = 'day'
    ) -> List[dict]:
        """
        Get log statistics grouped by time interval and severity.
        Returns UTC-normalized ISO date strings.
        """
        # Normalize datetimes to naive UTC if they are aware
        if start_date and start_date.tzinfo:
            start_date = start_date.replace(tzinfo=None)
        if end_date and end_date.tzinfo:
            end_date = end_date.replace(tzinfo=None)

        # Note: 'date_trunc' is specific to Postgres
        allowed_intervals = ['minute', 'hour', 'day']
        if interval not in allowed_intervals:
            interval = 'day'
            
        date_trunc = func.date_trunc(interval, Log.timestamp).label('date')
        query = select(date_trunc, Log.severity, func.count(Log.id)).group_by(date_trunc, Log.severity)

        if start_date:
            query = query.where(Log.timestamp >= start_date)
        if end_date:
            query = query.where(Log.timestamp <= end_date)
        if source:
            query = query.where(Log.source == source)
            
        query = query.order_by(date_trunc)
        
        result = await self.db.execute(query)
        
        data = []
        for row in result:
            date_str = row[0].isoformat()
            # Enforce UTC Z indicator for consistency
            if not date_str.endswith("Z"):
                date_str += "Z"
            data.append({
                "date": date_str,
                "severity": row[1],
                "count": row[2]
            })
        return data

    async def get_source_stats(
        self,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        limit: int = 5
    ) -> List[dict]:
        """
        Get the top active log sources.
        """
        # Normalize datetimes to naive UTC if they are aware
        if start_date and start_date.tzinfo:
            start_date = start_date.replace(tzinfo=None)
        if end_date and end_date.tzinfo:
            end_date = end_date.replace(tzinfo=None)

        query = select(Log.source, func.count(Log.id).label('count'))
        
        if start_date:
            query = query.where(Log.timestamp >= start_date)
        if end_date:
            query = query.where(Log.timestamp <= end_date)
            
        query = query.group_by(Log.source).order_by(desc('count')).limit(limit)
        
        result = await self.db.execute(query)
        
        data = []
        for row in result:
            data.append({
                "source": row[0],
                "count": row[1]
            })
        return data

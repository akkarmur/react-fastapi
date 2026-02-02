import pytest
from datetime import datetime, timezone
from app.modules.logs.repository import LogRepository
from app.modules.logs.models import Log

@pytest.mark.asyncio
async def test_repository_timezone_handling(session):
    repo = LogRepository(session)
    now = datetime.now(timezone.utc)
    
    # Create a log directly to ensure DB has data
    log = Log(
        message="Repo Test", 
        severity="INFO", 
        source="repo_test", 
        timestamp=now.replace(tzinfo=None) # DB stores naive
    )
    session.add(log)
    await session.commit()
    
    # Test get_all with TZ-aware dates to hit stripping logic
    aware_start = now.replace(year=2000) # definitely before
    # aware_start has tzinfo=timezone.utc
    
    results = await repo.get_all(start_date=aware_start, end_date=now)
    assert len(results) >= 1
    
    # Test get_stats with TZ-aware dates
    stats = await repo.get_stats(start_date=aware_start, end_date=now)
    assert isinstance(stats, list)

@pytest.mark.asyncio
async def test_repository_create_defaults(session):
    repo = LogRepository(session)
    # Create with NO timestamp dict key to hit line 18-19
    data = {"message": "No Time", "severity": "INFO", "source": "defaults"}
    log = await repo.create(data)
    assert log.timestamp is not None
    
    # Create with TZ-aware timestamp to hit line 20-22
    aware_now = datetime.now(timezone.utc)
    data2 = {"message": "Aware Time", "severity": "INFO", "source": "defaults", "timestamp": aware_now}
    log2 = await repo.create(data2)
    assert log2.timestamp is not None
    # Verify it became naive in DB logic (though we receive model back, check if it saved)

import pytest
from unittest.mock import patch, MagicMock
from datetime import datetime, timezone
from app.modules.logs.service import LogService
from app.modules.logs.repository import LogRepository
from app.modules.logs.schemas import LogCreate

@pytest.mark.asyncio
async def test_transaction_rollback_on_error(session):
    import uuid
    uid = str(uuid.uuid4())
    # This test verifies that if an error occurs during the service method execution (before commit),
    # or during commit, the changes are not persisted.
    
    repo = LogRepository(session)
    service = LogService(repo)
    
    unique_source = f"trans_fail_{uid}"
    log_in = LogCreate(
        message="Rollback Test", 
        severity="INFO", 
        source=unique_source,
        timestamp=datetime.now(timezone.utc)
    )
    
    # Mock session.commit to raise an exception
    # We need to simulate a failure *during* the transaction processing
    # But session.commit() is called explicitly in service.
    
    # We will override the session.commit on the instance
    original_commit = session.commit
    session.commit = MagicMock(side_effect=Exception("DB Error"))
    
    try:
        await service.create_log(log_in)
    except Exception as e:
        assert str(e) == "DB Error"
        await session.rollback() # Simulate the rollback responsible by the framework/middleware
    
    # Restore commit just in case
    session.commit = original_commit
    
    # Verify that the log was NOT created in the DB
    # Since commit failed, it shouldn't be there.
    # But wait, 'add' happened. If we query 'session', it might show it as 'new'.
    # We should use a separate session or query directly to see if it persisted.
    # In asyncpg/SQLAlchemy, if commit raises, transaction is rolled back or invalid.
    
    # Check simple count
    result = await repo.get_all(source=unique_source)
    assert len(result) == 0

@pytest.mark.asyncio
async def test_transaction_success(session):
    import uuid
    uid = str(uuid.uuid4())
    repo = LogRepository(session)
    service = LogService(repo)
    
    unique_source = f"trans_success_{uid}"
    log_in = LogCreate(
        message="Commit Test", 
        severity="INFO", 
        source=unique_source,
        timestamp=datetime.now(timezone.utc)
    )
    
    log = await service.create_log(log_in)
    assert log.id is not None
    
    # Verify persistence
    result = await repo.get_all(source=unique_source)
    assert len(result) == 1

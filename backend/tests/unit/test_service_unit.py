import pytest
from unittest.mock import AsyncMock, MagicMock
from datetime import datetime, timezone
from app.modules.logs.service import LogService
from app.modules.logs.repository import LogRepository
from app.modules.logs.schemas import LogCreate, LogUpdate
from app.modules.logs.models import Log

@pytest.fixture
def mock_repo():
    repo = MagicMock(spec=LogRepository)
    # Give Repo a .db attribute because Service tries to commit/refresh it
    repo.db = AsyncMock()
    return repo

@pytest.fixture
def service(mock_repo):
    return LogService(mock_repo)

@pytest.mark.asyncio
async def test_create_log_unit(service, mock_repo):
    # Prepare
    log_in = LogCreate(
        message="Unit Test Log",
        severity="INFO",
        source="unit"
    )
    expected_log = Log(
        id=1, 
        message="Unit Test Log", 
        severity="INFO", 
        source="unit",
        timestamp=datetime.now(timezone.utc)
    )
    
    mock_repo.create = AsyncMock(return_value=expected_log)
    
    # Act
    result = await service.create_log(log_in)
    
    # Assert
    assert result == expected_log
    mock_repo.create.assert_awaited_once()
    mock_repo.db.commit.assert_awaited_once()
    mock_repo.db.refresh.assert_awaited_once_with(expected_log)

@pytest.mark.asyncio
async def test_get_log_not_found_unit(service, mock_repo):
    from fastapi import HTTPException
    
    mock_repo.get_by_id = AsyncMock(return_value=None)
    
    with pytest.raises(HTTPException) as exc:
        await service.get_log(999)
    assert exc.value.status_code == 404

@pytest.mark.asyncio
async def test_update_log_unit(service, mock_repo):
    log_id = 1
    update_data = LogUpdate(message="Updated")
    existing_log = Log(id=1, message="Old", severity="INFO", source="unit")
    updated_log = Log(id=1, message="Updated", severity="INFO", source="unit")
    
    mock_repo.get_by_id = AsyncMock(return_value=existing_log)
    mock_repo.update = AsyncMock(return_value=updated_log)
    
    result = await service.update_log(log_id, update_data)
    
    assert result == updated_log
    mock_repo.get_by_id.assert_awaited_with(log_id)
    mock_repo.update.assert_awaited_once()
    mock_repo.db.commit.assert_awaited_once()
    mock_repo.db.refresh.assert_awaited_with(updated_log)

# Logs Dashboard

A full-stack application to manage and visualize system logs, built with FastAPI, React, PostgreSQL, and Docker.

## Project Structure

- **backend**: FastAPI application (Python 3.11+, SQLAlchemy Async, Pydantic)
- **frontend**: React application (Vite, TypeScript, TailwindCSS, Recharts, React Query)
- **docker-compose.yml**: Orchestrates the defined services (db, backend, frontend)

## Prerequisites

- Docker and Docker Compose installed on your machine.

## Getting Started

1. **Clone the repository** (if not already done).

2. **Start the application**:
   ```bash
   docker-compose up --build
   ```

3. **Access the Application**:
   - **Frontend**: [http://localhost:5173](http://localhost:5173) (or port 3000 if configured)
   - **Backend API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

## Features

- **Dashboard**: View log trends over time (grouped by severity) and summary statistics.
- **Logs Management**:
  - List logs with server-side pagination.
  - Filter by Severity, Source, and Search by message content.
  - Create, Update, and Delete logs.
- **Modern UI**: Clean interface using TailwindCSS.

## Design Decisions

- **FastAPI**: Chosen for its high performance, easy async support, and automatic API documentation.
- **PostgreSQL**: Robust relational database for structured log data.
- **React + Vite**: Fast development experience and optimized production builds.
- **TailwindCSS**: Utility-first CSS for rapid UI development.
- **Recharts**: Composable charting library for React.
- **React Query**: Efficient server-state management for caching and invalidation.

## Development

### Backend
To run locally without Docker (requires local Postgres):
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

```
cd frontend
npm install
npm run dev
```

## Testing

The project maintains high test coverage (>90%) with a separation of Unit and Integration concerns.

### Backend Tests

The backend test suite is split into two categories:

1.  **Unit Tests** (`tests/unit/`):
    -   Test business logic in isolation.
    -   Mock the Repository layer.
    -   **Fast execution**, no database connection required.
    
2.  **Integration Tests** (`tests/integration/`):
    -   Test the full flow from API -> Service -> Repository -> DB.
    -   Run in a **Transactional Rollback** mode. Data is written to a transaction savepoint and rolled back after every test, ensuring a clean state and no pollution of the persistent database.
    -   Verify API contracts, Filters, and Transaction Management.

**How to Run**:
```bash
cd backend
export PYTHONPATH=$PYTHONPATH:.

# Run all tests
pytest tests/

# Run only Unit tests
pytest tests/unit/

# Run only Integration tests
pytest tests/integration/

# Check Coverage
pytest --cov=app tests/
```

### Frontend Tests

Frontend tests utilize **Vitest** and **React Testing Library**.
-   Verifies Component rendering and state management.

```bash
cd frontend
npx vitest run
```

### Continuous Integration (CI)

A GitHub Actions workflow (`.github/workflows/ci.yml`) is configured to:
1.  Spin up a Service Container (PostgreSQL).
2.  Run Backend Unit Tests.
3.  Run Backend Integration Tests.
This ensures rigorous quality checks on every Commit and Pull Request.


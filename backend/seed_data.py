import asyncio
import httpx
from datetime import datetime, timedelta
import random

API_URL = "http://localhost:8000"

SOURCES = ["auth-service", "payment-gateway", "frontend-app", "database", "worker-node"]
SEVERITIES = ["INFO", "WARNING", "ERROR", "CRITICAL"]
MESSAGES = [
    "User logged in successfully",
    "Payment processing started",
    "Database connection timeout",
    "Cache miss for key user:123",
    "High memory usage detected",
    "API rate limit exceeded",
    "New order created",
    "Failed to send email notification",
    "Backup completed successfully",
    "Invalid API token",
]

async def seed_data():
    async with httpx.AsyncClient() as client:
        print(f"Seeding 20 logs to {API_URL}...")
        
        for i in range(20):
            # unique timestamps over the last 7 days
            days_ago = random.randint(0, 7)
            hours_ago = random.randint(0, 23)
            minutes_ago = random.randint(0, 59)
            
            timestamp = datetime.utcnow() - timedelta(days=days_ago, hours=hours_ago, minutes=minutes_ago)
            
            log_data = {
                "source": random.choice(SOURCES),
                "severity": random.choice(SEVERITIES),
                "message": f"{random.choice(MESSAGES)} - {i}",
                "timestamp": timestamp.isoformat()
            }
            
            try:
                response = await client.post(f"{API_URL}/logs/", json=log_data)
                if response.status_code in [200, 201]:
                    print(f"[{i+1}/20] Created log: {log_data['timestamp']} - {log_data['severity']}")
                else:
                    print(f"[{i+1}/20] Failed: {response.text}")
            except Exception as e:
                print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(seed_data())

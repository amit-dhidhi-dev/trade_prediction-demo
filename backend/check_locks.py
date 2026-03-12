import asyncio
from sqlalchemy import text
from database import engine

async def check_locks():
    async with engine.connect() as conn:
        result = await conn.execute(text("SELECT pid, state, query FROM pg_stat_activity WHERE state != 'idle';"))
        rows = result.fetchall()
        print("Active Queries:")
        for row in rows:
            print(f"PID: {row[0]}, State: {row[1]}, Query: {row[2]}")
            
        result = await conn.execute(text("SELECT pid, locktype, mode, granted FROM pg_locks WHERE NOT granted;"))
        rows = result.fetchall()
        print("\nWaiting Locks:")
        for row in rows:
            print(f"PID: {row[0]}, Type: {row[1]}, Mode: {row[2]}, Granted: {row[3]}")

if __name__ == "__main__":
    asyncio.run(check_locks())

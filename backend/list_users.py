import asyncio
import os
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy import text
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+asyncpg://postgres:postgres@127.0.0.1:5432/trade_prediction")

async def check_users():
    print(f"Connecting to: {DATABASE_URL}")
    try:
        engine = create_async_engine(DATABASE_URL)
        async with engine.connect() as conn:
            result = await conn.execute(text("SELECT id, email, name FROM users"))
            users = result.fetchall()
            print(f"Total users found: {len(users)}")
            for user in users:
                print(f" - ID: {user[0]}, Email: {user[1]}, Name: {user[2]}")
            
            sub_result = await conn.execute(text("SELECT id, user_id, plan_type FROM subscriptions"))
            subs = sub_result.fetchall()
            print(f"\nTotal subscriptions found: {len(subs)}")
            for sub in subs:
                print(f" - ID: {sub[0]}, UserID: {sub[1]}, Plan: {sub[2]}")
                
        await engine.dispose()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(check_users())

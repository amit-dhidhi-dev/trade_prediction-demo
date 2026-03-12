import asyncio
import asyncpg
import sys

async def create_database():
    try:
        # Connect to the default 'postgres' database to issue the CREATE DATABASE command
        conn = await asyncpg.connect(
            user='postgres',
            password='postgres', # Default password, user may need to change this in .env if different
            host='127.0.0.1',
            database='postgres'
        )
        
        # Check if database already exists
        exists = await conn.fetchval("SELECT 1 FROM pg_database WHERE datname='trade_prediction'")
        if exists:
            print("Database 'trade_prediction' already exists.")
        else:
            await conn.execute('CREATE DATABASE trade_prediction')
            print("Database 'trade_prediction' created successfully.")
            
        await conn.close()
    except Exception as e:
        print(f"Failed to create database: {e}")
        print("Make sure your local PostgreSQL is running and the password for 'postgres' is 'postgres'.")
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(create_database())

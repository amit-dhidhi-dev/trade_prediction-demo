"""
TradeIQ V2 — Database Migration Script
Creates the new tables for: BacktestResult, SentimentData
Run this once after updating models.py

Usage:
    cd backend
    .\\venv\\Scripts\\activate   (Windows)
    python migrate_v2.py
"""
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine
from database import Base, DATABASE_URL
# Import models so Base.metadata is populated
import models  # noqa: F401


async def run_migration():
    print("🔄 TradeIQ V2 Migration Starting...")
    engine = create_async_engine(DATABASE_URL, echo=True)
    
    async with engine.begin() as conn:
        # Create all tables that don't exist yet (safe — won't drop existing tables)
        await conn.run_sync(Base.metadata.create_all)
    
    await engine.dispose()
    print("✅ V2 Migration Complete! New tables created:")
    print("   - backtest_results")
    print("   - sentiment_data")
    print("\n🚀 You can now restart the backend server.")


if __name__ == "__main__":
    asyncio.run(run_migration())

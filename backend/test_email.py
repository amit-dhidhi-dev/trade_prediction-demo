import asyncio
from email_service import email_service
from database import SessionLocal
from sqlalchemy.future import select
from models import User

async def main():
    async with SessionLocal() as db:
        users_res = await db.execute(select(User.email))
        recipients = [u[0] for u in users_res.fetchall()]
        if not recipients:
            recipients = ["test_user@example.com"]
            
        print(f"Testing sending to: {recipients}")
        
        predictions = [
            {"symbol": "RELIANCE.NS", "signal": "BUY", "target_price": 2500, "confidence": 85},
            {"symbol": "TCS.NS", "signal": "SELL", "target_price": 3400, "confidence": 76}
        ]
        
        print("Sending Pre-Market...")
        email_service.send_pre_market_predictions(recipients, predictions)
        
        print("Sending Post-Market...")
        email_service.send_post_market_report(recipients, predictions)
        
        print("Test complete.")

if __name__ == "__main__":
    asyncio.run(main())

import asyncio
import datetime
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from database import SessionLocal
from models import User, Subscription
from api_routes import verify_payment, get_todays_top_20, PaymentVerificationRequest
from fastapi import HTTPException

async def test_subscription_flow():
    async with SessionLocal() as db:
        # 1. Create a test user if not exists
        email = "test_sub@example.com"
        result = await db.execute(
            select(User)
            .options(selectinload(User.subscriptions))
            .where(User.email == email)
        )
        user = result.scalars().first()
        if not user:
            user = User(email=email, hashed_password="fakehash", name="Test Sub")
            db.add(user)
            await db.commit()
            await db.refresh(user)
            
            # Create initial Free sub
            sub = Subscription(user_id=user.id, plan_type="Free")
            db.add(sub)
            await db.commit()
        
        # 2. Verify access is denied for Free plan
        print("Testing access for Free plan...")
        try:
            await get_todays_top_20(db=db, user_data=(user, user.subscriptions[0]))
            print("ERROR: Access granted to Free plan!")
        except HTTPException as e:
            print(f"SUCCESS: Access denied as expected ({e.status_code}: {e.detail})")

        # 3. Simulate payment verification
        print("\nSimulating payment verification for 'Lite' plan...")
        req = PaymentVerificationRequest(
            razorpay_order_id="order_test_123",
            razorpay_payment_id="pay_test_123",
            razorpay_signature="sig_test_123",
            user_id=user.id,
            plan_type="Lite"
        )
        await verify_payment(req, db)
        print("Payment verified and subscription updated.")

        # 4. Verify access is granted for active Lite plan
        await db.refresh(user)
        result = await db.execute(select(Subscription).where(Subscription.user_id == user.id))
        sub = result.scalars().first()
        print(f"Current plan: {sub.plan_type}, Ends at: {sub.end_date}")
        
        print("\nTesting access for active Lite plan...")
        try:
            res = await get_todays_top_20(db=db, user_data=(user, sub))
            print(f"SUCCESS: Access granted. Received {len(res)} predictions.")
        except HTTPException as e:
            print(f"ERROR: Access denied ({e.status_code}: {e.detail})")

        # 5. Simulate expired subscription
        print("\nSimulating expired subscription...")
        sub.end_date = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=1)
        await db.commit()
        
        print("Testing access for expired plan...")
        try:
            await get_todays_top_20(db=db, user_data=(user, sub))
            print("ERROR: Access granted to expired plan!")
        except HTTPException as e:
            print(f"SUCCESS: Access denied as expected ({e.status_code}: {e.detail})")

if __name__ == "__main__":
    asyncio.run(test_subscription_flow())

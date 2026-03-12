import logging
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from seed_db import seed_database
from pytz import timezone

logger = logging.getLogger(__name__)

# Single instance of scheduler
scheduler = AsyncIOScheduler()

from sqlalchemy.future import select
from sqlalchemy import desc
from database import SessionLocal
from models import User, Prediction, Stock, Subscription
from email_service import email_service
import datetime

async def automated_data_pipeline():
    """
    Job that runs the data ingestion, ML features, and signal generation via seed_db.
    Then sends the post-market email to all subscribed users.
    """
    logger.info("Executing automated data pipeline sequence...")
    try:
         await seed_database()
         logger.info("Automated data pipeline completed successfully. DB updated.")
         
         # Fetch predictions and users for the email
         async with SessionLocal() as db:
             today = datetime.datetime.now().date()
             # Get predictions for today (which were just generated for tomorrow)
             pred_res = await db.execute(
                 select(Prediction, Stock).join(Stock).where(Prediction.date == today)
                 .order_by(desc(Prediction.combined_score)).limit(10)
             )
             predictions_data = []
             for p, s in pred_res.all():
                 predictions_data.append({
                     "symbol": s.symbol,
                     "signal": p.signal,
                     "confidence": round(p.confidence_score, 1) if p.confidence_score else 0,
                     "target_price": p.target_price
                 })
                 
             if predictions_data:
                 # Fetch users who have active non-free subscriptions, or all users depending on your strategy.
                 # Let's send to all users who have an account for testing.
                 users_res = await db.execute(select(User.email))
                 recipient_emails = [row[0] for row in users_res.all()]
                 
                 logger.info(f"Sending Post-Market Report to {len(recipient_emails)} users.")
                 email_service.send_post_market_report(recipient_emails, predictions_data)
                 
    except Exception as e:
         logger.error(f"Error during automated pipeline: {e}")

async def pre_market_email_job():
    """
    Job to run at 8:00 AM to send out the morning email.
    """
    logger.info("Executing pre-market email job...")
    try:
        async with SessionLocal() as db:
             today = datetime.datetime.now().date()
             pred_res = await db.execute(
                 select(Prediction, Stock).join(Stock).where(Prediction.date == today)
                 .order_by(desc(Prediction.combined_score)).limit(10)
             )
             rows = pred_res.all()
             if not rows:
                 # Try yesterday's date if today isn't there yet (e.g. running at 8am before today's seed_db)
                 # Actually seed_db saves them with "today's" date when it runs at 6PM yesterday. Wait, seed_db saves them as `today`.
                 # If run at 8AM next day, the predictions would have yesterday's date.
                 yesterday = today - datetime.timedelta(days=1)
                 pred_res = await db.execute(
                     select(Prediction, Stock).join(Stock).where(Prediction.date == yesterday)
                     .order_by(desc(Prediction.combined_score)).limit(10)
                 )
                 rows = pred_res.all()
                 
             predictions_data = []
             for p, s in rows:
                 predictions_data.append({
                     "symbol": s.symbol,
                     "signal": p.signal,
                     "target_price": p.target_price
                 })
                 
             if predictions_data:
                 users_res = await db.execute(select(User.email))
                 recipient_emails = [row[0] for row in users_res.all()]
                 
                 logger.info(f"Sending Pre-Market Predictions to {len(recipient_emails)} users.")
                 email_service.send_pre_market_predictions(recipient_emails, predictions_data)
    except Exception as e:
        logger.error(f"Error in pre-market email job: {e}")


def start_scheduler():
    """
    Initialize and start the background scheduler.
    """
    if not scheduler.running:
        tz = timezone("Asia/Kolkata") # Fixed to IST for Indian Markets
        
        # Add the job: Run every day at 18:00 IST (Post market hours)
        # Using cron format to ensure it runs on market close. For testing you could change it to interval.
        scheduler.add_job(automated_data_pipeline, 'cron', hour=18, minute=0, timezone=tz, id="daily_market_pipeline", replace_existing=True)
        
        # Add the pre-market job: Run every day at 8:00 AM IST.
        scheduler.add_job(pre_market_email_job, 'cron', hour=8, minute=0, timezone=tz, id="pre_market_pipeline", replace_existing=True)
        
        # Optionally: add an interval job to run every hour for intraday analytics
        # scheduler.add_job(automated_data_pipeline, 'interval', minutes=60, id="intraday_pipeline", replace_existing=True)

        scheduler.start()
        logger.info("Automated trading intelligence scheduler started.")

def stop_scheduler():
    """Cleanly shutdown the scheduler."""
    if scheduler.running:
         scheduler.shutdown()
         logger.info("Automated scheduler stopped.")

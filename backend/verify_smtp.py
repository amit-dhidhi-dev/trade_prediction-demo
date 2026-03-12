import os
import sys
import asyncio
from dotenv import load_dotenv

# Add backend to path to import email_service
sys.path.append(os.getcwd())

from email_service import email_service

async def verify_email():
    load_dotenv()
    print("Verifying Email Service configuration...")
    print(f"SMTP Server: {email_service.smtp_server}")
    print(f"Sender Email: {email_service.sender_email}")
    
    test_predictions = [
        {"symbol": "RELIANCE.NS", "signal": "BUY", "confidence": 85, "target_price": 2650.0},
        {"symbol": "TCS.NS", "signal": "BUY", "confidence": 78, "target_price": 3600.0}
    ]
    
    recipients = [email_service.sender_email] # Send to self for verification
    print(f"Sending test email to {recipients}...")
    
    success = email_service.send_post_market_report(recipients, test_predictions)
    if success:
        print("SUCCESS: Test email sent successfully!")
    else:
        print("FAILED: Failed to send test email. Check SMTP credentials and server restrictions.")

if __name__ == "__main__":
    asyncio.run(verify_email())

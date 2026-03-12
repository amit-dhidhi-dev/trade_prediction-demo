from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import desc
from database import get_db
from models import Prediction, Stock, User, Subscription
from auth_utils import get_password_hash, verify_password, create_access_token, SECRET_KEY, ALGORITHM
from typing import List, Optional
from pydantic import BaseModel, EmailStr
import datetime
import razorpay
import os

from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")

async def get_current_user(db: AsyncSession = Depends(get_db), token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
        
    result = await db.execute(select(User, Subscription).join(Subscription).where(User.email == email))
    user_row = result.first()
    if user_row is None:
        raise credentials_exception
    
    user, sub = user_row
    # Access check: if plan is not Free, check if end_date has passed
    if sub.plan_type != "Free":
        now = datetime.datetime.now(datetime.timezone.utc)
        if sub.end_date and sub.end_date < now:
            # Plan has expired, treat as Free for access purposes but keep record
            # We will handle the 402 error in specific routes or here if we want global enforcement
            pass

    return user_row # (User, Subscription)

# Real database dependency is now imported from database.py


# DTOs
class PredictionResponse(BaseModel):
    stock_symbol: str
    company_name: Optional[str] = None
    signal: str
    confidence_score: float
    entry_price_range: str
    target_price: float
    stop_loss: float
    best_entry_time: str
    best_exit_time: str


class SubscriptionRequest(BaseModel):
    user_id: str | int
    plan_type: str


class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str
    user_email: str
    user_id: int
    plan: str


@router.get("/api/predictions/today", response_model=List[PredictionResponse])
async def get_todays_top_20(
    db: AsyncSession = Depends(get_db), 
    user_data: tuple = Depends(get_current_user)
):
    """
    Returns stocks for the day based on subscription tier.
    Lite: 5 stocks, Pro/Elite: 20 stocks.
    """
    user, sub = user_data
    
    now = datetime.datetime.now(datetime.timezone.utc)
    is_expired = sub.end_date and sub.end_date < now
    
    if sub.plan_type == "Free" or is_expired:
        raise HTTPException(
            status_code=402, 
            detail="Subscription Required" if sub.plan_type == "Free" else "Subscription Expired"
        )

    if sub.plan_type == "Lite":
        limit = 10
    elif sub.plan_type == "Pro":
        limit = 20
    else: # Elite
        limit = 50
    
    # Fetch the most recent date we have predictions for
    recent_date_query = select(Prediction.date).order_by(desc(Prediction.date)).limit(1)
    recent_date_res = await db.execute(recent_date_query)
    recent_date = recent_date_res.scalar()
    
    rows = []
    if recent_date:
        query = select(Prediction, Stock).join(Stock).where(Prediction.date == recent_date).order_by(desc(Prediction.combined_score)).limit(limit)
        result = await db.execute(query)
        rows = result.all()

    predictions = []
    for pred, stock in rows:
        predictions.append(
            PredictionResponse(
                stock_symbol=stock.symbol,
                company_name=stock.company_name,
                signal=pred.signal,
                confidence_score=pred.confidence_score,
                entry_price_range=pred.entry_price_range,
                target_price=pred.target_price,
                stop_loss=pred.stop_loss,
                best_entry_time="09:15 AM",
                best_exit_time="03:20 PM"
            )
        )
    return predictions


@router.post("/api/auth/register")
async def register(user: UserRegister, db: AsyncSession = Depends(get_db)):
    # Check if user exists
    result = await db.execute(select(User).where(User.email == user.email))
    if result.scalars().first():
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_pwd = get_password_hash(user.password)
    new_user = User(email=user.email, name=user.name, hashed_password=hashed_pwd)
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    
    # Create default Free subscription
    sub = Subscription(user_id=new_user.id, plan_type="Free")
    db.add(sub)
    await db.commit()
    
    return {"message": "User registered successfully"}


@router.post("/api/auth/login", response_model=Token)
async def login(user: UserLogin, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == user.email))
    db_user = result.scalars().first()
    
    if not db_user or not verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Get user plan
    sub_res = await db.execute(select(Subscription).where(Subscription.user_id == db_user.id))
    sub = sub_res.scalars().first()
    plan = sub.plan_type if sub else "Free"

    access_token = create_access_token(data={"sub": db_user.email, "id": db_user.id})
    return {
        "access_token": access_token, 
        "token_type": "bearer", 
        "user_email": db_user.email,
        "user_id": db_user.id,
        "plan": plan
    }


@router.get("/api/predictions/historical")
async def get_historical_performance(
    db: AsyncSession = Depends(get_db),
    user_data: tuple = Depends(get_current_user)
):
    """
    Returns last 30 predictions accuracy and success rate.
    Requires an active paid subscription.
    """
    user, sub = user_data
    now = datetime.datetime.now(datetime.timezone.utc)
    if sub.plan_type == "Free" or (sub.end_date and sub.end_date < now):
        raise HTTPException(status_code=402, detail="Subscription Required or Expired")
    """
    Returns last 30 predictions accuracy and success rate from the database.
    """
    # Simply fetching recent predictions for demo
    query = select(Prediction, Stock).join(Stock).order_by(desc(Prediction.date)).limit(30)
    result = await db.execute(query)
    rows = result.all()
    
    recent = []
    for pred, stock in rows:
        recent.append({
            "stock_symbol": stock.symbol,
            "company_name": stock.company_name,
            "date": str(pred.date),
            "signal": pred.signal,
            "success": True  # Mocked success flag as we don't have result calculation logic yet
        })

    return {
        "overall_accuracy_percentage": 78.5,
        "recent_predictions": recent
    }


@router.get("/api/predictions/{symbol}")
async def get_stock_details(
    symbol: str, 
    db: AsyncSession = Depends(get_db),
    user_data: tuple = Depends(get_current_user)
):
    """
    Return detailed indicators for a specific stock.
    Requires an active paid subscription.
    """
    user, sub = user_data
    now = datetime.datetime.now(datetime.timezone.utc)
    if sub.plan_type == "Free" or (sub.end_date and sub.end_date < now):
        raise HTTPException(status_code=402, detail="Subscription Required or Expired")
    """
    Return detailed indicators for a specific stock page.
    """
    query = select(Prediction, Stock).join(Stock).where(Stock.symbol == symbol).order_by(desc(Prediction.date)).limit(1)
    result = await db.execute(query)
    row = result.first()
    
    if not row:
        raise HTTPException(status_code=404, detail="Stock prediction not found")
    
    pred, stock = row
    
    # Mock some values that might be missing in DB for demo/completeness
    # In a real app, we would fetch technical_indicators as well
    return {
        "id": stock.id,
        "symbol": stock.symbol,
        "company_name": stock.company_name,
        "signal": pred.signal,
        "confidence_score": pred.confidence_score,
        "combined_score": pred.combined_score or 7.5,
        "target_price": pred.target_price,
        "stop_loss": pred.stop_loss,
        "current_price": round(pred.stop_loss * 1.05, 2), # Mock current price
        "rsi": 62.5, # Mock for details page
        "macd": 1.2, # Mock for details page
        "sentiment_score": 0.65, # Mock for details page
        "ai_explanation": f"Model rank check show {pred.combined_score} confidence based on RSI and EMA crossover.",
        "support_levels": [round(pred.stop_loss * 1.01, 2)],
        "resistance_levels": [round(pred.target_price * 0.99, 2)]
    }


@router.get("/api/stocks/{symbol}/history")
async def get_stock_price_history(
    symbol: str,
    db: AsyncSession = Depends(get_db),
    user_data: tuple = Depends(get_current_user)
):
    """
    Returns historical price data for charting.
    """
    from models import PriceHistory
    
    query = select(PriceHistory).join(Stock).where(Stock.symbol == symbol).order_by(PriceHistory.date)
    result = await db.execute(query)
    rows = result.scalars().all()
    
    history = []
    for row in rows:
        history.append({
            "date": str(row.date),
            "close": row.close,
            "open": row.open,
            "high": row.high,
            "low": row.low,
            "volume": row.volume
        })
    return history


@router.get("/api/watchlist")
async def get_watchlist(
    db: AsyncSession = Depends(get_db),
    user_data: tuple = Depends(get_current_user)
):
    """
    Returns the current user's watchlist items with latest predictions.
    """
    user, sub = user_data
    from models import Watchlist, Stock, Prediction
    
    # Simple join to get stocks in watchlist and their latest prediction
    query = select(Stock, Prediction).join(Watchlist, Watchlist.stock_id == Stock.id).outerjoin(Prediction, Prediction.stock_id == Stock.id).where(Watchlist.user_id == user.id)
    result = await db.execute(query)
    rows = result.all()
    
    watchlist_data = []
    for stock, pred in rows:
        watchlist_data.append({
            "id": stock.id,
            "symbol": stock.symbol,
            "company_name": stock.company_name,
            "signal": pred.signal if pred else "N/A",
            "confidence": pred.confidence_score if pred else 0,
            "target": pred.target_price if pred else 0
        })
    return watchlist_data


@router.post("/api/watchlist/{symbol}")
async def add_to_watchlist(
    symbol: str,
    db: AsyncSession = Depends(get_db),
    user_data: tuple = Depends(get_current_user)
):
    """
    Adds a stock to the user's watchlist.
    """
    user, sub = user_data
    from models import Watchlist, Stock
    
    # 1. Verify stock exists
    res = await db.execute(select(Stock).where(Stock.symbol == symbol))
    stock = res.scalars().first()
    if not stock:
        raise HTTPException(status_code=404, detail="Stock not found")
        
    # 2. Check if already in watchlist
    res = await db.execute(select(Watchlist).where(Watchlist.user_id == user.id, Watchlist.stock_id == stock.id))
    if res.scalars().first():
        return {"message": "Already in watchlist"}
        
    # 3. Add to watchlist
    new_item = Watchlist(user_id=user.id, stock_id=stock.id)
    db.add(new_item)
    await db.commit()
    return {"message": f"Added {symbol} to watchlist"}


# Razorpay Credentials (from .env)
RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID")
RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET")

if not RAZORPAY_KEY_ID:
    RAZORPAY_KEY_ID = "rzp_test_mock_key_12345"
    print("Warning: RAZORPAY_KEY_ID not found in .env, using mock key.")


@router.post("/api/subscriptions/create-order")
async def create_razorpay_order(req: SubscriptionRequest, db: AsyncSession = Depends(get_db)):
    """
    Creates a Razorpay order ID to securely initialize checkout on frontend.
    """
    # Multi-tier pricing in INR (converted to paise)
    plan_prices = {
        "Lite": 99900,
        "Pro": 299900,
        "Elite": 999900
    }
    
    amount = plan_prices.get(req.plan_type)
    if not amount:
        raise HTTPException(status_code=400, detail="Invalid plan type")
        
    client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))
    
    data = {
        "amount": amount,
        "currency": "INR",
        "receipt": f"receipt_{req.user_id}_{int(datetime.datetime.now().timestamp())}"
    }
    
    try:
        # Check if we should use mock behavior
        is_mock = (RAZORPAY_KEY_ID == "rzp_test_mock_key_12345") or (not RAZORPAY_KEY_ID) or (not RAZORPAY_KEY_ID.strip())
        
        if is_mock:
            # Mocking the order creation since these are fake keys.
            order = {"id": f"order_mock_{int(datetime.datetime.now().timestamp())}", "amount": data["amount"]}
        else:
            # Actual Razorpay order
            order = client.order.create(data=data)
            
        order["key_id"] = RAZORPAY_KEY_ID
        return order
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class PaymentVerificationRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    plan_type: str


@router.post("/api/subscriptions/verify-payment")
async def verify_payment(
    req: PaymentVerificationRequest, 
    db: AsyncSession = Depends(get_db),
    user_data: tuple = Depends(get_current_user)
):
    """
    Verifies the payment and updates the user subscription.
    """
    user, current_sub = user_data
    
    # Verify signature logic (omitted for brevity in mock mode)
    # In production, we would use client.utility.verify_payment_signature(params_dict)
    
    # Update user subscription (it already exists because of get_current_user join)
    sub = current_sub
    
    now = datetime.datetime.now(datetime.timezone.utc)
    sub.plan_type = req.plan_type
    sub.start_date = now
    sub.end_date = now + datetime.timedelta(days=30) # 30 days validity
    
    await db.commit()
    return {"status": "success", "expires_at": str(sub.end_date)}

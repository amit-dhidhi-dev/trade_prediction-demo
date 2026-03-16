from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Date
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    subscriptions = relationship("Subscription", back_populates="user")
    watchlist = relationship("Watchlist", back_populates="user")


class Subscription(Base):
    __tablename__ = "subscriptions"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    plan_type = Column(String, default="Free")  # Free / Lite / Pro / Elite
    razorpay_subscription_id = Column(String, nullable=True)
    start_date = Column(DateTime(timezone=True), server_default=func.now())
    end_date = Column(DateTime(timezone=True), nullable=True)

    user = relationship("User", back_populates="subscriptions")


class Stock(Base):
    __tablename__ = "stocks"
    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String, unique=True, index=True, nullable=False)
    company_name = Column(String)
    sector = Column(String)

    price_history = relationship("PriceHistory", back_populates="stock")
    technical_indicators = relationship("TechnicalIndicator", back_populates="stock")
    predictions = relationship("Prediction", back_populates="stock")


class PriceHistory(Base):
    __tablename__ = "price_history"
    id = Column(Integer, primary_key=True, index=True)
    stock_id = Column(Integer, ForeignKey("stocks.id"))
    date = Column(Date, index=True)
    open = Column(Float)
    high = Column(Float)
    low = Column(Float)
    close = Column(Float)
    volume = Column(Float)
    vwap = Column(Float)

    stock = relationship("Stock", back_populates="price_history")


class TechnicalIndicator(Base):
    __tablename__ = "technical_indicators"
    id = Column(Integer, primary_key=True, index=True)
    stock_id = Column(Integer, ForeignKey("stocks.id"))
    date = Column(Date, index=True)
    rsi = Column(Float, nullable=True)
    macd = Column(Float, nullable=True)
    ma20 = Column(Float, nullable=True)
    ma50 = Column(Float, nullable=True)
    ma200 = Column(Float, nullable=True)
    atr = Column(Float, nullable=True)
    adx = Column(Float, nullable=True)

    stock = relationship("Stock", back_populates="technical_indicators")


class Prediction(Base):
    __tablename__ = "predictions"
    id = Column(Integer, primary_key=True, index=True)
    stock_id = Column(Integer, ForeignKey("stocks.id"))
    date = Column(Date, index=True)
    probability_up = Column(Float)
    probability_down = Column(Float)
    signal = Column(String)  # BUY / SELL / HOLD
    confidence_score = Column(Float)
    entry_price_range = Column(String)
    target_price = Column(Float)
    stop_loss = Column(Float)
    combined_score = Column(Float)  # Top-20 Ranker score

    stock = relationship("Stock", back_populates="predictions")
    result = relationship("PredictionResult", back_populates="prediction", uselist=False)


class PredictionResult(Base):
    __tablename__ = "prediction_results"
    id = Column(Integer, primary_key=True, index=True)
    prediction_id = Column(Integer, ForeignKey("predictions.id"), unique=True)
    actual_movement = Column(Float)
    accuracy_percentage = Column(Float)
    success_flag = Column(Boolean)

    prediction = relationship("Prediction", back_populates="result")


class NotificationLog(Base):
    __tablename__ = "notification_logs"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    channel = Column(String)  # Email / WhatsApp
    status = Column(String)
    sent_at = Column(DateTime(timezone=True), server_default=func.now())


class Watchlist(Base):
    __tablename__ = "watchlist"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    stock_id = Column(Integer, ForeignKey("stocks.id"))
    added_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="watchlist")
    stock = relationship("Stock")




class BacktestResult(Base):
    """Stored result of a backtesting run."""
    __tablename__ = "backtest_results"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    stock_symbol = Column(String, nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    strategy = Column(String, default="MA_Crossover")  # strategy name
    total_return_pct = Column(Float, nullable=True)
    win_rate_pct = Column(Float, nullable=True)
    max_drawdown_pct = Column(Float, nullable=True)
    total_trades = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User")


class SentimentData(Base):
    """News/social sentiment data per stock per day."""
    __tablename__ = "sentiment_data"
    id = Column(Integer, primary_key=True, index=True)
    stock_id = Column(Integer, ForeignKey("stocks.id"), nullable=False)
    date = Column(Date, index=True)
    score = Column(Float, nullable=True)   # -1.0 (bearish) to +1.0 (bullish)
    headline = Column(String, nullable=True)
    source = Column(String, nullable=True)
    url = Column(String, nullable=True)

    stock = relationship("Stock")

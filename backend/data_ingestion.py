import yfinance as yf
import pandas as pd
import ta
import logging

logger = logging.getLogger(__name__)

# Typical NIFTY 50 stocks (sample)
NIFTY_SYMBOLS = [
    "RELIANCE.NS", "TCS.NS", "HDFCBANK.NS", "INFY.NS", "ICICIBANK.NS",
    "HINDUNILVR.NS", "ITC.NS", "SBIN.NS", "BHARTIARTL.NS", "BAJFINANCE.NS"
]

from angel_one_client import angel_client

def fetch_market_data(symbol: str, period: str = "3mo", interval: str = "1d") -> pd.DataFrame:
    """
    Fetch OHLCV data prioritising Angel One SmartAPI securely.
    Falls back to yfinance if Angel One is not configured or fails.
    """
    logger.info(f"Fetching market data for {symbol}")
    
    # Attempt 1: Angel One API (Modern, Real Data, Institutional-Grade)
    df = pd.DataFrame()
    # TEMPORARY: Bypassing Angel One API to force yFinance data fetch for immediate email testing
    # if angel_client.is_connected:
    #     try:
    #         # period map: max -> 365, etc
    #         days = 150 if period == "1mo" else 365
    #         angel_interval = "ONE_DAY" if interval == "1d" else "ONE_MINUTE"
    #         
    #         df = angel_client.fetch_historical_data(symbol, interval=angel_interval, days=days)
    #         if not df.empty:
    #             logger.info(f"Successfully fetched {symbol} via Angel One API.")
    #     except Exception as e:
    #         logger.error(f"Angel One fetch failed for {symbol}: {e}")

    # Attempt 2: Fallback to Yahoo Finance
    if df.empty:
        logger.info(f"Falling back to yfinance for {symbol}")
        try:
            ticker = yf.Ticker(symbol)
            df = ticker.history(period=period, interval=interval)
            if df.empty:
                logger.warning(f"No data found for {symbol}")
                return df
        except Exception as e:
            logger.error(f"Error fetching data with yfinance for {symbol}: {e}")
            return pd.DataFrame()
            
    try:
        # Reset index to keep 'Date' or 'Datetime' as a column
        df.reset_index(inplace=True)
        # Rename columns to standard 
        df.columns = [c.lower() for c in df.columns]
        
        # Determine VWAP safely
        if 'vwap' not in df.columns:
            df['vwap'] = (df['volume'] * (df['high'] + df['low'] + df['close']) / 3).cumsum() / df['volume'].cumsum()
            
        return df
    except Exception as e:
        logger.error(f"Error processing dataframe for {symbol}: {e}")
        return pd.DataFrame()

def calculate_technical_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Add advanced technical features using the `ta` library
    """
    if df.empty or len(df) < 50: # Need enough data for MAs
        return df
        
    try:
        # RSI
        df['rsi'] = ta.momentum.RSIIndicator(close=df['close'], window=14).rsi()
        
        # MACD
        macd = ta.trend.MACD(close=df['close'])
        df['macd'] = macd.macd()
        
        # Moving Averages
        df['ma20'] = ta.trend.SMAIndicator(close=df['close'], window=20).sma_indicator()
        df['ma50'] = ta.trend.SMAIndicator(close=df['close'], window=50).sma_indicator()
        if len(df) >= 200:
            df['ma200'] = ta.trend.SMAIndicator(close=df['close'], window=200).sma_indicator()
        else:
            df['ma200'] = df['ma50'] # Fallback for short history stocks
        
        # Bollinger Bands
        bb = ta.volatility.BollingerBands(close=df['close'], window=20, window_dev=2)
        df['bb_high'] = bb.bollinger_hband()
        df['bb_low'] = bb.bollinger_lband()
        
        # ATR
        df['atr'] = ta.volatility.AverageTrueRange(high=df['high'], low=df['low'], close=df['close'], window=14).average_true_range()
        
        # ADX
        df['adx'] = ta.trend.ADXIndicator(high=df['high'], low=df['low'], close=df['close'], window=14).adx()
        
        # Momentum (Gap opening percentage, daily change)
        df['price_change_pct'] = df['close'].pct_change() * 100
        df['gap_open_pct'] = ((df['open'] - df['close'].shift(1)) / df['close'].shift(1)) * 100
        
        # Volume Spike (Current Volume / 20-day Average Volume)
        df['vol_20d_avg'] = df['volume'].rolling(window=20).mean()
        df['volume_spike_ratio'] = df['volume'] / df['vol_20d_avg']
        
        df.dropna(inplace=True)
        return df
    except Exception as e:
        logger.error(f"Error calculating indicator features: {e}")
        return df

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    df = fetch_market_data("RELIANCE.NS", period="3mo")
    df_features = calculate_technical_features(df)
    print(df_features.tail())

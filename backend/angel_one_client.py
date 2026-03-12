import os
import time
import pandas as pd
from datetime import datetime, timedelta
from dotenv import load_dotenv
import pyotp
import logging
import requests

try:
    from SmartApi import SmartConnect
except ImportError:
    SmartConnect = None

logger = logging.getLogger(__name__)

class AngelOneClient:
    """
    Client for interacting with Angel One SmartAPI securely.
    Handles authentication, token resolution, and historical data fetching with rate-limiting.
    """
    def __init__(self):
        load_dotenv()
        self.api_key = os.getenv("ANGEL_API_KEY")
        self.client_id = os.getenv("ANGEL_CLIENT_ID")
        self.password = os.getenv("ANGEL_PASSWORD")
        self.totp_secret = os.getenv("ANGEL_TOTP_SECRET")
        self.smartApi = None
        self.token_map = {}
        self.is_connected = False
        
        if SmartConnect and self.api_key:
            self._initialize()
        else:
            logger.warning("Angel One credentials missing or SmartApi not installed. Run in fallback mode.")

    def _initialize(self):
        if not all([self.api_key, self.client_id, self.password, self.totp_secret]):
            logger.warning("Incomplete Angel One keys. Waiting for user configuration.")
            return

        self.smartApi = SmartConnect(api_key=self.api_key)
        try:
            totp = pyotp.TOTP(self.totp_secret).now()
            data = self.smartApi.generateSession(self.client_id, self.password, totp)
            if data.get('status') is False:
                logger.error(f"Angel One Login Failed: {data.get('message')}")
            else:
                self.is_connected = True
                logger.info("Angel One Session successfully established.")
                self._load_token_map()
        except Exception as e:
            logger.error(f"Error during Angel One login initialization: {e}")

    def _load_token_map(self):
        """
        Loads the SmartAPI Scrip Master to map NSE symbols (e.g. RELIANCE-EQ) to their respective token IDs.
        """
        url = "https://margincalculator.angelbroking.com/OpenAPI_File/files/OpenAPIScripMaster.json"
        logger.info("Fetching Angel One Scrip Master Token Map...")
        try:
            response = requests.get(url, timeout=15)
            data = response.json()
            # Map symbol to token for Equity segment only to conserve memory and lookup speed
            for item in data:
                if item.get("exch_seg") == "NSE" and "-EQ" in item.get("symbol", ""):
                    self.token_map[item["symbol"]] = item["token"]
            logger.info(f"Loaded {len(self.token_map)} equity tokens from Scrip Master.")
        except Exception as e:
            logger.error(f"Failed to load Scrip Master: {e}")

    def fetch_historical_data(self, symbol: str, interval: str = "ONE_DAY", days: int = 150) -> pd.DataFrame:
        """
        Fetch historical candle data mapping standard symbols (like RELIANCE.NS) to Angel's (RELIANCE-EQ).
        Adheres to Angel One rate limits (approx 3/second for historical data).
        """
        if not self.is_connected or not self.smartApi:
            logger.warning("Angel API not connected. Cannot fetch data.")
            return pd.DataFrame()

        clean_symbol = symbol.replace('.NS', '-EQ')
        # If it doesn't already have -EQ, and isn't mapped, append it.
        if '-EQ' not in clean_symbol:
             clean_symbol += '-EQ'

        token = self.token_map.get(clean_symbol)
        
        if not token:
            logger.error(f"Angel One Symbol Token not found for {clean_symbol}")
            return pd.DataFrame()

        to_date = datetime.now()
        from_date = to_date - timedelta(days=days)
        
        # Angel One historical query format: "YYYY-MM-DD HH:MM"
        to_str = to_date.strftime("%Y-%m-%d %H:%M")
        from_str = from_date.strftime("%Y-%m-%d %H:%M")

        try:
            # Enforce Rate limit: Max 3 requests per second
            time.sleep(0.35) 
            
            historic_params = {
                "exchange": "NSE",
                "symboltoken": token,
                "interval": interval,
                "fromdate": from_str,
                "todate": to_str
            }
            response = self.smartApi.getCandleData(historic_params)

            if response.get('status') is False:
                 logger.error(f"Angel API Error for {clean_symbol}: {response.get('message')}")
                 return pd.DataFrame()
                 
            data = response.get('data')
            if not data:
                return pd.DataFrame()
                
            # Response: [timestamp, open, high, low, close, volume]
            df = pd.DataFrame(data, columns=['date', 'open', 'high', 'low', 'close', 'volume'])
            df['date'] = pd.to_datetime(df['date'])
            return df
            
        except Exception as e:
            logger.error(f"Critical error fetching historical data for {clean_symbol}: {e}")
            return pd.DataFrame()

# Singleton instance for global app usage
angel_client = AngelOneClient()

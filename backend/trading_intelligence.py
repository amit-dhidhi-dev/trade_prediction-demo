import pandas as pd
from typing import Dict, List

class SignalGenerationEngine:
    def generate_signal(self, prob_up: float, prob_down: float, vol_spike: float, 
                        price: float, vwap: float, ma20: float, momentum: float) -> str:
        """
        Convert predictions into actionable trading signals based on predefined rules.
        """
        # BUY signal conditions
        if prob_up > 0.70 and vol_spike > 1.5 and price > vwap:
            return "BUY"
            
        # SELL signal conditions
        if prob_down > 0.65 and price < ma20 and momentum < 0:
            return "SELL"
            
        return "HOLD"

class RiskManagementEngine:
    MAX_RISK_PER_TRADE = 0.01  # 1% of total capital
    MAX_OPEN_POSITIONS = 5
    MAX_SECTOR_EXPOSURE = 0.30

    def calculate_trade_parameters(self, entry_price: float, atr: float, signal: str) -> Dict[str, float]:
        """
        Calculates Stop Loss and Profit Target based on ATR constraints.
        """
        if signal == "BUY":
            stop_loss = entry_price - (atr * 1.2)
            target = entry_price + (atr * 1.5)
        elif signal == "SELL":
            stop_loss = entry_price + (atr * 1.2)
            target = entry_price - (atr * 1.5)
        else:
            return {"stop_loss": 0, "target": 0}

        return {
            "stop_loss": round(stop_loss, 2),
            "target": round(target, 2),
            "risk_per_trade_pct": self.MAX_RISK_PER_TRADE * 100
        }

class Top20StockRanker:
    def evaluate_stock_score(self, tech_str: float, momentum: float, vol_score: float, 
                             ai_prob: float, sector_str: float, news_sentiment: float, vol_score_atr: float) -> float:
        """
        FINAL STOCK SCORE FORMULA (Max score = 100)
        """
        # Feature weightings defined in the prompt
        score = (
            (0.25 * tech_str) +
            (0.20 * momentum) +
            (0.15 * vol_score) +
            (0.15 * ai_prob) +
            (0.10 * sector_str) +
            (0.10 * news_sentiment) +
            (0.05 * vol_score_atr)
        )
        return min(max(score, 0), 100)

    def select_top_20(self, stocks_data: List[Dict]) -> List[Dict]:
        """
        stocks_data: List of dicts representing daily predictions and features
        1. Calculate StockScore for each stock
        2. Rank all by score
        3. Filter based on minimal confidence constraints
        4. Select top 20
        """
        qualified_stocks = []
        for stock in stocks_data:
            # Quality Filters
            if stock.get("ai_prob_score", 0) > 65 and stock.get("volume_spike", 0) > 1.2 and stock.get("price", 0) > stock.get("ma20", 0):
                score = self.evaluate_stock_score(
                    stock.get("tech_str", 50),
                    stock.get("momentum", 50),
                    stock.get("vol_score", 50),
                    stock.get("ai_prob_score", 50),
                    stock.get("sector_str", 50),
                    stock.get("news_sentiment", 50),
                    stock.get("vol_score_atr", 50)
                )
                stock["composite_score"] = score
                qualified_stocks.append(stock)

        # Rank all by composite_score
        qualified_stocks.sort(key=lambda x: x["composite_score"], reverse=True)
        return qualified_stocks[:20]

if __name__ == "__main__":
    print("Trading Intelligence Module Initialized")

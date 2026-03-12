import unittest
from trading_intelligence import SignalGenerationEngine, RiskManagementEngine, Top20StockRanker

class TestTradingIntelligence(unittest.TestCase):
    def setUp(self):
        self.signal_engine = SignalGenerationEngine()
        self.risk_engine = RiskManagementEngine()
        self.ranker = Top20StockRanker()

    def test_buy_signal_generation(self):
        # prob_up > 0.70, vol_spike > 1.5, price > vwap
        signal = self.signal_engine.generate_signal(0.75, 0.25, 1.6, 105.0, 100.0, 95.0, 1.2)
        self.assertEqual(signal, "BUY")

    def test_sell_signal_generation(self):
        # prob_down > 0.65, price < ma20, momentum < 0
        signal = self.signal_engine.generate_signal(0.20, 0.70, 0.8, 90.0, 100.0, 95.0, -1.0)
        self.assertEqual(signal, "SELL")

    def test_risk_management_params(self):
        params = self.risk_engine.calculate_trade_parameters(100.0, 2.0, "BUY")
        self.assertEqual(params['stop_loss'], 97.6) # 100 - (2.0 * 1.2)
        self.assertEqual(params['target'], 103.0)   # 100 + (2.0 * 1.5)

    def test_top_20_ranking(self):
        score = self.ranker.evaluate_stock_score(tech_str=80, momentum=90, vol_score=70, ai_prob=85, sector_str=60, news_sentiment=50, vol_score_atr=40)
        # Expected = 0.25*80 + 0.20*90 + 0.15*70 + 0.15*85 + 0.10*60 + 0.10*50 + 0.05*40
        # = 20 + 18 + 10.5 + 12.75 + 6 + 5 + 2 = 74.25
        self.assertAlmostEqual(score, 74.25)

if __name__ == '__main__':
    unittest.main()

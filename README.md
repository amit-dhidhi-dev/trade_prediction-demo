# TradeIQ: Institutional-Grade AI Trading Platform 🚀

TradeIQ is a cutting-edge Quant Terminal and Machine Learning-powered trading signal platform. It combines traditional technical analysis (RSI, MACD, VWAP) with advanced AI models (XGBoost, LSTM, Random Forest) to provide high-probability trading setups for the Indian Stock Market.

![TradeIQ Dashboard](https://images.unsplash.com/photo-1611974717482-982c7cfeb190?auto=format&fit=crop&w=1200&q=80)

## 📡 Core Intelligence
- **AI Ensemble Modeling**: A multi-layered prediction engine using XGBoost (40%), LSTM (35%), and Random Forest (25%).
- **Top 20 Selection**: A ranking algorithm that evaluates thousands of node data points to select the highest-conviction daily picks.
- **Automated Reporting**: Daily Pre-Market Action Plans and Post-Market Performance Reports sent directly to user emails.
- **Multi-Plan Architecture**: Tiered access levels (Lite, Pro, Elite) with integrated Razorpay payment processing.

## 🛠️ Technology Stack
- **Frontend**: Next.js 14, Tailwind CSS (Glassmorphism UI), Lightweight Charts.
- **Backend**: FastAPI (Python), SQLAlchemy (Async), Pydantic 2.0.
- **Database**: PostgreSQL (Managed).
- **AI/ML**: Scikit-Learn, PyTorch, XGBoost, LightGBM.
- **Data Source**: yFinance / Angel One SmartAPI integration.

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL Instance

### Backend Setup
1. Navigate to backend: `cd backend`
2. Create virtual environment: `python -m venv venv`
3. Activate venv: `source venv/bin/activate` (Linux) or `.\venv\Scripts\activate` (Windows)
4. Install dependencies: `pip install -r requirements.txt`
5. Configure `.env` (use `.env.example` as guide)
6. Start server: `uvicorn main:app --reload`

### Frontend Setup
1. Navigate to frontend: `cd frontend`
2. Install dependencies: `npm install`
3. Start dev server: `npm run dev`

## 📈 Roadmap (V2)
- [ ] **Paper Trading**: Virtual portfolio matrix for risk-free testing.
- [ ] **Backtesting Engine**: Historical performance analysis for all AI signals.
- [ ] **Sentiment Analysis**: Real-time news and social media mood tracking.
- [ ] **Mobile PWA**: Institutional-grade experience on modern mobile devices.

## 🛡️ Security & Integrity
- JWT-based authentication.
- AES encrypted data pipelines.
- Robust `.gitignore` configuration for credential security.

---
**Disclaimer**: *TradeIQ is an educational and analytical tool. Always verify with a SEBI-registered advisor before making real-market investments.*

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import xgboost as xgb
import lightgbm as lgb
import torch
import torch.nn as nn
from typing import Dict, Tuple


class LSTMPredictor(nn.Module):
    def __init__(self, input_dim, hidden_dim, num_layers, output_dim):
        super(LSTMPredictor, self).__init__()
        self.hidden_dim = hidden_dim
        self.num_layers = num_layers
        self.lstm = nn.LSTM(input_dim, hidden_dim, num_layers, batch_first=True)
        self.fc = nn.Linear(hidden_dim, output_dim)
        self.sigmoid = nn.Sigmoid()

    def forward(self, x):
        h0 = torch.zeros(self.num_layers, x.size(0), self.hidden_dim).requires_grad_()
        c0 = torch.zeros(self.num_layers, x.size(0), self.hidden_dim).requires_grad_()
        out, (hn, cn) = self.lstm(x, (h0.detach(), c0.detach()))
        out = self.fc(out[:, -1, :]) 
        return self.sigmoid(out)


class AIEngine:
    def __init__(self):
        self.rf_model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.xgb_model = xgb.XGBClassifier(use_label_encoder=False, eval_metric='logloss')
        self.lgb_model = lgb.LGBMClassifier()
        # Initialize an empty LSTM instance for shape definitions later
        self.lstm_model = None 

    def train_models(self, X_train: pd.DataFrame, y_train: pd.Series):
        """Train traditional ML models"""
        # Fill NaNs for basic sklearn/xgb
        X_train = X_train.fillna(0)
        self.rf_model.fit(X_train, y_train)
        self.xgb_model.fit(X_train, y_train)
        self.lgb_model.fit(X_train, y_train)
        
        # Train LSTM (mocked/simplified for this template)
        input_dim = X_train.shape[1]
        self.lstm_model = LSTMPredictor(input_dim=input_dim, hidden_dim=32, num_layers=2, output_dim=1)
        # Assuming training loop here for LSTM ...
        
    def predict_probabilities(self, X_latest: pd.DataFrame) -> Dict[str, float]:
        """
        Predict probability of price going UP for the latest data point
        """
        X_latest = X_latest.fillna(0)
        
        # XGBoost Prediction (0.40 weight)
        xgb_prob = self.xgb_model.predict_proba(X_latest)[0][1]
        
        # Random Forest Prediction (0.25 weight)
        rf_prob = self.rf_model.predict_proba(X_latest)[0][1]
        
        # LSTM Prediction (0.35 weight)
        # Convert X_latest to tensor [batch, seq_len, features]
        # Here we mock sequence length = 1 for simplicity
        if self.lstm_model is None:
            raise RuntimeError("LSTM model has not been trained yet. Call train_models() first.")
        x_tensor = torch.tensor(X_latest.values, dtype=torch.float32).unsqueeze(1)
        with torch.no_grad():
            self.lstm_model.eval()
            lstm_prob = self.lstm_model(x_tensor).item()
            
        # Ensemble formula: 0.40 × XGBoost + 0.35 × LSTM + 0.25 × RandomForest
        final_prob_up = (0.40 * xgb_prob) + (0.35 * lstm_prob) + (0.25 * rf_prob)
        final_prob_down = 1.0 - final_prob_up
        
        return {
            "probability_up": float(final_prob_up),
            "probability_down": float(final_prob_down),
            "xgb_prob": float(xgb_prob),
            "rf_prob": float(rf_prob),
            "lstm_prob": float(lstm_prob)
        }


if __name__ == "__main__":
    # Test execution
    print("AI Engine module loaded successfully.")

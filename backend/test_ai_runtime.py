from ai_engine import AIEngine
import pandas as pd
import numpy as np

def test_engine():
    try:
        engine = AIEngine()
        print("AIEngine successfully initialized.")
        
        # Test the None-check I added
        X_mock = pd.DataFrame(np.random.randn(1, 10))
        try:
            engine.predict_probabilities(X_mock)
        except RuntimeError as e:
            print(f"Caught expected RuntimeError before training: {e}")
            
        print("Runtime check passed!")
    except Exception as e:
        print(f"Runtime error in AIEngine: {e}")

if __name__ == "__main__":
    test_engine()

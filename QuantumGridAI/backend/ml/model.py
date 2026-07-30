import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_absolute_error, mean_squared_error, mean_absolute_percentage_error
import joblib
import os

MODEL_DIR = os.path.join(os.path.dirname(__file__), "saved_models")
os.makedirs(MODEL_DIR, exist_ok=True)

SCALER_PATH = os.path.join(MODEL_DIR, "scaler.pkl")
FEATURE_SCALER_PATH = os.path.join(MODEL_DIR, "feature_scaler.pkl")


def compute_metrics(y_true, y_pred):
    mae = mean_absolute_error(y_true, y_pred)
    rmse = np.sqrt(mean_squared_error(y_true, y_pred))
    mape = mean_absolute_percentage_error(y_true, y_pred) * 100
    accuracy = max(0, 100 - mape)
    return {
        "mae": round(float(mae), 3),
        "rmse": round(float(rmse), 3),
        "mape": round(float(mape), 3),
        "accuracy": round(float(accuracy), 2),
    }


def generate_synthetic_data(n_samples=1000):
    np.random.seed(42)
    data = {
        "temperature": np.random.uniform(10, 40, n_samples),
        "humidity": np.random.uniform(30, 90, n_samples),
        "solar_generation": np.random.uniform(0, 500, n_samples),
        "ev_charging": np.random.uniform(0, 150, n_samples),
        "previous_demand": np.random.uniform(500, 3000, n_samples),
        "hour": np.random.randint(0, 24, n_samples),
        "is_weekend": np.random.randint(0, 2, n_samples),
        "demand": np.zeros(n_samples),
    }
    df = pd.DataFrame(data)

    base_demand = (
        1000
        + 50 * np.sin(2 * np.pi * df["hour"] / 24)
        + 30 * np.sin(4 * np.pi * df["hour"] / 24)
        + 8 * (df["temperature"] - 25)
        + 3 * df["humidity"]
        + 0.5 * df["solar_generation"]
        + 2.5 * df["ev_charging"]
        + 0.6 * df["previous_demand"]
        + 200 * df["is_weekend"]
        + np.random.normal(0, 50, n_samples)
    )
    df["demand"] = np.maximum(base_demand, 100)

    return df


class LSTMModel:
    def __init__(self, sequence_length=24):
        self.sequence_length = sequence_length
        self.model = None
        self.feature_scaler = MinMaxScaler()
        self.target_scaler = MinMaxScaler()
        self._build_model()

    def _build_model(self):
        try:
            from tensorflow.keras.models import Sequential
            from tensorflow.keras.layers import LSTM, Dense, Dropout

            model = Sequential([
                LSTM(64, return_sequences=True, input_shape=(self.sequence_length, 7)),
                Dropout(0.2),
                LSTM(32, return_sequences=False),
                Dropout(0.2),
                Dense(16, activation="relu"),
                Dense(1),
            ])
            model.compile(optimizer="adam", loss="mse", metrics=["mae"])
            self.model = model
        except ImportError:
            self.model = None

    def prepare_data(self, df, feature_cols=None):
        if feature_cols is None:
            feature_cols = ["temperature", "humidity", "solar_generation", "ev_charging", "previous_demand", "hour", "is_weekend"]

        data = df[feature_cols].values
        target = df["demand"].values.reshape(-1, 1)

        data_scaled = self.feature_scaler.fit_transform(data)
        target_scaled = self.target_scaler.fit_transform(target)

        X, y = [], []
        for i in range(self.sequence_length, len(data_scaled)):
            X.append(data_scaled[i - self.sequence_length : i])
            y.append(target_scaled[i])

        return np.array(X), np.array(y).flatten()

    def train(self, df, epochs=10, batch_size=32, validation_split=0.2):
        if self.model is None or df.empty:
            return {"mae": 0, "rmse": 0, "mape": 0, "accuracy": 0}

        X, y = self.prepare_data(df)
        if len(X) == 0:
            return {"mae": 0, "rmse": 0, "mape": 0, "accuracy": 0}

        split = int(len(X) * (1 - validation_split))
        X_train, X_test = X[:split], X[split:]
        y_train, y_test = y[:split], y[split:]

        self.model.fit(X_train, y_train, epochs=epochs, batch_size=batch_size, validation_split=0.1, verbose=0)

        y_pred = self.model.predict(X_test, verbose=0)

        y_test_inv = self.target_scaler.inverse_transform(y_test.reshape(-1, 1)).flatten()
        y_pred_inv = self.target_scaler.inverse_transform(y_pred).flatten()

        metrics = compute_metrics(y_test_inv, y_pred_inv)
        return metrics

    def predict(self, features):
        if self.model is None:
            return None
        try:
            features_2d = np.array(features).reshape(1, -1)
            features_scaled = self.feature_scaler.transform(features_2d)

            features_sequence = np.repeat(features_scaled, self.sequence_length, axis=0)
            features_reshaped = features_sequence.reshape(1, self.sequence_length, -1)

            pred_scaled = self.model.predict(features_reshaped, verbose=0)
            pred = self.target_scaler.inverse_transform(pred_scaled)[0][0]
            return float(pred)
        except Exception:
            return None

    def save(self, path=None):
        if path is None:
            path = os.path.join(MODEL_DIR, "lstm_model.keras")
        if self.model:
            self.model.save(path)
        joblib.dump(self.feature_scaler, FEATURE_SCALER_PATH)
        joblib.dump(self.target_scaler, SCALER_PATH)

    def load(self, path=None):
        if path is None:
            path = os.path.join(MODEL_DIR, "lstm_model.keras")
        try:
            from tensorflow.keras.models import load_model
            self.model = load_model(path)
            self.feature_scaler = joblib.load(FEATURE_SCALER_PATH)
            self.target_scaler = joblib.load(SCALER_PATH)
            return True
        except Exception:
            return False


model_instance = LSTMModel()

try:
    df = generate_synthetic_data(500)
    metrics = model_instance.train(df, epochs=5)
    model_instance.save()
except Exception:
    pass

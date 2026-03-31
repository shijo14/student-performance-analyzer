import numpy as np
import pandas as pd
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, GRU, Dense, Dropout, BatchNormalization, Conv1D, Flatten, MaxPooling1D
from tensorflow.keras.callbacks import EarlyStopping
from sklearn.preprocessing import MinMaxScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
import pickle
import json
import os
import time

def generate_data(num_students=800):
    np.random.seed(42)
    rows = []
    for _ in range(num_students):
        base = np.random.uniform(0.2, 1.0)
        attendance   = float(np.clip(np.random.uniform(40, 100) * base + np.random.normal(0, 5), 0, 100))
        study_hours  = float(np.clip(np.random.uniform(1, 60) * base + np.random.normal(0, 3), 1, 60))
        prev_score   = float(np.clip(np.random.uniform(30, 100) * base + np.random.normal(0, 8), 0, 100))
        assignment   = float(np.clip(np.random.uniform(30, 100) * base + np.random.normal(0, 5), 0, 100))
        target = (attendance * 0.3 + study_hours * 0.5 + prev_score * 0.9 + assignment * 0.6)
        target = float(np.clip(target / 2.3 + np.random.normal(0, 4), 0, 100))
        rows.append([attendance, study_hours, prev_score, assignment, target])
    return pd.DataFrame(rows, columns=['Attendance', 'Study_Hours', 'Prev_Score', 'Assignment', 'Final_Target'])

def load_data():
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    csv_path = os.path.join(BASE_DIR, 'student_data.csv')
    if os.path.exists(csv_path):
        user_df = pd.read_csv(csv_path)
        if user_df['Final_Target'].max() <= 1:
            user_df['Final_Target'] = user_df['Final_Target'] * 100
        synth_df = generate_data(800)
        df = pd.concat([user_df, synth_df], ignore_index=True)
    else:
        df = generate_data(800)
    
    X = df[['Attendance', 'Study_Hours', 'Prev_Score', 'Assignment']].values
    y = df['Final_Target'].values
    
    scaler = MinMaxScaler()
    X_scaled = scaler.fit_transform(X)
    
    y_scaler = MinMaxScaler()
    y_scaled = y_scaler.fit_transform(y.reshape(-1, 1)).flatten()
    
    X_train, X_test, y_train, y_test = train_test_split(X_scaled, y_scaled, test_size=0.2, random_state=42)
    return X_train, X_test, y_train, y_test, y_scaler

def evaluate_model(model, X_test, y_test, y_scaler):
    y_pred_scaled = model.predict(X_test, verbose=0).flatten()
    y_pred = y_scaler.inverse_transform(y_pred_scaled.reshape(-1, 1)).flatten()
    y_true = y_scaler.inverse_transform(y_test.reshape(-1, 1)).flatten()
    
    mse = mean_squared_error(y_true, y_pred)
    rmse = np.sqrt(mse)
    mae = mean_absolute_error(y_true, y_pred)
    r2 = r2_score(y_true, y_pred)
    accuracy = max(0, (1 - mae / 100) * 100)  # percentage-based accuracy proxy
    
    return {
        'mse': round(float(mse), 2),
        'rmse': round(float(rmse), 2),
        'mae': round(float(mae), 2),
        'r2': round(float(r2), 4),
        'accuracy': round(float(accuracy), 1),
    }

def build_lstm(input_shape):
    model = Sequential([
        LSTM(64, return_sequences=True, input_shape=input_shape),
        Dropout(0.3),
        LSTM(32),
        BatchNormalization(),
        Dropout(0.3),
        Dense(16, activation='relu'),
        Dense(1)
    ])
    model.compile(optimizer='adam', loss='mse', metrics=['mae'])
    return model

def build_gru(input_shape):
    model = Sequential([
        GRU(64, return_sequences=True, input_shape=input_shape),
        Dropout(0.3),
        GRU(32),
        BatchNormalization(),
        Dropout(0.3),
        Dense(16, activation='relu'),
        Dense(1)
    ])
    model.compile(optimizer='adam', loss='mse', metrics=['mae'])
    return model

def build_cnn(input_shape):
    model = Sequential([
        Conv1D(64, kernel_size=1, activation='relu', input_shape=input_shape),
        BatchNormalization(),
        Dropout(0.3),
        Conv1D(32, kernel_size=1, activation='relu'),
        Flatten(),
        Dense(32, activation='relu'),
        Dropout(0.3),
        Dense(16, activation='relu'),
        Dense(1)
    ])
    model.compile(optimizer='adam', loss='mse', metrics=['mae'])
    return model

def build_dense(num_features):
    model = Sequential([
        Dense(128, activation='relu', input_shape=(num_features,)),
        BatchNormalization(),
        Dropout(0.3),
        Dense(64, activation='relu'),
        Dropout(0.3),
        Dense(32, activation='relu'),
        Dense(16, activation='relu'),
        Dense(1)
    ])
    model.compile(optimizer='adam', loss='mse', metrics=['mae'])
    return model

def compare_models():
    print("Loading data...")
    X_train, X_test, y_train, y_test, y_scaler = load_data()
    
    # Reshape for sequence models (seq_len=1)
    X_train_seq = X_train.reshape(-1, 1, 4)
    X_test_seq = X_test.reshape(-1, 1, 4)
    
    early_stop = EarlyStopping(monitor='val_loss', patience=10, restore_best_weights=True)
    
    models_config = [
        {
            'name': 'LSTM',
            'desc': 'Long Short-Term Memory — captures sequential temporal patterns in student data',
            'build_fn': lambda: build_lstm((1, 4)),
            'X_train': X_train_seq, 'X_test': X_test_seq,
            'color': '#6366f1', 'icon': 'brain',
        },
        {
            'name': 'GRU',
            'desc': 'Gated Recurrent Unit — lighter alternative to LSTM with comparable performance',
            'build_fn': lambda: build_gru((1, 4)),
            'X_train': X_train_seq, 'X_test': X_test_seq,
            'color': '#10b981', 'icon': 'cpu',
        },
        {
            'name': 'CNN-1D',
            'desc': '1D Convolutional Neural Network — detects local feature patterns in metrics',
            'build_fn': lambda: build_cnn((1, 4)),
            'X_train': X_train_seq, 'X_test': X_test_seq,
            'color': '#f59e0b', 'icon': 'layers',
        },
        {
            'name': 'Dense MLP',
            'desc': 'Multi-Layer Perceptron — classic deep feedforward network baseline',
            'build_fn': lambda: build_dense(4),
            'X_train': X_train, 'X_test': X_test,
            'color': '#ec4899', 'icon': 'network',
        },
    ]
    
    results = []
    epoch_histories = {}
    
    for cfg in models_config:
        print(f"\n{'='*50}")
        print(f"Training {cfg['name']}...")
        print(f"{'='*50}")
        
        model = cfg['build_fn']()
        start = time.time()
        
        history = model.fit(
            cfg['X_train'], y_train,
            epochs=100, batch_size=32,
            validation_split=0.15,
            callbacks=[early_stop],
            verbose=1
        )
        
        train_time = round(time.time() - start, 1)
        metrics = evaluate_model(model, cfg['X_test'], y_test, y_scaler)
        metrics['name'] = cfg['name']
        metrics['desc'] = cfg['desc']
        metrics['color'] = cfg['color']
        metrics['icon'] = cfg['icon']
        metrics['train_time'] = train_time
        metrics['epochs_trained'] = len(history.history['loss'])
        metrics['params'] = model.count_params()
        
        results.append(metrics)
        
        # Save training history for loss curves
        epoch_histories[cfg['name']] = {
            'loss': [round(float(v), 4) for v in history.history['loss']],
            'val_loss': [round(float(v), 4) for v in history.history['val_loss']],
        }
        
        print(f"  -> Accuracy: {metrics['accuracy']}% | R²: {metrics['r2']} | MAE: {metrics['mae']} | Time: {train_time}s")
    
    # Save results as JSON
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    output = {
        'models': results,
        'epoch_histories': epoch_histories,
        'dataset_size': len(X_train) + len(X_test),
        'test_size': len(X_test),
    }
    
    out_path = os.path.join(BASE_DIR, 'models', 'comparison_results.json')
    with open(out_path, 'w') as f:
        json.dump(output, f, indent=2)
    
    print(f"\n{'='*50}")
    print(f"Results saved to {out_path}")
    print(f"{'='*50}")
    
    # Print summary table
    print(f"\n{'Model':<12} {'Accuracy':>10} {'R²':>8} {'MAE':>8} {'RMSE':>8} {'Time':>8}")
    print('-' * 56)
    for r in sorted(results, key=lambda x: -x['accuracy']):
        print(f"{r['name']:<12} {r['accuracy']:>9.1f}% {r['r2']:>8.4f} {r['mae']:>8.2f} {r['rmse']:>8.2f} {r['train_time']:>7.1f}s")

if __name__ == '__main__':
    compare_models()

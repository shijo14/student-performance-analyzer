import numpy as np
import pandas as pd
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout, BatchNormalization
from tensorflow.keras.callbacks import EarlyStopping
from sklearn.preprocessing import MinMaxScaler
from sklearn.model_selection import train_test_split
import pickle
import os

def generate_data(num_students=800):
    """
    Generate realistic student performance data.
    Features: Attendance(0-100%), Study_Hours(1-60/week), Prev_Score(0-100), Assignment(0-100)
    Target: Continuous score 0-100
    """
    np.random.seed(42)
    rows = []
    
    for _ in range(num_students):
        base = np.random.uniform(0.2, 1.0)  # student ability

        attendance   = float(np.clip(np.random.uniform(40, 100) * base + np.random.normal(0, 5), 0, 100))
        study_hours  = float(np.clip(np.random.uniform(1, 60) * base + np.random.normal(0, 3), 1, 60))
        prev_score   = float(np.clip(np.random.uniform(30, 100) * base + np.random.normal(0, 8), 0, 100))
        assignment   = float(np.clip(np.random.uniform(30, 100) * base + np.random.normal(0, 5), 0, 100))

        # Target: weighted combination + noise
        target = (attendance * 0.3 + study_hours * 0.5 + prev_score * 0.9 + assignment * 0.6)
        target = float(np.clip(target / 2.3 + np.random.normal(0, 4), 0, 100))

        rows.append([attendance, study_hours, prev_score, assignment, target])

    df = pd.DataFrame(rows, columns=['Attendance', 'Study_Hours', 'Prev_Score', 'Assignment', 'Final_Target'])
    return df

def train_lstm():
    # Try loading user CSV first, else generate
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    csv_path = os.path.join(BASE_DIR, 'student_data.csv')
    
    if os.path.exists(csv_path):
        user_df = pd.read_csv(csv_path)
        # Map binary 0/1 target to 0/100
        if user_df['Final_Target'].max() <= 1:
            user_df['Final_Target'] = user_df['Final_Target'] * 100
        print(f"Loaded {len(user_df)} rows from student_data.csv")
        # Augment with synthetic data for generalization
        synth_df = generate_data(800)
        df = pd.concat([user_df, synth_df], ignore_index=True)
        print(f"Augmented to {len(df)} total rows for training.")
    else:
        df = generate_data(800)
        print("No CSV found, using synthetic data.")

    features = ['Attendance', 'Study_Hours', 'Prev_Score', 'Assignment']
    target   = 'Final_Target'
    
    X = df[features].values
    y = df[target].values
    
    # Scale features
    scaler = MinMaxScaler()
    X_scaled = scaler.fit_transform(X)
    
    # Scale target
    y_scaler = MinMaxScaler()
    y_scaled = y_scaler.fit_transform(y.reshape(-1, 1))
    
    # Reshape for LSTM: (n_samples, sequence_length=1, features=4)
    X_scaled = X_scaled.reshape(-1, 1, 4)
    
    # Train/val split
    X_train, X_val, y_train, y_val = train_test_split(X_scaled, y_scaled, test_size=0.15, random_state=42)
    
    # LSTM model
    model = Sequential([
        LSTM(64, return_sequences=True, input_shape=(1, 4)),
        Dropout(0.3),
        LSTM(32),
        BatchNormalization(),
        Dropout(0.3),
        Dense(16, activation='relu'),
        Dense(1)
    ])
    
    model.compile(optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
                  loss='mse', metrics=['mae'])
    
    early_stop = EarlyStopping(monitor='val_loss', patience=15, restore_best_weights=True)
    
    print(f"Training LSTM model...")
    model.fit(X_train, y_train,
              epochs=200, batch_size=32,
              validation_data=(X_val, y_val),
              callbacks=[early_stop],
              verbose=1)
    
    # Save
    SAVE_DIR = os.path.join(BASE_DIR, 'models')
    os.makedirs(SAVE_DIR, exist_ok=True)
    
    model.save(os.path.join(SAVE_DIR, 'student_lstm_model.keras'))
    with open(os.path.join(SAVE_DIR, 'scaler.pkl'), 'wb') as f:
        pickle.dump(scaler, f)
    with open(os.path.join(SAVE_DIR, 'y_scaler.pkl'), 'wb') as f:
        pickle.dump(y_scaler, f)
        
    print(f"Model and scalers saved to '{SAVE_DIR}'.")

if __name__ == "__main__":
    train_lstm()

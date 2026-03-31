from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import timedelta
import numpy as np
import tensorflow as tf
import pickle
import os

from database import engine, Base, SessionLocal, User, Prediction
from auth import (
    get_db, get_password_hash, verify_password, 
    create_access_token, get_current_user, get_current_admin,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

# Initialize Database
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Student Performance Analyzer API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load ML Model (if exists)
# Use absolute paths locally to avoid directory confusion
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "..", "ml_model", "models", "student_lstm_model.keras")
SCALER_PATH = os.path.join(BASE_DIR, "..", "ml_model", "models", "scaler.pkl")
Y_SCALER_PATH = os.path.join(BASE_DIR, "..", "ml_model", "models", "y_scaler.pkl")

model = None
scaler = None
y_scaler = None

def load_ml_resources():
    global model, scaler, y_scaler
    print(f"DEBUG: Looking for model at: {os.path.abspath(MODEL_PATH)}")
    if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH):
        try:
            model = tf.keras.models.load_model(MODEL_PATH)
            with open(SCALER_PATH, 'rb') as f:
                scaler = pickle.load(f)
            with open(Y_SCALER_PATH, 'rb') as f:
                y_scaler = pickle.load(f)
            print(">>> SUCCESS: ML model and scalers loaded from absolute paths.")
        except Exception as e:
            print(f">>> ERROR: Failed to load ML resources: {e}")
    else:
        print(">>> WARNING: ML Model or scalers not found on disk at the specified level.")

# Call explicitly on module load to ensure variables are set
load_ml_resources()

# Try to load on startup as well (safety)
@app.on_event("startup")
async def startup_event():
    if model is None:
        load_ml_resources()
    # Seed Admin User if not exists
    db = SessionLocal()
    admin_user = db.query(User).filter(User.email == "admin@example.com").first()
    if not admin_user:
        hashed_pw = get_password_hash("admin123")
        admin = User(
            email="admin@example.com",
            hashed_password=hashed_pw,
            full_name="System Admin",
            role="admin"
        )
        db.add(admin)
        db.commit()
    db.close()

# --- Auth Endpoints ---

@app.post("/signup")
async def signup(user_data: dict, db: Session = Depends(get_db)):
    # Simple check for existing email
    existing_user = db.query(User).filter(User.email == user_data["email"]).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_pw = get_password_hash(user_data["password"])
    new_user = User(
        email=user_data["email"],
        hashed_password=hashed_pw,
        full_name=user_data.get("full_name", ""),
        role="student"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"message": "User created successfully"}

@app.post("/login")
async def login(form_data: dict, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data["email"]).first()
    if not user or not verify_password(form_data["password"], user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {
        "access_token": access_token, 
        "token_type": "bearer", 
        "user": {"email": user.email, "role": user.role, "full_name": user.full_name}
    }

# --- Core Performance Prediction Endpoints ---

@app.post("/predict")
async def predict_performance(data: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    global model, scaler, y_scaler
    # If model is not loaded (e.g. startup failed), try one last time
    if model is None or scaler is None:
        load_ml_resources()
        if model is None:
            raise HTTPException(status_code=503, detail="Model not initialized yet. Please check backend logs.")

    try:
        # Example input data: list of 4 performance snapshots
        raw_history = np.array(data['history'])
        
        # Average all semesters so every field on the form affects the result
        avg_semester = np.mean(raw_history, axis=0)  # shape (4,)
        
        # Prepare for scaler
        history_reshaped = avg_semester.reshape(1, 4)
        history_scaled = scaler.transform(history_reshaped)
        
        # Reshape for LSTM: (1, sequence_length=1, features=4)
        input_data = history_scaled.reshape(1, 1, 4)
        
        # Inference
        prediction_scaled = model.predict(input_data)
        
        # Inverse transform to get actual score
        predicted_score = y_scaler.inverse_transform(prediction_scaled)[0][0]
        
        # Clamp to valid range [0, 100]
        predicted_score = float(np.clip(predicted_score, 0, 100))
        
        # Determine Status
        status = "Pass" if predicted_score >= 50 else "Fail"
        
        # Save Prediction Record
        # Calculated averages for record keeping
        avg_metrics = np.mean(raw_history, axis=0)
        
        new_record = Prediction(
            student_id=current_user.id,
            attendance_avg=float(avg_metrics[0]),
            study_hours_avg=float(avg_metrics[1]),
            prev_exam_avg=float(avg_metrics[2]),
            assignment_avg=float(avg_metrics[3]),
            predicted_score=float(predicted_score),
            predicted_status=status
        )
        db.add(new_record)
        db.commit()
        
        return {
            "predicted_score": float(predicted_score),
            "predicted_status": status
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- Admin Analytics Endpoints ---

@app.get("/admin/dashboard")
async def get_admin_dashboard(current_admin: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    total_students = db.query(User).filter(User.role == "student").count()
    all_predictions = db.query(Prediction).all()
    
    # Calculate simple trends / insights
    avg_score = 0
    if all_predictions:
        avg_score = sum(p.predicted_score for p in all_predictions) / len(all_predictions)
    
    # Return basic analytics
    return {
        "total_students": total_students,
        "total_predictions": len(all_predictions),
        "average_predicted_score": avg_score,
        "recent_predictions": [
            {
                "email": p.student.email if p.student else "N/A",
                "score": p.predicted_score,
                "status": p.predicted_status
            } for p in all_predictions[-10:] # Last 10
        ]
    }

# --- Model Comparison Endpoint ---

@app.get("/api/model-comparison")
async def get_model_comparison():
    import json
    comparison_path = os.path.join(BASE_DIR, "..", "ml_model", "models", "comparison_results.json")
    if not os.path.exists(comparison_path):
        raise HTTPException(status_code=404, detail="Model comparison not run yet. Run compare_models.py first.")
    with open(comparison_path, 'r') as f:
        data = json.load(f)
    return data

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

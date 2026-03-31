from sqlalchemy import create_engine, Column, Integer, String, Float, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship

SQLALCHEMY_DATABASE_URL = "sqlite:///./student_performance.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    role = Column(String, default="student") # student, admin
    
    predictions = relationship("Prediction", back_populates="student")

class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"))
    
    # Input features (last 4 semesters)
    attendance_avg = Column(Float)
    study_hours_avg = Column(Float)
    assignment_avg = Column(Float)
    prev_exam_avg = Column(Float)
    
    # Prediction result
    predicted_score = Column(Float)
    predicted_status = Column(String) # Pass/Fail
    timestamp = Column(String) # Simple timestamp for now
    
    student = relationship("User", back_populates="predictions")

def init_db():
    Base.metadata.create_all(bind=engine)

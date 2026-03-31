<<<<<<< HEAD
# Student Performance Analyzer (SDG 4: Quality Education)

An intelligent full-stack system designed to predict student academic performance using Deep Learning (LSTM) to support **SDG 4: Quality Education**.

## Features

- **LSTM Deep Learning Model**: Sequential analysis of student history (4 semesters).
- **Modern Dashboard**: Role-based access for Students and Admins.
- **SDG 4 Integration**: Targeted early intervention for academic success.
- **Dark/Light Mode**: Premium UI toggle.
- **Deployment Ready**: Fully containerized with Docker.

---

## Prerequisites

- [Docker](https://www.docker.com/) & [Docker Compose](https://docs.docker.com/compose/)
- [Python 3.10+](https://www.python.org/) (for local model training)

---

## ⚡ Quick Start (Docker)

1. **Clone & Explore**:
   Ensure you're in the project root.

2. **Generate the ML Model**:
   *The backend requires the pre-trained model and scalers.*
   ```bash
   cd ml_model
   pip install -r requirements.txt
   python train_lstm.py
   ```
   *This will create the `models/` directory with `student_lstm_model.h5`, `scaler.pkl`, and `y_scaler.pkl`.*

3. **Launch the Application**:
   ```bash
   # Back to root
   cd ..
   docker-compose up --build
   ```

4. **Access the App**:
   - **Frontend**: [http://localhost:80](http://localhost:80)
   - **Backend API**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🔑 Default Accounts

- **Admin Account**:
  - **Email**: `admin@example.com`
  - **Password**: `admin123`

---

## 🏗️ Project Structure

- `frontend/`: React + Vite application (Vanilla CSS).
- `backend/`: FastAPI + SQLAlchemy (SQLite).
- `ml_model/`: LSTM training and synthetic data generation scripts.
- `docker-compose.yml`: Multi-container orchestration.

---

## 💡 How it Supports SDG 4
By using an LSTM model to analyze sequential academic data, educators can:
- **Identify weak students early**: Before failure occurs.
- **Improve academic outcomes**: Provide tailored mentorship.
- **Reduce dropout rates**: Ensure inclusive and equitable quality education.
=======
# student-performance-analyzer
>>>>>>> 99c1ed1102f0bddec13a73a4ce557e8110fd5236

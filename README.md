# AutovalueKenya 🚗💰

**Real-Time Vehicle Price Estimator for the Kenyan Market.**

AutovalueKenya is a full-stack web application that leverages machine learning to estimate the market value of used cars in Kenya. Built with a **FastAPI** backend serving an **XGBoost** model and a **Node.js/Express** frontend with a premium "Glassmorphism" UI.

![Project Banner](https://via.placeholder.com/1200x400?text=AutovalueKenya+Dashboard) 
*(Replace with actual screenshot)*

## 🚀 Features

-   **Accurate Estimations**: Uses an XGBoost regression model trained on real Kenyan market data.
-   **Interactive UI**: Dynamic dropdowns for Make, Model, and other specifications.
-   **Admin Dashboard**: Password-protected dashboard (`/admin`) with real-time charts and statistics.
-   **Responsive Design**: Modern, glassmorphism-inspired interface that works on all devices.
-   **Dark/Light Mode**: User-preference aware theme toggle.

## 🛠️ Tech Stack

### Backend
-   **Framework**: FastAPI (Python)
-   **ML Model**: XGBoost (Scikit-Learn compatible)
-   **Data Processing**: Pandas, Joblib

### Frontend
-   **Server**: Node.js (Express)
-   **Styling**: Vanilla CSS (Glassmorphism, CSS Variables)
-   **Visualization**: Chart.js

## 📂 Project Structure

```
Car_Prediction/
├── backend/                # FastAPI Backend
│   ├── main.py             # API Endpoints
│   ├── model_loader.py     # Model inference logic
│   ├── requirements.txt    # Python dependencies
│   └── car_price_xgb_model.joblib # Trained ML Model
│
├── frontend/               # Node.js Frontend
│   ├── public/             # Static Assets (HTML, CSS, JS)
│   ├── server.js           # Express Server
│   └── package.json        # Node dependencies
│
└── README.md               # Project Documentation
```

## 🏁 Getting Started

### Prerequisites
-   **Python 3.8+**
-   **Node.js 14+** & **npm**

### 1. Backend Setup (Python)

Navigate to the backend directory and install dependencies:

```bash
cd backend
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
python -m uvicorn main:app --reload --port 8000
```
*The backend API will be available at `http://localhost:8000`*

### 2. Frontend Setup (Node.js)

Open a new terminal, navigate to the frontend directory, and install dependencies:

```bash
cd frontend
npm install
```

Start the Express server:

```bash
node server.js
```
*The application will be accessible at `http://localhost:3000`*

## 📖 Usage

1.  **Home**: Click "Start Estimation" to begin.
2.  **Estimator**: Select your vehicle's Make, Model, Year, Engine Capacity, Transmission, and Origin. Click "Get Estimate".
3.  **Admin**: Navigate to `/admin` to view usage statistics.
    -   **Default Password**: `password1234`

## 🤝 Contributing

Contributions are welcome! Please fork the repository and submit a pull request.

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

## 💖 Credits

-   **Developer**: Austin Wangahu
-   **Data Source**: KaiandKaro.com

# 🛡️ Aegis v1.0 - AI Agent on Cronos

> **Cronos Hackathon Project:**
> An EIP-712 compliant AI Agent for automated portfolio management and strategy execution.

## 🌟 Features
- **AI-Driven Decisions**: Automated market analysis and trading signals.
- **Security First**: Full **EIP-712** typed data signature implementation.
- **Role-Based Access**: Separation of concerns between Agent (Executor) and Manager (Signer).
- **Audit Logs**: Transparent on-chain execution tracking.

## 🛠️ Project Structure
- `backend/`: Python/Flask server with AI logic & Web3 signer.
- `frontend/aegis-agency/`: React + Vite dashboard for portfolio monitoring.

## 🚀 Quick Start (Windows)

Simply double-click **`run_project.bat`** to start both services!

---

## ⚙️ Manual Installation

### Backend
```bash
cd backend
# Make sure you have your .env file ready
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

### Frontend
```bash
cd frontend/aegis-agency
npm install
npm run dev
```

## ⚠️ Requirements

Python 3.8+, Node.js 16+, MetaMask Wallet

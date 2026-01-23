# Aegis: AI-Driven DeFi Portfolio Manager 🛡️

This project implements an autonomous AI agent utilizing the **Permanent Portfolio Strategy** on Cronos Testnet.

## 🏗 Architecture
The project follows a modular enterprise architecture:
- **`src/core`**: Blockchain interactions, EIP-712 signing, and transaction building.
- **`src/agent`**: Cognitive logic using OpenAI GPT-4o.
- **`src/api`**: RESTful endpoints for Frontend integration.
- **`src/db`**: PostgreSQL persistence layer.

## 🚀 Setup & Run

1. **Clone the repo**
   ```bash
   git clone <your-repo-url>

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt

3. **Configure Environment**
   
   Copy .env.example to .env

   Fill in your Private Key and RPC URLs.

4. **Start the Agent**
   ```bash
   python run.py

Server will start at http://127.0.0.1:5000
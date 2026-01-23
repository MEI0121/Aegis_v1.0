import os
import json
import requests
from web3 import Web3
from web3.middleware import ExtraDataToPOAMiddleware
from dotenv import load_dotenv

load_dotenv()

# Cronos Testnet RPC
RPC_URL = "https://evm-t3.cronos.org"
w3 = Web3(Web3.HTTPProvider(RPC_URL))
w3.middleware_onion.inject(ExtraDataToPOAMiddleware, layer=0)

# Asset name mapping (according to contract: 0: WBTC, 1: vCRO, 2: PAXG, 3: USDC)
ASSET_NAMES = ["WBTC", "vCRO", "PAXG", "USDC"]

# Get strategy contract address from .env
STRATEGY_ADDRESS = os.environ.get("STRATEGY_ADDRESS")


def get_market_data():
    """
    AG-02: Read real on chain data (BTC price+strategy contract status)
    """
    print("👀 [AG-02] Connecting the real world with strategy contract...")

    data = {
        "btc_price": 0,
        "gas_price": 0,
        "agent_balance": 0,
        "portfolio": "N/A",
        "drift_info": {},
        "next_nonce": 0
    }

    # 1. Connect to RPC to read basic information
    if w3.is_connected():
        try:
            latest_block = w3.eth.get_block('latest')
            base_fee = latest_block['baseFeePerGas']
            data['gas_price'] = base_fee + w3.to_wei(2, 'gwei')

            my_address = os.environ.get("AGENT_ADDRESS")
            if my_address and STRATEGY_ADDRESS:
                checksum_addr = Web3.to_checksum_address(my_address)
                bal = w3.eth.get_balance(checksum_addr)
                data['agent_balance'] = float(w3.from_wei(bal, 'ether'))

                # --- Read contract status ---
                try:
                    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
                    abi_path = os.path.join(base_dir, "config", "strategy_abi.json")

                    with open(abi_path, "r", encoding="utf-8") as f:
                        abi = json.load(f)

                    contract = w3.eth.contract(address=STRATEGY_ADDRESS, abi=abi)

                    # A. Read Nonce (avoid signature replay)
                    nonce = contract.functions.nonces(checksum_addr).call()
                    data['next_nonce'] = nonce
                    print(f"🔢 Next Nonce on Chain: {nonce}")

                    # B. Read the position status
                    p_status = contract.functions.getPortfolioStatus().call()
                    total_value = p_status[0]
                    current_weights = p_status[2]

                    portfolio_desc = f"Total Value: ${total_value / 1e18:.2f}. "
                    for i, weight in enumerate(current_weights):
                        # The weight base is 10000 (2500=25%)
                        pct = weight / 100
                        portfolio_desc += f"{ASSET_NAMES[i]}: {pct}%; "

                    data['portfolio'] = portfolio_desc
                    print(f"📊 Position status: {portfolio_desc}")

                    # C. Read deviation degree
                    drift_res = contract.functions.getDrift().call()
                    drifts = drift_res[0]
                    needs_rebalance = drift_res[1]

                    drift_desc = f"Needs Rebalance: {needs_rebalance}. "
                    for i, d in enumerate(drifts):
                        drift_desc += f"{ASSET_NAMES[i]} Drift: {d / 100}%; "

                    data['drift_info'] = {
                        "desc": drift_desc,
                        "needs_rebalance": needs_rebalance
                    }
                    print(f"📉 Deviation state: {needs_rebalance}")

                except Exception as e:
                    print(f"⚠️ Failed to read contract data: {e}")
            else:
                print("⚠️ Missing AGENT-ADDRESS or STRATEGY-ADDRESS configuration")

        except Exception as e:
            print(f"⚠️ Read chain error: {e}")

    # 2. Read BTC external prices
    try:
        url = "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd"
        resp = requests.get(url, timeout=3)
        if resp.status_code == 200:
            data['btc_price'] = resp.json()['bitcoin']['usd']
    except:
        data['btc_price'] = 0

    return data
import os
import time
import json
from web3 import Web3
from dotenv import load_dotenv

load_dotenv()

# --- Configuration ---
DEX_ROUTER_ADDRESS = os.environ.get("DEX_ROUTER_ADDRESS")

# Token Address List
TOKENS = {
    "WBTC": "0x6d6ef91b89F0BE1198e14330d056177878CaA107",
    "vCRO": "0xCDD6F7443b19319Cfa8e563B22d63aF69DbbD205",
    "PAXG": "0x8ae00E35Db71452858A084555c09b1b0033b5E43",
    "USDC": "0xc01efAaF7C5C61bEbFAeb358E1161b537b8bC0e0"
}


def build_swap_calldata(w3, action_type, target_token_symbol, amount_float):
    """
    Constructing Real SwapXactTokensForTokens Trading Data
    :param action_type: "BUY" (USDC -> Token) or "SELL" (Token -> USDC)
    :param target_token_symbol: "WBTC", "vCRO", etc.
    :param amount_float: Transaction quantity (e.g. 0.01)
    """
    print(f"🛠️ [TxBuilder] Constructing transaction: {action_type} {amount_float} {target_token_symbol}...")

    # 1. Prepare ABI and contract
    try:
        base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        abi_path = os.path.join(base_dir, "config", "router_abi.json")
        with open(abi_path, "r", encoding="utf-8") as f:
            router_abi = json.load(f)

        if not DEX_ROUTER_ADDRESS:
            raise ValueError("DEX_ROUTER-ADDRESS not configured")

        clean_router_address = w3.to_checksum_address(DEX_ROUTER_ADDRESS.lower())

        router_contract = w3.eth.contract(address=clean_router_address, abi=router_abi)

        raw_target_token = TOKENS.get(target_token_symbol)
        raw_usdc = TOKENS["USDC"]

        if not raw_target_token:
            raise ValueError(f"Unknown token: {target_token_symbol}")

        target_token_addr = w3.to_checksum_address(raw_target_token.lower())
        usdc_addr = w3.to_checksum_address(raw_usdc.lower())

        # 2. Determine the precision of path and amount
        decimals = 18
        amount_wei = int(amount_float * (10 ** decimals))

        path = []
        if action_type == "BUY":
            # Buy: USDC -> Target
            path = [usdc_addr, target_token_addr]
        elif action_type == "SELL":
            # Sell: Target -> USDC
            path = [target_token_addr, usdc_addr]
        else:
            return b''  # HOLD or other situations, return empty

        # 3. Calculate sliding point (Optional: Set a minimum acquisition amount to prevent race)
        # To demonstrate stability, we will set it to 0 (accept any price), which is not acceptable in actual production environments!
        amount_out_min = 0

        # 4. Construct Calldata (encoded transaction)
        # function swapExactTokensForTokens(amountIn, amountOutMin, path, to, deadline)
        # Note: 'to' is the address of the Strategy contract (because it is a strategy contract for buying and selling, and the money needs to be returned to the strategy contract)
        strategy_addr = os.environ.get("STRATEGY_ADDRESS")
        deadline = int(time.time()) + 1800  # Effective for 30 minutes

        # 1. We need to give it a fictional context to prevent it from networking and calculating gas
        dummy_tx_params = {
            'from': strategy_addr,
            'gas': 200000,
            'gasPrice': 1000000000,
            'nonce': 0,
            'value': 0
        }

        # 2. Build trading partners
        tx_object = router_contract.functions.swapExactTokensForTokens(
            amount_wei,
            amount_out_min,
            path,
            strategy_addr,
            deadline
        ).build_transaction(dummy_tx_params)

        # 3. Extract hexadecimal data
        calldata = tx_object['data']

        print(f"✅ [TxBuilder] Calldata generated successfully: {calldata[:10]}...")
        return calldata

    except Exception as e:
        print(f"❌ [TxBuilder] construction failed: {e}")
        return b''  #Error returns empty to prevent program crashes
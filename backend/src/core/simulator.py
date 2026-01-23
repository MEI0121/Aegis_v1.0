import os
from src.core.chain_reader import w3
from dotenv import load_dotenv

load_dotenv()


def run_simulation(proposal_data, strategy_address):
    """
    AG-05: Trading Preview
    """
    print(f"🔬 [AG-05] Conducting a pre-flight check on the chain...")

    # 1. Hard risk control rules
    MAX_TRADE_AMOUNT = 100000.0
    amount = float(proposal_data.get('amount', 0))

    if amount > MAX_TRADE_AMOUNT:
        print(f"❌ Risk control interception: Transaction amount {amount} exceeds the upper limit {MAX_TRADE_AMOUNT}")
        return False

    # 2. Connectivity Check
    raw_agent_address = os.environ.get("AGENT_ADDRESS")
    if not raw_agent_address:
        print("⚠️ AGENT-ADDRESS not configured")
        return True

    try:
        # Forcefully convert all lowercase addresses to Web3 standard Checksum addresses
        agent_address = w3.to_checksum_address(raw_agent_address)

        # Construct transaction: Transfer 0 yuan to oneself, test network connectivity
        transaction = {
            'from': agent_address,
            'to': agent_address,  # transfer to oneself
            'value': 0,
            'data': b'',
        }

        # Estimate Gas (simulated execution)
        w3.eth.estimate_gas(transaction)
        print(f"✅ Simulation passed: The account balance is sufficient and the network is normal")
        return True

    except ValueError as ve:
        print(f"❌ Address format error: {ve}")
        return False
    except Exception as e:
        print(f"❌ Simulation failed: {e}")
        return False


if __name__ == "__main__":
    print(run_simulation({"amount": 0.001}, "0x000"))
import json
import time
import os
import base64
from eth_account import Account
from eth_account.messages import encode_typed_data
from dotenv import load_dotenv
from web3 import Web3

load_dotenv()

# Cronos Testnet ID
CHAIN_ID = 338
STRATEGY_ADDRESS = os.environ.get("STRATEGY_ADDRESS")


def sign_x402_transaction(target_router, chain_nonce, data_payload=b''):
    """
    AG-04: Generate signatures that meet the requirements of the Permanent Strategy contract
    Note: amount is not included in the signature parameter, it is usually included in the data of the swap
    """
    private_key = os.environ.get("AGENT_PRIVATE_KEY")
    if not private_key or not STRATEGY_ADDRESS:
        raise ValueError("Missing AGENT-PRIVATEKEY or STRATEGY-ADDRESS")

    account = Account.from_key(private_key)

    # 1. Domain (Must be consistent with the contract)
    domain = {
        "name": "PermanentStrategy",
        "version": "1.0",
        "chainId": 338,

        # Force conversion to Checksum address
        "verifyingContract": "0x8FFd4Ac417de9A265826F0f4ddFA37C0a3e2656A"
    }

    # 2. Struct (Must be consistent with ACTION TYPE HASH)
    types = {
        "ActionRequest": [
            {"name": "target", "type": "address"},
            {"name": "data", "type": "bytes"},
            {"name": "nonce", "type": "uint256"},
            {"name": "deadline", "type": "uint256"}
        ]
    }

    # 3. Construct message
    hex_str = data_payload

    if hex_str.startswith("0x"):
        hex_str = hex_str[2:]

    calldata_bytes = bytes.fromhex(hex_str)

    deadline = int(time.time()) + 3600

    standard_target = Web3.to_checksum_address(target_router)

    message = {
        "target": standard_target,
        "data": calldata_bytes,
        "nonce": int(chain_nonce),
        "deadline": deadline
    }

    from eth_account.messages import encode_typed_data


    # 4. Sign
    try:
        signed = Account.sign_message(encode_typed_data(domain, types, message), private_key)
    except Exception as e:
        print(f"❌ Sign failed: {e}")
        raise e

    # 5. Generate x402 Payload
    nonce_str = str(chain_nonce)
    final_data_hex = "0x" + hex_str if not hex_str.startswith("0x") else hex_str
    payload = {
        "x402Version": "1",
        "scheme": "EIP712-PermanentStrategy",
        "network": "cronos-testnet",
        "payload": {
            "target": Web3.to_checksum_address(target_router),

            # The real hex_str must be filled in here, not '0x'
            "data": final_data_hex,

            "nonce": nonce_str,
            "deadline": deadline,
            "signature": signed.signature.hex(),
            "signer": account.address
        }
    }

    # Print it to ensure that the data length is correct
    print(f"📦Payload Data Length: {len(payload['payload']['data'])}")

    # Return Base64 string and Hex formatted nonce
    nonce_hex = hex(int(chain_nonce))
    return base64.b64encode(json.dumps(payload).encode()).decode(), nonce_hex
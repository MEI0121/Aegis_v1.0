from flask import Flask, jsonify, request
from flask_cors import CORS, cross_origin
import os
import psycopg2.extras
from dotenv import load_dotenv
from src.agent.graph_definition import agent_workflow
from src.core.agent_signer import sign_x402_transaction
from src.core.tx_builder import build_swap_calldata
from src.core.chain_reader import w3, get_market_data
from src.db.db import save_proposal_to_draft, get_db_connection
from datetime import datetime
from decimal import Decimal

load_dotenv()
app = Flask(__name__)
CORS(app)

# Get strategy address
STRATEGY_ADDRESS = os.environ.get("STRATEGY_ADDRESS")


@app.route('/trigger', methods=['POST'])
def trigger():
    try:
        print("\n🚀 Received request, start Agent...")

        # 1. Start thinking
        result = agent_workflow.invoke(
            {"market_info": {}, "decision": None, "proposal": {}, "simulation_passed": False})

        # 2. Decision processing
        if result["simulation_passed"]:
            print("✍️ [AG-04] Constructing transaction and signing...")

            # Get data
            market_data = result.get("market_info", {})
            chain_nonce_int = market_data.get('next_nonce', 0)

            # Proposal Information
            action = result["decision"]  # "BUY" or "SELL"
            target_token = result["proposal"].get("target")  # "WBTC"
            target_amount = result["proposal"].get("amount", 0)

            # Constructing Real Calldata
            real_calldata = build_swap_calldata(w3, action, target_token, target_amount)

            # Get Router Address
            target_router = os.environ.get("DEX_ROUTER_ADDRESS")

            # Sign
            sig, nonce_hex = sign_x402_transaction(target_router, chain_nonce_int, real_calldata)

            print(f"💾 [DB] Storing in draft box (Nonce: {nonce_hex})...")

            # Deposit into the repository
            p_id = save_proposal_to_draft(
                result["proposal"].get("target"),
                result["decision"],
                target_amount,
                sig,
                nonce_hex
            )
            return jsonify({"status": "success", "id": p_id, "action": result["decision"]})

        return jsonify({"status": "no_action", "reason": "HOLD or Risk Failed"})

    except Exception as e:
        print(f"❌ System Error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    app.run(port=5000, debug=True)


@app.route('/proposals/pending', methods=['GET'])
def get_pending_proposals():
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    try:
        # Only retrieve proposals in Pending status
        cur.execute("SELECT * FROM proposals WHERE status = 'PENDING_APPROVAL' ORDER BY created_at DESC")
        rows = cur.fetchall()

        # Data cleaning
        results = []
        for row in rows:
            # Convert row (RealDictRrow) to a regular Python dict
            item = dict(row)

            # 1. Process Decimal (such as amount) ->Convert to string
            for key, value in item.items():
                if isinstance(value, Decimal):
                    item[key] = str(value)

            # 2. Processing time (creatd_at) ->Convert to ISO string
            if isinstance(item.get('created_at'), datetime):
                item['created_at'] = item['created_at'].isoformat()

            results.append(item)

        return jsonify({"status": "success", "data": results})
    except Exception as e:
        print(f"❌ Failed to obtain proposal list: {e}")  # Print error message to console for debugging
        return jsonify({"error": str(e)}), 500
    finally:
        cur.close()
        conn.close()


@app.route('/portfolio/status', methods=['GET'])
def get_portfolio_status():
    """
    For Dashboard: Get real-time position data, total net worth, and Drift information
    """
    try:
        data = get_market_data()
        return jsonify({"status": "success", "data": data})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/proposals/history', methods=['GET'])
def get_audit_log():
    """
    For Audit Log: Retrieve all historical operation records (excluding pending)
    """
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    try:
        # Check all completed or rejected proposals
        sql = "SELECT * FROM proposals WHERE status != 'PENDING_APPROVAL' ORDER BY created_at DESC LIMIT 50"
        cur.execute(sql)
        rows = cur.fetchall()

        # Data cleaning (handling timestamps and decimal)
        results = [dict(row) for row in rows]
        return jsonify({"status": "success", "data": results})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cur.close()
        conn.close()


@app.route('/api/proposals/<int:proposal_id>/status', methods=['PUT'])
@cross_origin()  # Add cross domain permission
def update_proposal_status(proposal_id):
    conn = get_db_connection()
    cur = conn.cursor()
    try:
        data = request.json
        new_status = data.get('status')
        tx_hash = data.get('tx_hash')

        print(f"🔄 Updating proposal {proposal_id} to {new_status}")

        sql = "UPDATE proposals SET status = %s, tx_hash = %s WHERE id = %s"
        cur.execute(sql, (new_status, tx_hash, proposal_id))

        conn.commit()
        return jsonify({"status": "success"})
    except Exception as e:
        print(f"❌ Update failed: {e}")
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cur.close()
        conn.close()
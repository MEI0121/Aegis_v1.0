import os
import json
from typing import TypedDict
from langgraph.graph import StateGraph, END
from openai import OpenAI
from dotenv import load_dotenv
from src.core.chain_reader import get_market_data
from src.core.simulator import run_simulation
load_dotenv()


# --- state definition ---
class AgentState(TypedDict):
    market_info: dict
    decision: str
    proposal: dict
    simulation_passed: bool


# --- Node logic ---

def node_monitor(state: AgentState):
    data = get_market_data()
    return {"market_info": data}


def node_analyze(state: AgentState):
    market_info = state["market_info"]
    btc_price = market_info.get('btc_price', 0)
    agent_balance = market_info.get('agent_balance', 0)

    # Extract contract data
    drift_info = market_info.get('drift_info', {})
    needs_rebalance = drift_info.get('needs_rebalance', False)
    portfolio_text = market_info.get('portfolio', 'N/A')

    # Initialize OpenAI
    client = None
    if os.environ.get("OPENAI_API_KEY"):
        client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))

    print(f"🧠 [AG-01] Aegis is currently analyzing (Contract Signal: {needs_rebalance})...")

    if client:
        try:
            # Load Prompt
            base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
            prompt_path = os.path.join(base_dir, "config", "prompts.json")
            with open(prompt_path, "r", encoding="utf-8") as f:
                prompts = json.load(f)

            system_prompt = json.dumps(prompts)

            user_context = f"""
            [REAL-TIME DATA]
            - External BTC Price: ${btc_price}
            - Wallet Balance: {agent_balance} TCRO

            [CONTRACT STATE]
            - Portfolio: {portfolio_text}
            - CONTRACT SAYS REBALANCE?: {needs_rebalance} (TRUE means you MUST act)

            [INSTRUCTION]
            1. Priority: If 'CONTRACT SAYS REBALANCE' is True, generate a proposal to fix the drift.
            2. If False, generally HOLD unless you see a major external market crash.
            3. Output JSON strictly.
            """

            response = client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_context}
                ],
                response_format={"type": "json_object"}
            )

            ai_msg = response.choices[0].message.content
            ai_data = json.loads(ai_msg)

            print(f"💡 AI decision-making: {ai_data.get('action')}")
            return {
                "decision": ai_data.get("action"),
                "proposal": {
                    "target": ai_data.get("target_token"),
                    "amount": ai_data.get("amount")
                }
            }
        except Exception as e:
            print(f"⚠️ AI thinking fails: {e}")
            return {"decision": "HOLD", "proposal": {}}

    # fallback rule
    return {"decision": "HOLD", "proposal": {}}


def node_risk_check(state: AgentState):
    from src.core.simulator import run_simulation
    strategy_addr = os.environ.get("STRATEGY_ADDRESS")

    if state["decision"] in ["BUY", "SELL"]:
        passed = run_simulation(state["proposal"], strategy_addr)
        return {"simulation_passed": passed}
    return {"simulation_passed": False}


# --- Graph Definition ---
workflow = StateGraph(AgentState)
workflow.add_node("monitor", node_monitor)
workflow.add_node("analyze", node_analyze)
workflow.add_node("risk_check", node_risk_check)

workflow.set_entry_point("monitor")
workflow.add_edge("monitor", "analyze")
workflow.add_edge("analyze", "risk_check")
workflow.add_edge("risk_check", END)

agent_workflow = workflow.compile()
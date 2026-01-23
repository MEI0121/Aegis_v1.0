import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()

def get_db_connection():
    url = os.environ.get("DATABASE_URL")
    if not url:
        raise ValueError("❌ Error: DATABASE-URL is missing from. env file")
    conn = psycopg2.connect(url)
    return conn

def save_proposal_to_draft(target, action, amount, signature, nonce):
    conn = get_db_connection()
    cur = conn.cursor()
    # Insert data, default status is PENDING_APPROVAL
    sql = """
    INSERT INTO proposals (target_token, action_type, amount, agent_signature, nonce, status)
    VALUES (%s, %s, %s, %s, %s, 'PENDING_APPROVAL')
    RETURNING id;
    """
    try:
        cur.execute(sql, (target, action, amount, signature, nonce))
        new_id = cur.fetchone()[0]
        conn.commit()
        print(f"✅ [DB] Proposal saved，ID: {new_id}")
        return new_id
    except Exception as e:
        conn.rollback()
        print(f"❌ [DB] Save failed: {e}")
        raise e
    finally:
        cur.close()
        conn.close()
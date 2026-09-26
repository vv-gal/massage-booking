import sqlite3

def get_db_connection():
    conn = sqlite3.connect('C:/Users/Варя/Documents/mess/app.db')
    conn.row_factory = sqlite3.Row
    return conn

def is_therapist(user_id):
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("SELECT role FROM users WHERE id = ?", (user_id,))
        role = cur.fetchone()
        conn.close()
        return role and role["role"] == "therapist"
    except Exception as e:
        print(f"Error in is_therapist: {e}")
        return False

def is_client(user_id):
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("SELECT role FROM users WHERE id = ?", (user_id,))
        role = cur.fetchone()
        conn.close()
        return role and role["role"] == "client"
    except Exception as e:
        print(f"Error in is_client: {e}")
        return False
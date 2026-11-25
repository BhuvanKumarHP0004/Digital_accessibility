"""SQLite database manager and startup seeder for Shree Vani."""
import os
import json
import sqlite3
from pathlib import Path
from typing import List, Dict, Any, Optional

DB_DIR = Path(__file__).resolve().parent.parent.parent / "data"
DB_PATH = DB_DIR / "shree_vani.db"
SEED_FILE = DB_DIR / "demo_seed.json"

def get_db_connection() -> sqlite3.Connection:
    DB_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Create all required tables if they don't exist and seed demo data."""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.executescript("""
    CREATE TABLE IF NOT EXISTS portals (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        url TEXT NOT NULL,
        sector TEXT NOT NULL,
        tag TEXT DEFAULT 'DEMO_DATA',
        description TEXT,
        score INTEGER NOT NULL,
        status TEXT NOT NULL,
        critical_violations INTEGER DEFAULT 0,
        serious_violations INTEGER DEFAULT 0,
        moderate_violations INTEGER DEFAULT 0,
        minor_violations INTEGER DEFAULT 0,
        last_audited TEXT
    );

    CREATE TABLE IF NOT EXISTS audits (
        id TEXT PRIMARY KEY,
        url TEXT NOT NULL,
        final_url TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        status TEXT NOT NULL,
        scoring_version TEXT DEFAULT 'score-v1',
        score INTEGER NOT NULL,
        status_label TEXT NOT NULL,
        tag TEXT DEFAULT 'DEMO_DATA',
        critical_count INTEGER DEFAULT 0,
        serious_count INTEGER DEFAULT 0,
        moderate_count INTEGER DEFAULT 0,
        minor_count INTEGER DEFAULT 0,
        total_violations INTEGER DEFAULT 0,
        error_message TEXT
    );

    CREATE TABLE IF NOT EXISTS violations (
        id TEXT PRIMARY KEY,
        audit_id TEXT NOT NULL,
        rule_id TEXT NOT NULL,
        impact TEXT NOT NULL,
        wcag_criterion TEXT NOT NULL,
        description TEXT NOT NULL,
        help_url TEXT,
        selector TEXT NOT NULL,
        html_target TEXT NOT NULL,
        recommended_fix TEXT NOT NULL,
        remediation_status TEXT DEFAULT 'pending',
        FOREIGN KEY (audit_id) REFERENCES audits (id)
    );

    CREATE TABLE IF NOT EXISTS remediations (
        id TEXT PRIMARY KEY,
        audit_id TEXT NOT NULL,
        violation_id TEXT NOT NULL,
        original_html TEXT NOT NULL,
        proposed_html TEXT NOT NULL,
        explanation TEXT NOT NULL,
        is_verified INTEGER DEFAULT 0,
        verification_status TEXT DEFAULT 'Remediation Preview'
    );

    CREATE TABLE IF NOT EXISTS field_observations (
        id TEXT PRIMARY KEY,
        location_name TEXT NOT NULL,
        address TEXT NOT NULL,
        gps_latitude REAL NOT NULL,
        gps_longitude REAL NOT NULL,
        visit_date TEXT NOT NULL,
        visit_time TEXT NOT NULL,
        observation TEXT NOT NULL,
        evaluation_focus TEXT NOT NULL,
        institution_privacy_note TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
    );
    """)

    conn.commit()

    # Check if portals table has data; if empty, seed from demo_seed.json
    cursor.execute("SELECT COUNT(*) FROM portals")
    count = cursor.fetchone()[0]

    if count == 0 and SEED_FILE.exists():
        with open(SEED_FILE, "r", encoding="utf-8") as f:
            seed_data = json.load(f)

        for portal in seed_data.get("portals", []):
            cursor.execute("""
            INSERT INTO portals (id, name, url, sector, tag, description, score, status,
                                critical_violations, serious_violations, moderate_violations, minor_violations, last_audited)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                portal["id"], portal["name"], portal["url"], portal["sector"], portal.get("tag", "DEMO_DATA"),
                portal["description"], portal["score"], portal["status"], portal["critical_violations"],
                portal["serious_violations"], portal["moderate_violations"], portal["minor_violations"],
                portal["last_audited"]
            ))

        for obs in seed_data.get("field_observations", []):
            cursor.execute("""
            INSERT INTO field_observations (id, location_name, address, gps_latitude, gps_longitude,
                                            visit_date, visit_time, observation, evaluation_focus, institution_privacy_note)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                obs["id"], obs["location_name"], obs["address"], obs["gps_latitude"], obs["gps_longitude"],
                obs["visit_date"], obs["visit_time"], obs["observation"], json.dumps(obs["evaluation_focus"]),
                obs["institution_privacy_note"]
            ))

        conn.commit()

    conn.close()

def get_all_portals() -> List[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM portals ORDER BY score ASC")
    rows = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return rows

def get_all_observations() -> List[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM field_observations ORDER BY visit_time ASC")
    rows = []
    for row in cursor.fetchall():
        d = dict(row)
        if isinstance(d.get("evaluation_focus"), str):
            try:
                d["evaluation_focus"] = json.loads(d["evaluation_focus"])
            except Exception:
                d["evaluation_focus"] = [d["evaluation_focus"]]
        rows.append(d)
    conn.close()
    return rows

def get_audit_by_id(audit_id: str) -> Optional[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM audits WHERE id = ?", (audit_id,))
    audit_row = cursor.fetchone()
    if not audit_row:
        conn.close()
        return None
    audit = dict(audit_row)
    cursor.execute("SELECT * FROM violations WHERE audit_id = ?", (audit_id,))
    audit["violations"] = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return audit

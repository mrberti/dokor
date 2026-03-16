#!/usr/bin/env python3
"""
Migration script to add the `points` column to the scores table.
Run this once to update existing databases.
"""

import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / "doppelkopf.db"

def migrate():
    """Add the points column to the scores table if it doesn't exist."""
    if not DB_PATH.exists():
        print(f"Database file not found at {DB_PATH}")
        return

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    try:
        # Check if points column already exists
        cursor.execute("PRAGMA table_info(scores)")
        columns = {row[1] for row in cursor.fetchall()}
        
        if "points" not in columns:
            print("Adding `points` column to scores table...")
            cursor.execute("ALTER TABLE scores ADD COLUMN points INTEGER DEFAULT 0")
            conn.commit()
            print("✓ Successfully added `points` column")
        else:
            print("✓ The `points` column already exists")
    
    except sqlite3.Error as e:
        print(f"✗ Error during migration: {e}")
        conn.rollback()
    
    finally:
        conn.close()

if __name__ == "__main__":
    migrate()

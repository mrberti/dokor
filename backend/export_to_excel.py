"""
Script to export Doppelkopf game data from SQLite to Excel
"""
import sqlite3
import pandas as pd
from pathlib import Path
from datetime import datetime

# Database file path
DB_PATH = Path(__file__).resolve().parent / "test.db"

if not DB_PATH.exists():
    print(f"Database file not found at {DB_PATH}")
    exit(1)

# Connect to the database
conn = sqlite3.connect(str(DB_PATH))

# Read data from tables
print("Reading data from database...")

# Get players
players_df = pd.read_sql_query("SELECT * FROM players", conn)
print(f"Found {len(players_df)} players")

# Get games
games_df = pd.read_sql_query("SELECT * FROM games", conn)
print(f"Found {len(games_df)} games")

# Get scores with player names
scores_query = """
SELECT 
    s.id,
    s.game_id,
    p.name as player_name,
    s.tokens,
    g.date as game_date,
    g.description
FROM scores s
JOIN players p ON s.player_id = p.id
JOIN games g ON s.game_id = g.id
ORDER BY g.date DESC, s.game_id
"""
scores_df = pd.read_sql_query(scores_query, conn)
print(f"Found {len(scores_df)} score records")

conn.close()

# Calculate points for each score
def calculate_points(tokens):
    if not tokens:
        return 0
    return len(tokens.split(','))

scores_df['points'] = scores_df['tokens'].apply(calculate_points)

# Create Excel file with multiple sheets
output_file = Path(__file__).resolve().parent / f"doppelkopf_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"

with pd.ExcelWriter(output_file, engine='openpyxl') as writer:
    # Sheet 1: Players
    players_df.to_excel(writer, sheet_name='Players', index=False)
    
    # Sheet 2: Games
    games_df.to_excel(writer, sheet_name='Games', index=False)
    
    # Sheet 3: Scores (detailed)
    scores_df.to_excel(writer, sheet_name='Scores', index=False)
    
    # Sheet 4: Summary by player
    summary_df = scores_df.groupby('player_name').agg({
        'game_id': 'count',
        'points': 'sum',
        'tokens': lambda x: ', '.join(x)
    }).rename(columns={
        'game_id': 'games_played',
        'points': 'total_points',
        'tokens': 'all_tokens'
    }).reset_index()
    summary_df['average_points'] = (summary_df['total_points'] / summary_df['games_played']).round(2)
    summary_df = summary_df.sort_values('total_points', ascending=False)
    summary_df.to_excel(writer, sheet_name='Player Summary', index=False)

print(f"\n✓ Data successfully exported to: {output_file}")
print(f"  - Players: {len(players_df)} records")
print(f"  - Games: {len(games_df)} records")
print(f"  - Scores: {len(scores_df)} records")

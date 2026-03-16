# Winner/Loser Zero-Sum Scoring System

## Overview

The game logger now supports a winner/loser scoring system where the total points distributed equals zero (what losers lose, winners gain).

## How It Works

### Scoring Formula

- **Losers**: Each loser loses points equal to the number of tokens selected
- **Winners**: Each winner gains points = `tokens × (losers / winners)`

### Examples

#### Example 1: 1 Winner, 3 Losers, 3 Tokens
- Loser points: -3 each (total lost: -9)
- Winner points: 3 × (3/1) = +9
- Total: 9 + 3×(-3) = 0 ✓

#### Example 2: 2 Winners, 2 Losers, 3 Tokens
- Loser points: -3 each (total lost: -6)
- Winner points: 3 × (2/2) = +3 each
- Total: 2×3 + 2×(-3) = 0 ✓

#### Example 3: With Bock Multiplier (2×)
- All points are doubled
- Winner: +18 points, Loser: -6 points each
- Total: 18 + 3×(-6) = 0 ✓

## Database Schema Changes

Added `points` column to the `scores` table to store calculated points directly:

```sql
ALTER TABLE scores ADD COLUMN points INTEGER DEFAULT 0
```

To apply this change to existing databases, run:
```bash
python backend/migrate_db.py
```

## Updated Components

### Backend (FastAPI)

**models.py**
- Added `points: Column(Integer)` to the `Score` model

**tokens.py**
- New function: `calculate_game_points(tokens_str, is_winner, winners_count, losers_count, multiplier)` 
- Returns calculated points for a player (positive for winners, negative for losers)
- Supports bock multiplier

**schemas.py**
- Updated `GameCreate` to include optional `winners: List[bool]` field

**main.py**
- Updated `/api/games` endpoint to:
  - Validate winners array
  - Calculate points using `calculate_game_points()`
  - Store calculated points in database
  - Apply bock multiplier

### Frontend (React)

**GameForm.jsx**
- Global token selection (single token for all players)
- Winner/Loser checkbox for each player
- Real-time point preview showing calculated points with color coding:
  - Green: +points (winner)
  - Red: -points (loser)
  - Black: 0 (no change)

**GameList.jsx**
- Displays calculated points from database
- Color-coded points (green for positive, red for negative)

## Testing

Run the included test suite to verify scoring calculations:

```bash
python backend/test_scoring.py
```

This tests:
- 1 winner vs 3 losers
- 2 winners vs 2 losers  
- With bock multiplier
- 3 winners vs 1 loser

All tests verify the zero-sum property: total points always equals 0.

## API Changes

### Request: Create Game

```json
{
  "description": "Friday night game",
  "activate_bock": false,
  "scores": [
    {"player_id": 1, "tokens": "game,reh"},
    {"player_id": 2, "tokens": "game,reh"},
    {"player_id": 3, "tokens": "game,reh"},
    {"player_id": 4, "tokens": "game,reh"}
  ],
  "winners": [true, false, false, false]
}
```

### Response: Game with Scores

```json
{
  "id": 1,
  "description": "Friday night game",
  "date": "2024-01-15T20:30:00",
  "bock_active": false,
  "scores": [
    {"id": 1, "game_id": 1, "player_id": 1, "tokens": "game,reh", "points": 6},
    {"id": 2, "game_id": 1, "player_id": 2, "tokens": "game,reh", "points": -2},
    {"id": 3, "game_id": 1, "player_id": 3, "tokens": "game,reh", "points": -2},
    {"id": 4, "game_id": 1, "player_id": 4, "tokens": "game,reh", "points": -2}
  ]
}
```

Note: The `points` field is calculated and stored in the database, not sent in the request.

## Migration from Old Format

If upgrading from the previous version where only tokens were stored:

1. Run the migration script: `python backend/migrate_db.py`
2. Restart the backend server
3. The `points` column will be created with default value 0 for existing games
4. New games will have calculated points automatically

## Statistics Calculation

Player statistics now correctly account for:
- Individual game points (using new `points` field)
- Bock multiplier (already applied to points in database)
- Player ranking by total points

The `calculate_token_points()` function in `tokens.py` is available for legacy calculations if needed.

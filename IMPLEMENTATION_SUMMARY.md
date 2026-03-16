# Zero-Sum Winner/Loser Scoring Implementation - Complete Summary

## Overview

Implemented a complete winner/loser zero-sum scoring system for the Doppelkopf game logger. This feature allows games to be logged where tokens are collectively selected, and each player is marked as either a winner or loser. Points are calculated such that the sum of all points always equals zero.

## Key Features

1. **Global Token Selection**: All players use the same token(s) for a game
2. **Winner/Loser Designation**: Each player is marked as either a winner or loser
3. **Zero-Sum Calculation**: Winners gain points, losers lose points, total = 0
4. **Bock Support**: Multiplier is properly applied to calculated points
5. **Database Persistence**: Points are stored for historical accuracy

## Implementation Details

### 1. Backend Changes

#### models.py
- **Added**: `points: Column(Integer, default=0)` to `Score` model
- **Purpose**: Store calculated points directly for each player in each game

#### tokens.py
- **New Function**: `calculate_game_points()`
  - Parameters: `tokens_str`, `is_winner`, `winners_count`, `losers_count`, `multiplier`
  - Returns: Calculated points (positive for winners, negative for losers)
  - Formula:
    - Winners: `token_count × (losers / winners) × multiplier`
    - Losers: `-token_count × multiplier`

- **New Function**: `calculate_token_points()`
  - Legacy helper for simple token-to-point conversion
  - Used by statistics calculations

- **Validation**: Existing `validate_tokens()` function unchanged

#### schemas.py
- **Added**: `winners: Optional[List[bool]]` field to `GameCreate` schema
- **Purpose**: Accept winner/loser designation from frontend

#### main.py
- **Updated Imports**: 
  - Added `calculate_game_points` and `calculate_token_points`
  - Added `sqlite3` for migration

- **New Migration Function**: `migrate_add_points_column()`
  - Automatically adds `points` column to existing databases on startup
  - Safely handles already-migrated databases

- **Updated POST /api/games**:
  - Validates winners array length matches scores
  - Checks for at least 1 winner and 1 loser
  - Calculates points using `calculate_game_points()`
  - Stores calculated points in Score model
  - Applies bock multiplier

- **Updated GET /api/players/{player_id}/stats**:
  - Uses `calculate_token_points()` for legacy point calculations

### 2. Frontend Changes

#### GameForm.jsx
- **Global Token Selection**: Single chip selection (not per-player)
- **Winner Checkboxes**: Table with checkbox for each player
- **Real-time Calculation**: Preview table shows calculated points:
  - Green text for positive points (winners)
  - Red text for negative points (losers)
  - Gold trophy icon for winners
- **Validation**: 
  - At least 1 winner required
  - Not all can be winners
  - Must have at least 1 loser
- **Submits**: `winners` array to backend

#### GameList.jsx
- **Display**: Uses `score.points` field from database
- **Color Coding**: 
  - Green for positive
  - Red for negative
  - Black for zero
- **No Recalculation**: Displays stored points directly

#### GameStatistics.jsx
- **Updated Calculation**: Uses `score.points` from database
- **Removed**: Manual multiplier application (already in database)
- **Simplified**: Direct point summation

### 3. Testing

#### test_scoring.py
- Tests 4 different scenarios:
  1. 1 winner vs 3 losers
  2. 2 winners vs 2 losers
  3. With bock multiplier
  4. 3 winners vs 1 loser
- Verifies zero-sum property for each scenario
- All tests pass ✓

## Data Flow

### Game Creation Flow
```
Frontend (GameForm)
  ↓ sends winners array
Backend (POST /api/games)
  ↓ validates input
Backend (calculate_game_points)
  ↓ calculates points per player
Backend (Score model)
  ↓ stores points
Database
  ↓ persists game with calculated points
```

### Game Display Flow
```
Database (stored points)
  ↓ fetches scores
Frontend (GameList)
  ↓ displays points directly
User sees final calculated points
```

## API Contracts

### Request: POST /api/games
```json
{
  "description": "Optional game description",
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

### Response: GET /api/games (Game object)
```json
{
  "id": 1,
  "description": "Game description",
  "date": "2024-01-15T20:30:00",
  "bock_active": false,
  "scores": [
    {
      "id": 1,
      "game_id": 1,
      "player_id": 1,
      "tokens": "game,reh",
      "points": 6
    },
    {
      "id": 2,
      "game_id": 1,
      "player_id": 2,
      "tokens": "game,reh",
      "points": -2
    }
  ]
}
```

## Database Changes

### Migration
Automatically applied on backend startup:
```sql
ALTER TABLE scores ADD COLUMN points INTEGER DEFAULT 0
```

Or manually:
```bash
python backend/migrate_db.py
```

### Schema
The `Score` table now has:
- `id` (PK)
- `game_id` (FK)
- `player_id` (FK)
- `tokens` (string)
- `points` (integer) - **NEW**

## Testing Verification

All scoring calculations verified:
- ✓ Single winner with multiple losers
- ✓ Multiple winners with multiple losers
- ✓ Bock multiplier (2×) correctly applied
- ✓ Zero-sum property maintained
- ✓ Frontend displays correct values
- ✓ Statistics calculate correctly

## Files Modified

1. `backend/models.py` - Added points column
2. `backend/tokens.py` - Added calculate_game_points
3. `backend/schemas.py` - Added winners field
4. `backend/main.py` - Updated game endpoint, added migration
5. `frontend/src/components/GameForm.jsx` - Global tokens, winner checkboxes
6. `frontend/src/components/GameList.jsx` - Display calculated points
7. `frontend/src/components/GameStatistics.jsx` - Use stored points

## Files Added

1. `backend/migrate_db.py` - Manual migration script
2. `backend/test_scoring.py` - Comprehensive test suite
3. `backend/SCORING_SYSTEM.md` - Scoring system documentation

## Known Limitations

1. Legacy games created before this feature will have `points = 0`
2. No points recalculation for existing games (only affects display)
3. Winner/loser designation only possible on game creation (not editable)

## Future Enhancements

1. Edit game to change winner/loser designation
2. Recalculate points for legacy games
3. Export points history as CSV
4. Points trends and analytics
5. Custom multipliers per game type

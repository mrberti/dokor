# System Architecture & Data Flow

## Overall System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        DOPPELKOPF GAME LOGGER                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────┐              ┌───────────────────┐  │
│  │                      │              │                   │  │
│  │   REACT FRONTEND     │◄────────────►│   FASTAPI BACKEND │  │
│  │   - GameForm         │   HTTP API   │   - Main app      │  │
│  │   - GameList         │   (8000)     │   - Models        │  │
│  │   - Statistics       │              │   - Schemas       │  │
│  │                      │              │   - Tokens        │  │
│  └──────────────────────┘              └─────────┬─────────┘  │
│         (Port 5173)                              │             │
│                                         ┌────────▼──────┐     │
│                                         │  SQLite DB    │     │
│                                         │ (Persistent)  │     │
│                                         └───────────────┘     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Game Creation Flow

```
USER INTERFACE (GameForm.jsx)
├─ Select Token (global)
├─ Mark Winners (checkboxes)
├─ Mark Losers (unchecked)
│
└─► Calculate Preview Points
    ├─ For each player:
    │  ├─ IF winner: tokens × (losers/winners)
    │  └─ IF loser: -tokens
    └─► Display with color coding

Submit
│
▼

API REQUEST (POST /api/games)
├─ Send: winners array [true, false, false, ...]
├─ Send: scores with tokens
└─ Send: activate_bock flag

Backend Validation
├─ Check winners array length
├─ Check at least 1 winner
├─ Check at least 1 loser
└─ Validate all tokens

Calculate Points
├─ Get winners_count = sum(winners)
├─ Get losers_count = total - winners_count
│
├─ For each score:
│  ├─ IF winner:
│  │  └─ points = tokens × (losers/winners) × multiplier
│  └─ IF loser:
│     └─ points = -tokens × multiplier
│
└─ Store in Score.points column

Database
├─ Create Game record
├─ Create Score records (with points)
├─ Update BockCounter if needed
└─ Return game with calculated points

Frontend Display
├─ Fetch updated game
├─ Show calculated points
└─ Update statistics
```

## Zero-Sum Calculation Example

```
Game Setup:
┌─────────────┬────────┬─────────────┐
│ Player      │ Winner │ Tokens      │
├─────────────┼────────┼─────────────┤
│ Alice       │ YES    │ game, reh   │ (2 tokens)
│ Bob         │ NO     │ game, reh   │ (2 tokens)
│ Charlie     │ NO     │ game, reh   │ (2 tokens)
│ Diana       │ NO     │ game, reh   │ (2 tokens)
└─────────────┴────────┴─────────────┘

Calculation:
- winners_count = 1
- losers_count = 3
- tokens = 2

Formula Application:
├─ Alice (winner):    2 × (3/1) = +6 points ✓
├─ Bob (loser):       -2 points
├─ Charlie (loser):   -2 points
└─ Diana (loser):     -2 points

Verification:
6 + (-2) + (-2) + (-2) = 0 ✓ ZERO-SUM!
```

## Data Flow Through Frontend

```
GameForm.jsx
│
├─► STATE: selectedTokens = "game"
├─► STATE: winners = [true, false, false, false]
├─► STATE: players = [{id:1,name:"Alice"}, ...]
│
├─► Real-time Calculation
│   └─► calculatePlayerPoints(index)
│       ├─ Get token count
│       ├─ Count winners & losers
│       ├─ Apply formula
│       └─ Return ±points
│
├─► Render Preview Table
│   ├─ Alice: GREEN +6 🏆
│   ├─ Bob: RED -2
│   ├─ Charlie: RED -2
│   └─ Diana: RED -2
│
└─► On Submit
    └─► Post to /api/games with winners array

GameList.jsx
├─ Fetch games from backend
├─ For each game:
│  └─ For each score:
│     ├─ Get score.points from backend
│     ├─ Color code (green/red)
│     └─ Display with ± sign
│
└─ Show BOCK badge if bock_active

GameStatistics.jsx
├─ Aggregate scores
├─ Sum score.points for each player
├─ Calculate average
├─ Rank by total
└─ Display rankings
```

## Database Schema Evolution

### Before (Legacy)
```
scores table:
┌────┬─────────┬──────────┬────────┐
│ id │ game_id │player_id │ tokens │
├────┼─────────┼──────────┼────────┤
│ 1  │    1    │    1     │ game   │
│ 2  │    1    │    2     │ game   │
│ 3  │    1    │    3     │ game   │
└────┴─────────┴──────────┴────────┘

Points calculated on display
```

### After (New)
```
scores table:
┌────┬─────────┬──────────┬────────┬────────┐
│ id │ game_id │player_id │ tokens │ points │
├────┼─────────┼──────────┼────────┼────────┤
│ 1  │    1    │    1     │ game   │   3    │ ← stored
│ 2  │    1    │    2     │ game   │   -1   │ ← stored
│ 3  │    1    │    3     │ game   │   -1   │ ← stored
└────┴─────────┴──────────┴────────┴────────┘

Points displayed directly from DB
```

## Bock Multiplier Integration

```
Bock Status: ACTIVE (2 remaining games)
│
Game 1: 1 winner, 3 losers, 2 tokens
├─ Base calculation: winner +6, losers -2 each
├─ Bock multiplier: ×2
└─ Final points: winner +12, losers -4 each
    └─ Stored as: points = 12 and -4

Game 2: 2 winners, 2 losers, 1 token
├─ Base calculation: winners +1 each, losers -1 each
├─ Bock multiplier: ×2
└─ Final points: winners +2 each, losers -2 each
    └─ Stored as: points = 2 and -2

Game 3: (no bock)
├─ No multiplier
└─ Points stored without ×2

BockCounter decrements from 2 → 1 → 0
```

## API Request/Response Flow

```
REQUEST (from Frontend)
{
  "description": "Friday game",
  "activate_bock": false,
  "scores": [
    {"player_id": 1, "tokens": "game"},
    {"player_id": 2, "tokens": "game"},
    {"player_id": 3, "tokens": "game"}
  ],
  "winners": [true, false, false]  ← NEW FIELD
}
        ↓
    Backend Processing
        ↓
RESPONSE (to Frontend)
{
  "id": 42,
  "description": "Friday game",
  "date": "2024-01-20T19:30:00",
  "bock_active": false,
  "scores": [
    {
      "id": 101,
      "game_id": 42,
      "player_id": 1,
      "tokens": "game",
      "points": 2  ← NEW FIELD (calculated)
    },
    {
      "id": 102,
      "game_id": 42,
      "player_id": 2,
      "tokens": "game",
      "points": -1  ← NEW FIELD (calculated)
    },
    {
      "id": 103,
      "game_id": 42,
      "player_id": 3,
      "tokens": "game",
      "points": -1  ← NEW FIELD (calculated)
    }
  ]
}
```

## File Dependencies

```
Backend:
  main.py
  ├─ imports database.py
  ├─ imports models.py (Score with points)
  ├─ imports schemas.py (GameCreate with winners)
  ├─ imports tokens.py (calculate_game_points)
  └─ uses sqlite3 (migration)

Frontend:
  GameForm.jsx
  ├─ uses calculatePlayerPoints()
  ├─ shows real-time preview
  └─ sends winners array

  GameList.jsx
  ├─ fetches score.points from API
  └─ displays with colors

  GameStatistics.jsx
  ├─ uses score.points
  └─ calculates totals
```

## Migration Process

```
Application Start
│
├─► Check if 'points' column exists
│   └─► PRAGMA table_info(scores)
│
├─► If NOT exists:
│   └─► ALTER TABLE scores ADD COLUMN points INTEGER DEFAULT 0
│       └─► Log: "[Migration] Added 'points' column to scores table"
│
├─► If already exists:
│   └─► Skip (already migrated)
│
└─► Continue with application startup

Legacy Games (before feature):
├─ points = 0 (default)
└─ Functional but show no points

New Games (after feature):
├─ points = calculated value
└─ Show correct points with colors
```

## Component Interaction

```
                    GameLogger
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
    GameForm       GameList        GameStatistics
        │               │               │
    Set Token        Display       Aggregate
    Set Winners      Points        Points
        │               │               │
        └───────────────┴───────────────┘
                        │
                    ▼ POST/GET /api/games
                        │
                  FastAPI Backend
                        │
            ┌───────────┼───────────┐
            │           │           │
            ▼           ▼           ▼
        Validate    Calculate    Store in DB
        Players     Points       (with points)
            │           │           │
            └───────────┴───────────┘
                        │
                    SQLite DB
                        │
                    Persist
                    (Forever)
```

This architecture ensures:
- ✅ Clean separation of concerns
- ✅ Data consistency (stored in DB)
- ✅ Real-time feedback (frontend preview)
- ✅ Zero-sum guarantee (backend validation)
- ✅ Scalability (database persists)

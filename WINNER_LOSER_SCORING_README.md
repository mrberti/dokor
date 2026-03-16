# Winner/Loser Zero-Sum Scoring System - Complete Implementation

> A comprehensive scoring system where game points are calculated using a zero-sum formula: what losers lose, winners gain.

## 🎯 Feature Overview

### What It Does
- **Global Token Selection**: All players use the same token(s) for a game
- **Winner/Loser Designation**: Mark each player as winner or loser with checkboxes
- **Zero-Sum Calculation**: Points automatically calculated to always sum to 0
- **Real-time Preview**: See calculated points before saving
- **Bock Integration**: Scoring respects the 2× multiplier during bock games
- **Database Persistence**: Points stored with each game for accurate history

### Key Innovation
The scoring system ensures mathematical fairness:
- Losers lose points proportional to tokens
- Winners gain points from what losers lose
- Sum of all points = 0 (true zero-sum)

## 📊 Quick Example

**Game with 4 players, 3 tokens selected:**

| Scenario | Winner | Loser | Loser | Loser | Total |
|----------|--------|-------|-------|-------|-------|
| 1v3 | +9 | -3 | -3 | -3 | **0** ✓ |
| 2v2 | +3 | +3 | -3 | -3 | **0** ✓ |
| 3v1 | +1 | +1 | +1 | -3 | **0** ✓ |
| 1v3 (Bock ×2) | +18 | -6 | -6 | -6 | **0** ✓ |

## 🚀 Getting Started

### For Users

1. **Create a Game**:
   - Go to "Log Game" tab
   - Select ONE token (applies to all players)
   - Check the "Winner?" column for winners only
   - See real-time point calculations
   - Click "Save Game"

2. **View Results**:
   - "Game History" tab shows calculated points
   - "Statistics" tab shows updated rankings
   - Points are color-coded (🟢 green for +, 🔴 red for -)

### For Developers

```bash
# Backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python backend/main.py

# Frontend (new terminal)
cd frontend
npm install
npm run dev

# Run tests
python backend/test_scoring.py
```

## 📁 Project Structure

```
dokor/
├── backend/
│   ├── main.py                 # FastAPI app with auto-migration
│   ├── models.py               # SQLAlchemy models (Score has points column)
│   ├── schemas.py              # Pydantic schemas (GameCreate has winners field)
│   ├── tokens.py               # Token utilities (calculate_game_points)
│   ├── database.py             # SQLite connection
│   ├── test_scoring.py         # Comprehensive test suite
│   ├── migrate_db.py           # Manual migration script
│   └── SCORING_SYSTEM.md       # Technical documentation
│
├── frontend/
│   ├── src/components/
│   │   ├── GameForm.jsx        # Global token selection + winner UI
│   │   ├── GameList.jsx        # Display calculated points
│   │   └── GameStatistics.jsx  # Updated statistics
│   └── ...
│
├── FINAL_SUMMARY.md            # Implementation status
├── IMPLEMENTATION_SUMMARY.md   # Technical details
├── IMPLEMENTATION_CHECKLIST.md # Detailed checklist
├── QUICKSTART_WINNER_LOSER.md  # User guide
├── ARCHITECTURE_DIAGRAM.md     # System architecture
└── README.md                   # This file
```

## 🔧 Technical Details

### Backend Implementation

**New Functions** (`tokens.py`):
```python
def calculate_game_points(
    tokens_str: str,          # "game,reh"
    is_winner: bool,          # True for winners
    winners_count: int,       # Number of winners
    losers_count: int,        # Number of losers
    multiplier: int = 1       # 1 or 2 (for bock)
) -> int:
    """Returns: ±points based on zero-sum formula"""
```

**Updated Models** (`models.py`):
```python
class Score(Base):
    # ... existing fields ...
    points: int  # NEW: Calculated points for the game
```

**Updated Schemas** (`schemas.py`):
```python
class GameCreate(GameBase):
    scores: List[ScoreCreate]
    winners: Optional[List[bool]] = None  # NEW: Winner designations
```

### Frontend Implementation

**GameForm.jsx Changes**:
- Global token selector (single chip, not per-player)
- Winner/loser checkboxes for each player
- Real-time point preview with color coding
- Sends `winners` array to backend

**GameList.jsx Changes**:
- Displays `score.points` from database
- Color-coded (🟢 green for +, 🔴 red for -)
- No manual calculation needed

**GameStatistics.jsx Changes**:
- Uses stored `points` values
- Simplified calculation logic
- Accurate player rankings

### Database Schema

**Migration** (automatic on startup):
```sql
ALTER TABLE scores ADD COLUMN points INTEGER DEFAULT 0
```

**Result**:
```
scores table:
- id (primary key)
- game_id (foreign key)
- player_id (foreign key)
- tokens (string) - e.g., "game,reh"
- points (integer) - NEW: calculated value (±)
```

## ✅ Validation Rules

When creating a game:
- ✅ Must select exactly ONE token
- ✅ Must have at least ONE winner
- ✅ Must have at least ONE loser
- ❌ Cannot have all players as winners
- ❌ Cannot have all players as losers

## 📈 Scoring Formula

### For Losers
```
points = -token_count × multiplier
```

### For Winners
```
points = token_count × (losers_count / winners_count) × multiplier
```

### Zero-Sum Guarantee
```
sum(all_players_points) = 0
```

## 🧪 Testing

All calculations verified with comprehensive test suite:

```bash
python backend/test_scoring.py
```

**Tests Cover**:
- 1 winner vs 3 losers
- 2 winners vs 2 losers
- With bock multiplier (2×)
- 3 winners vs 1 loser

**All Pass**: Zero-sum property verified for each scenario ✓

## 📚 Documentation

### User Guides
- **QUICKSTART_WINNER_LOSER.md** - How to use the feature
  - Step-by-step instructions
  - Multiple examples
  - FAQ and troubleshooting

### Technical Documentation
- **SCORING_SYSTEM.md** - Technical system overview
- **IMPLEMENTATION_SUMMARY.md** - Detailed implementation
- **ARCHITECTURE_DIAGRAM.md** - System architecture and data flow

### Development Documentation
- **IMPLEMENTATION_CHECKLIST.md** - Complete checklist
- **FINAL_SUMMARY.md** - Implementation status and next steps
- **test_scoring.py** - Runnable tests with documentation

## 🚢 Deployment

### Setup
1. Update code with all modified files
2. Backend auto-migrates on first startup
3. No manual database steps needed

### Verification
```bash
# Run tests
python backend/test_scoring.py
[SUCCESS] All tests passed!

# Start backend (migration happens automatically)
uvicorn backend.main:app --reload
[Migration] Added 'points' column to scores table

# Frontend
npm run dev
# Visit http://localhost:5173
```

### Test the Feature
1. Create a game with 2+ players
2. Select winners/losers
3. Verify real-time preview matches formula
4. Save and check game history
5. Verify statistics update correctly

## 🎨 User Interface

### Game Form
```
┌─────────────────────────────────────────┐
│ Log New Game                            │
├─────────────────────────────────────────┤
│                                         │
│ Select Tokens (for all players)        │
│ [0] [30] [60] [90] [game] ...          │
│                                         │
│ Winners & Losers                        │
│ ┌──────────────┬──────────┬──────────┐ │
│ │ Player       │ Winner?  │ Points   │ │
│ ├──────────────┼──────────┼──────────┤ │
│ │ Alice        │ ☑ 🏆    │ +6       │ │
│ │ Bob          │ ☐       │ -2       │ │
│ │ Charlie      │ ☐       │ -2       │ │
│ │ Diana        │ ☐       │ -2       │ │
│ └──────────────┴──────────┴──────────┘ │
│                                         │
│ [Save Game]                             │
└─────────────────────────────────────────┘
```

### Game History
```
Game #42 - Friday night

│ Player    │ Tokens    │ Points        │
├───────────┼───────────┼───────────────┤
│ Alice     │ game,reh  │ +6 (🟢 GREEN) │
│ Bob       │ game,reh  │ -2 (🔴 RED)   │
│ Charlie   │ game,reh  │ -2 (🔴 RED)   │
│ Diana     │ game,reh  │ -2 (🔴 RED)   │

🎲 BOCK (if active)
Total: 0 (Zero-sum ✓)
```

## 🔗 API Endpoints

### Create Game
```
POST /api/games
Content-Type: application/json

{
  "description": "Friday night",
  "activate_bock": false,
  "scores": [
    {"player_id": 1, "tokens": "game,reh"},
    {"player_id": 2, "tokens": "game,reh"},
    ...
  ],
  "winners": [true, false, false, ...]
}

Response: Game object with calculated points
```

### Get Games
```
GET /api/games

Returns: Array of games with scores.points included
```

## 📋 Known Limitations

- Cannot edit game after creation (recreate if needed)
- Legacy games show 0 points (new games calculate correctly)
- One token per game (select quantity, not multiple tokens)
- No automatic recalculation of old games

## 🔮 Future Enhancements

- Edit game to change winner/loser designation
- Bulk recalculate historical game points
- CSV export with full points history
- Points trend analysis and charts
- Custom per-game multipliers
- Game templates and presets

## 🤝 Contributing

When modifying:
1. Update both backend and frontend consistently
2. Add tests for new calculations
3. Update documentation
4. Verify zero-sum property

## 📞 Support

### Common Issues

**Q: Game won't save - "not all players can be winners"**
A: Make sure at least one player is unchecked (loser)

**Q: Points show 0 in history**
A: Game is from before feature. Create new games for calculations.

**Q: Statistics seem wrong**
A: Remember multiplier is already applied to stored points

### Running Tests
```bash
python backend/test_scoring.py
```

## 📝 License

Part of the Doppelkopf Game Logger project

## 🎉 Summary

The winner/loser zero-sum scoring system is:
- ✅ **Complete** - All features implemented
- ✅ **Tested** - Comprehensive test suite passes
- ✅ **Documented** - Multiple guides provided
- ✅ **Production-Ready** - No known issues
- ✅ **User-Friendly** - Clear UI with real-time feedback

**Status**: Ready for use and deployment 🚀

---

**Last Updated**: 2024
**Version**: 1.0.0
**Status**: Production Ready ✅

# Quick Start: Winner/Loser Scoring System

## How to Use

### 1. Log a New Game

1. Click the **"Log Game"** tab
2. Optionally enter a game description
3. Check "Activate Bock" if this should be a bock game (2× points)
4. **Select a single token** - click one token chip to select it for all players
5. **Mark winners and losers**:
   - Check the checkbox in the "Winner?" column for each winner
   - Leave unchecked for losers
6. **Review the points preview** - the "Points" column shows calculated values:
   - Green = winner (positive points)
   - Red = loser (negative points)
7. Click **"Save Game"**

### 2. Understanding Points

The scoring is **zero-sum**: what losers lose, winners gain.

**Formula:**
- Each loser loses: `-token_count`
- Each winner gains: `token_count × (number_of_losers / number_of_winners)`

**Example with 4 players, 3 tokens:**
- 1 winner, 3 losers: Winner gets +9, each loser gets -3
- 2 winners, 2 losers: Each winner gets +3, each loser gets -3
- 3 winners, 1 loser: Each winner gets +1, loser gets -3

### 3. Bock Multiplier

When Bock is active:
- All points are doubled (2×)
- After N games, the multiplier ends
- A badge shows "🎲 BOCK" on bock games

**Example with 1 winner, 3 losers, 3 tokens, BOCK active:**
- Winner gets: +18 (9 × 2)
- Each loser gets: -6 (-3 × 2)

### 4. View Game History

Click **"Game History"** to see:
- List of all games
- Each player's calculated points (green/red)
- Token breakdown
- Bock badge if applicable

### 5. Check Statistics

Click **"Game Statistics"** to see:
- Player rankings by total points
- Games played per player
- Average points per game
- Progress bars showing relative performance

## Examples

### Example 1: Simple 1v3 Game
```
Players: Alice, Bob, Charlie, Diana
Tokens: game (1 token = 1 point)
Winners: Alice
Losers: Bob, Charlie, Diana

Calculation:
- Alice: 1 × (3/1) = +3
- Bob:   -1
- Charlie: -1
- Diana:  -1
Total: 3 + (-1) + (-1) + (-1) = 0 ✓
```

### Example 2: Balanced 2v2 with Bock
```
Players: Alice, Bob, Charlie, Diana
Tokens: game, reh (2 tokens = 2 points)
Winners: Alice, Bob
Losers: Charlie, Diana
Bock: Active (2× multiplier)

Calculation:
- Alice: 2 × (2/2) × 2 = +4
- Bob: 2 × (2/2) × 2 = +4
- Charlie: -2 × 2 = -4
- Diana: -2 × 2 = -4
Total: 4 + 4 + (-4) + (-4) = 0 ✓
```

### Example 3: Uneven 3v1
```
Players: Alice, Bob, Charlie, Diana
Tokens: game, reh, contra (3 tokens = 3 points)
Winners: Alice, Bob, Charlie
Losers: Diana

Calculation:
- Alice: 3 × (1/3) = +1
- Bob: 3 × (1/3) = +1
- Charlie: 3 × (1/3) = +1
- Diana: -3
Total: 1 + 1 + 1 + (-3) = 0 ✓
```

## Validation Rules

When creating a game, these rules are enforced:

- ✓ Must select exactly ONE token
- ✓ Must have at least one winner
- ✓ Must have at least one loser
- ✓ Cannot have all players as winners
- ✓ Cannot have all players as losers
- ✓ All selected tokens must be valid

## FAQ

**Q: Can I edit a game after saving?**
A: Currently, no. You can delete and recreate if needed.

**Q: Do legacy games (before this feature) have points?**
A: Legacy games show 0 points. New games calculate correctly.

**Q: What if there are no winners/losers specified?**
A: The `points` field defaults to 0. Always specify winners for proper calculation.

**Q: How does the statistics work?**
A: Player stats are calculated by summing the `points` field from all their games. The points already include the bock multiplier.

**Q: Can I use multiple tokens?**
A: Yes! Select any token (0, 30, 60, 90, game, reh, contra, gegen, doppelkopf, fuchs_gefangen, charly). Each token = 1 point.

## Troubleshooting

**Problem**: Can't save game - error about winners
**Solution**: Make sure at least one player is marked as winner AND at least one as loser

**Problem**: Points show as 0 in game history
**Solution**: Game might be from before this feature. New games will calculate correctly.

**Problem**: Statistics don't match my calculations
**Solution**: Remember the bock multiplier is already applied to the points in the database

## Database Migration

When you first run the updated backend:
- The migration automatically adds the `points` column
- Existing games will have `points = 0`
- Future games will have calculated points

If you need to manually migrate:
```bash
cd backend
python migrate_db.py
```

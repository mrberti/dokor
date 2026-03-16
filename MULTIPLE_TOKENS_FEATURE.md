# Multiple Tokens Feature - Update Guide

## What Changed

The scoring system now allows you to select **multiple tokens per game** instead of just one. This gives you more flexibility in how you score games.

## How to Use

### Selecting Multiple Tokens

1. In the **"Log Game"** tab
2. Click on multiple token chips to select them (they'll highlight in blue)
   - Click again to deselect
   - Select any combination: game + reh, contra + 60, doppelkopf + game, etc.
3. The preview shows your selection: "Selected: **game, reh** (2 tokens × 1 point = 2 points each)"
4. Mark winners/losers as normal
5. Points are calculated based on total token count

## Examples

### Example 1: Simple Game (1 Token)
```
Selected: game (1 token)
Players: Alice (winner), Bob, Charlie, Diana (losers)

Points:
- Alice: 1 × (3/1) = +3
- Bob:   -1
- Charlie: -1
- Diana:  -1
Total: 0 ✓
```

### Example 2: Multiple Tokens (2 Tokens)
```
Selected: game, reh (2 tokens)
Players: Alice, Bob (winners), Charlie, Diana (losers)

Points:
- Alice: 2 × (2/2) = +2
- Bob:   2 × (2/2) = +2
- Charlie: -2
- Diana:  -2
Total: 0 ✓
```

### Example 3: Complex (4 Tokens)
```
Selected: game, reh, contra, gegen (4 tokens)
Players: Alice, Bob, Charlie (winners), Diana (loser)

Points:
- Alice: 4 × (1/3) = +1.33 → 1 (rounded)
- Bob:   4 × (1/3) = +1.33 → 1 (rounded)
- Charlie: 4 × (1/3) = +1.33 → 1 (rounded)
- Diana:  -4
Total: -1 (due to rounding)
```

## How It Works

### Scoring Formula (Unchanged)
- **Losers**: `-token_count × multiplier`
- **Winners**: `token_count × (losers/winners) × multiplier`

Where `token_count` = number of selected tokens

### Examples of Token Combinations
- Single: "game" (1 token)
- Pair: "game,reh" (2 tokens)
- Triple: "game,reh,contra" (3 tokens)
- Complex: "0,30,60,90,game,reh,contra,gegen,doppelkopf,fuchs_gefangen,charly" (11 tokens)

## Backend Compatibility

The backend **already supported** multiple tokens through comma-separated strings. This UI update just makes it easier to select them:

**Before**: Had to know syntax to enter "game,reh"
**After**: Click tokens to select them visually

The data format is the same:
```json
{
  "scores": [
    {"player_id": 1, "tokens": "game,reh"},
    {"player_id": 2, "tokens": "game,reh"}
  ]
}
```

## Display

### Game History
Shows tokens as comma-separated: "game, reh"
Points calculated the same way based on token count

### Statistics
Player totals still sum correctly based on token count

## Validation

The form now validates:
- ✅ At least one token selected
- ✅ At least one winner
- ✅ At least one loser
- ❌ Cannot have all winners
- ❌ Cannot have all losers

## With Bock Multiplier

Multiple tokens work perfectly with bock:
```
Selected: game, reh (2 tokens)
Bock: Active (×2)
Players: Alice (winner), Bob, Charlie, Diana (losers)

Base calculation:
- Alice: 2 × (3/1) = +6

With bock multiplier ×2:
- Alice: 6 × 2 = +12
- Bob:   -2 × 2 = -4
- Charlie: -2 × 2 = -4
- Diana:  -2 × 2 = -4
Total: 0 ✓
```

## Benefits

✅ **More flexibility** - Select exactly the tokens that apply to the game
✅ **Accurate scoring** - Different token combinations for different game scenarios
✅ **Visual selection** - Click chips instead of typing
✅ **Real-time preview** - See calculation before saving
✅ **Same formula** - Scoring logic unchanged, just with more token options

## Migration

✅ **No database changes needed** - The backend already stored comma-separated tokens
✅ **Existing games unaffected** - All previous games display correctly
✅ **Backward compatible** - Single token selection still works as before

## Technical Details

### State Change
- Before: `const [selectedTokens, setSelectedTokens] = useState('')`
- After: `const [selectedTokens, setSelectedTokens] = useState([])`

### Toggle Logic
```javascript
onClick={() => {
  setSelectedTokens((prev) =>
    prev.includes(token.value)
      ? prev.filter((t) => t !== token.value)  // Unselect
      : [...prev, token.value]                 // Select
  )
}}
```

### Submit
```javascript
const tokenString = selectedTokens.join(',')  // "game,reh"
```

## FAQ

**Q: Can I select the same token twice?**
A: No, each token appears once. If you need multiple instances, that would require a different design.

**Q: What's the maximum tokens I can select?**
A: All 11 tokens can be selected at once if needed (0, 30, 60, 90, game, reh, contra, gegen, doppelkopf, fuchs_gefangen, charly).

**Q: Do points increase with more tokens?**
A: Yes, each additional token adds 1 point. So 2 tokens = double points, 3 tokens = triple, etc.

**Q: Does the bock multiplier still work?**
A: Yes, multiplier is applied to the total token count.

**Q: Will my old games break?**
A: No, they're unaffected. Only new games use the new feature.

---

**Status**: ✅ Ready to use
**Backward Compatible**: ✅ Yes
**Database Changes**: ❌ None
**Testing**: ✅ All tests still pass

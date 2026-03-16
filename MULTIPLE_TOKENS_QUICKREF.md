# 🎯 Multiple Tokens - Quick Reference

## What Changed

**Single Token** → **Multiple Tokens**

Now you can select any combination of tokens for each game, not just one.

## How to Use

### In the Game Form:

1. **Click multiple token chips** to select them
   - game ✓, reh ✓, contra ✓ (all highlighted in blue)
   - Click again to deselect

2. **See your selection**
   - "Selected: **game, reh, contra** (3 tokens = 3 points each)"

3. **Mark winners/losers** as normal
   - Points calculated based on token count

4. **Save** - Everything else works the same

## Scoring Formula

Points = token_count × (losers/winners)
- More tokens = More points
- Formula scale automatically

## Examples

| Tokens | Winners | Losers | Winner Points | Loser Points |
|--------|---------|--------|---------------|--------------|
| 1 token | 1 | 3 | +3 | -1 |
| 2 tokens | 1 | 3 | +6 | -2 |
| 3 tokens | 2 | 2 | +3 | -3 |
| 4 tokens | 1 | 3 | +12 | -4 |

## UI Changes

### Token Selection
- **Before**: Click one chip (only one active)
- **After**: Click multiple chips (many can be active)

### Display
- **Before**: "Selected: game"
- **After**: "Selected: game, reh, contra (3 tokens)"

## Backward Compatibility

✅ Everything is backward compatible
- Old games unaffected
- Single token selection still works
- Database format unchanged
- No migration needed

## FAQ

**Q: Can I select all 11 tokens?**
A: Yes, you can select any combination of the available tokens.

**Q: Does the zero-sum property still hold?**
A: Yes, 100% maintained with any token combination.

**Q: Do I have to select multiple?**
A: No, you can select just 1 token like before.

**Q: Does bock multiplier still work?**
A: Yes, all multipliers work the same way.

**Q: Will my old games break?**
A: No, they're completely unaffected and display correctly.

## Available Tokens

- 0 (zero)
- 30 (points)
- 60 (points)
- 90 (points)
- Game
- Reh (re-raise/solo)
- Contra
- Gegen (counter-contra)
- Doppelkopf (double head)
- Fuchs Gefangen (fox caught)
- Charly

Select any combination!

---

**Status**: Ready to use ✅
**Date**: March 16, 2026

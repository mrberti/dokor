# 🎲 Updated Game Logic: Single Loser Rule

## What Changed

When there is **only 1 loser** in a game, the scoring rules are different:

### Before (Old Logic)
```
1 winner, 1 loser, 3 tokens:
- Winner: +3
- Loser: -3
```

### After (New Logic)
```
1 winner, 1 loser, 3 tokens:
- Winner: +3
- Loser: -3 (same as before with 1 loser)

But with multiple winners and 1 loser:
3 winners, 1 loser, 3 tokens:
- Each winner: +3
- Loser: -9 (pays 3 tokens to each of the 3 winners)
```

## The New Rule

### Single Loser Special Case
When there is exactly **1 loser**:
- **Each winner receives**: tokens (paid by the single loser)
- **Single loser pays**: tokens × winners_count

### Multiple Losers (No Change)
When there are **2+ losers**:
- **Winners receive**: tokens × (losers / winners)
- **Losers lose**: tokens each
- (Original zero-sum formula applies)

## Examples

### Example 1: 3 Winners, 1 Loser, 3 Tokens
```
Without special rule (old):
- Each winner: 3 × (1/3) = 1
- Loser: -3
- Total: 3(1) + 1(-3) = 0 ✓

With special rule (new):
- Each winner: 3
- Loser: -3 × 3 = -9
- Total: 3(3) + 1(-9) = 0 ✓
```
The difference: Winners get +3 instead of +1. Much better for teams!

### Example 2: 2 Winners, 2 Losers, 3 Tokens
```
Special rule doesn't apply (2 losers, not 1):
- Each winner: 3 × (2/2) = 3
- Each loser: -3
- Total: 2(3) + 2(-3) = 0 ✓
(Same as before - no change)
```

### Example 3: 2 Winners, 1 Loser, 2 Tokens
```
With special rule (1 loser):
- Each winner: 2
- Loser: -2 × 2 = -4
- Total: 2(2) + 1(-4) = 0 ✓
```
The loser pays 2 tokens to each winner.

### Example 4: 4 Winners, 1 Loser, 3 Tokens, WITH BOCK
```
Base calculation:
- Each winner: 3
- Loser: -3 × 4 = -12

With Bock (×2):
- Each winner: 3 × 2 = +6
- Loser: -12 × 2 = -24
- Total: 4(6) + 1(-24) = 0 ✓
```

## When Does It Apply?

✅ **Applies when**: loser_count == 1
❌ **Does NOT apply when**: loser_count >= 2

## Mathematical Guarantee

All calculations maintain **zero-sum property**:
```
Total Points = Sum of all player points = 0
```

Verified in 6 test scenarios:
1. 1 winner, 3 losers
2. 2 winners, 2 losers  
3. With bock multiplier
4. 3 winners, 1 loser (special case)
5. 2 winners, 1 loser (special case)
6. With bock and 1 loser (special case)

All tests pass ✓

## Real-World Scenarios

### Scenario A: Team vs Team (2v2)
- Winners: Alice, Bob
- Losers: Charlie, Diana
- Tokens: 2

Calculation:
- Alice: 2 × (2/2) = +2
- Bob: 2 × (2/2) = +2
- Charlie: -2
- Diana: -2
Total: 0 ✓
(Special rule doesn't apply - 2 losers)

### Scenario B: Solo Player (1 vs 3)
- Winners: Alice
- Losers: Bob, Charlie, Diana
- Tokens: 3

Calculation (old logic - 3 losers):
- Alice: 3 × (3/1) = +9
- Bob: -3
- Charlie: -3
- Diana: -3
Total: 0 ✓
(Special rule doesn't apply - 3 losers)

### Scenario C: Team vs Solo Player (2 vs 1)
- Winners: Alice, Bob
- Losers: Charlie
- Tokens: 3

Calculation (new logic - 1 loser!):
- Alice: +3 (receives from Charlie)
- Bob: +3 (receives from Charlie)
- Charlie: -6 (pays 3 to Alice + 3 to Bob)
Total: 0 ✓
(Special rule applies - 1 loser pays each winner!)

This is much fairer for the solo player!

## Frontend Display

The UI now shows correct points for all scenarios:
- Green values: Winner points
- Red values: Loser points
- Updates in real-time as you select winners/losers

## Backend Implementation

The backend function checks:
```python
if losers_count == 1:
    # Special case
    if is_winner:
        points = token_count
    else:
        points = -token_count * winners_count
else:
    # Normal calculation
    if is_winner:
        points = token_count * (losers_count / winners_count)
    else:
        points = -token_count
```

## Compatibility

✅ **All old games unaffected** - Only affects new games
✅ **Database unchanged** - Same format
✅ **Backward compatible** - Old games still display correctly
✅ **Smooth transition** - Works with existing features

## Summary

The new rule makes games with a single loser fairer by having them pay each winner individually, rather than sharing the points among winners. This creates more incentive for team play!

---

**Status**: ✅ Implemented and tested
**Tests**: 6/6 passing
**Date**: March 16, 2026

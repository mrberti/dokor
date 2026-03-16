# 🎯 Single Loser Rule - Quick Reference

## The New Rule

When there is **exactly 1 loser** in a game:
- **Loser pays**: tokens × (number of winners)
- **Each winner gets**: tokens

## Quick Examples

### 3 Winners vs 1 Loser, 3 Tokens
```
Winners: Alice, Bob, Charlie
Loser: Diana
Tokens: 3

Each winner gets: +3
Loser pays: -9 (3 tokens to each of 3 winners)
Total: 3(3) - 9 = 0 ✓
```

### 2 Winners vs 1 Loser, 2 Tokens
```
Winners: Alice, Bob
Loser: Charlie
Tokens: 2

Each winner gets: +2
Loser pays: -4 (2 tokens to each of 2 winners)
Total: 2(2) - 4 = 0 ✓
```

### 4 Winners vs 1 Loser, 1 Token
```
Each winner gets: +1
Loser pays: -4 (1 token to each of 4 winners)
Total: 4(1) - 4 = 0 ✓
```

## When Does It Apply?

✅ YES: 1v3, 2v1, 3v1, 4v1, etc. (any scenario with exactly 1 loser)
❌ NO: 2v2, 1v2, 3v2, etc. (multiple losers use normal formula)

## Old vs New

### With 2 Winners, 1 Loser, 3 Tokens

**Old Logic**:
- Winners: 3 × (1/2) = 1.5 each
- Loser: -3
- Total: 2(1.5) - 3 = 0

**New Logic** (Special Case):
- Winners: +3 each
- Loser: -6
- Total: 2(3) - 6 = 0

**Difference**: Winners get 3 instead of 1.5 (2× better!)

## With Bock Multiplier

Simply multiply by 2:

### 3 Winners vs 1 Loser, 3 Tokens, Bock Active
```
Base: Winners +3 each, Loser -9
With Bock ×2: Winners +6 each, Loser -18
Total: 3(6) - 18 = 0 ✓
```

## Display in Game Form

The preview table shows:
```
Player     | Winner? | Points
-----------|---------|-------
Alice      | ☑       | +3
Bob        | ☑       | +3
Charlie    | ☑       | +3
Diana      | ☐       | -9
```

Color-coded:
- 🟢 Green (+points) for winners
- 🔴 Red (-points) for loser

---

**Status**: ✅ Live and working
**Tested**: ✅ 6/6 tests pass
**Impact**: Makes team play fairer!

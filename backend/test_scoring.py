#!/usr/bin/env python3
"""
Test the winner/loser zero-sum scoring system
"""

from tokens import calculate_game_points

def test_winner_loser_scoring():
    """Test various winner/loser combinations"""
    
    print("Testing Winner/Loser Zero-Sum Scoring System")
    print("=" * 50)
    
    # Test 1: 1 winner, 3 losers (normal case - multiple losers)
    print("\nTest 1: 1 winner, 3 losers (3 tokens, no bock)")
    tokens = "game,reh,contra"  # 3 tokens
    winners_count = 1
    losers_count = 3
    
    winner_points = calculate_game_points(tokens, True, winners_count, losers_count, 1)
    loser_points = calculate_game_points(tokens, False, winners_count, losers_count, 1)
    
    print(f"  Winner gets: {winner_points} points")
    print(f"  Each loser gets: {loser_points} points")
    print(f"  Total: 1×{winner_points} + 3×{loser_points} = {winner_points + 3*loser_points}")
    assert winner_points == 9, f"Expected 9, got {winner_points}"
    assert loser_points == -3, f"Expected -3, got {loser_points}"
    assert winner_points + 3*loser_points == 0, "Should be zero-sum!"
    print("  [PASS]")
    
    # Test 2: 2 winners, 2 losers (normal case - multiple losers)
    print("\nTest 2: 2 winners, 2 losers (3 tokens, no bock)")
    winners_count = 2
    losers_count = 2
    
    winner_points = calculate_game_points(tokens, True, winners_count, losers_count, 1)
    loser_points = calculate_game_points(tokens, False, winners_count, losers_count, 1)
    
    print(f"  Each winner gets: {winner_points} points")
    print(f"  Each loser gets: {loser_points} points")
    print(f"  Total: 2×{winner_points} + 2×{loser_points} = {2*winner_points + 2*loser_points}")
    assert winner_points == 3, f"Expected 3, got {winner_points}"
    assert loser_points == -3, f"Expected -3, got {loser_points}"
    assert 2*winner_points + 2*loser_points == 0, "Should be zero-sum!"
    print("  [PASS]")
    
    # Test 3: With Bock multiplier (2x)
    print("\nTest 3: 1 winner, 3 losers (3 tokens, WITH BOCK 2x)")
    winners_count = 1
    losers_count = 3
    
    winner_points = calculate_game_points(tokens, True, winners_count, losers_count, 2)
    loser_points = calculate_game_points(tokens, False, winners_count, losers_count, 2)
    
    print(f"  Winner gets: {winner_points} points")
    print(f"  Each loser gets: {loser_points} points")
    print(f"  Total: 1×{winner_points} + 3×{loser_points} = {winner_points + 3*loser_points}")
    assert winner_points == 18, f"Expected 18, got {winner_points}"
    assert loser_points == -6, f"Expected -6, got {loser_points}"
    assert winner_points + 3*loser_points == 0, "Should be zero-sum!"
    print("  [PASS]")
    
    # Test 4: 3 winners, 1 loser (SPECIAL CASE - single loser pays each winner)
    print("\nTest 4: 3 winners, 1 loser (3 tokens, no bock) - SPECIAL CASE")
    winners_count = 3
    losers_count = 1
    
    winner_points = calculate_game_points(tokens, True, winners_count, losers_count, 1)
    loser_points = calculate_game_points(tokens, False, winners_count, losers_count, 1)
    
    print(f"  Each winner gets: {winner_points} points (from single loser)")
    print(f"  Loser gets: {loser_points} points (pays to each winner)")
    print(f"  Total: 3×{winner_points} + 1×{loser_points} = {3*winner_points + loser_points}")
    assert winner_points == 3, f"Expected 3, got {winner_points}"
    assert loser_points == -9, f"Expected -9, got {loser_points}"
    assert 3*winner_points + loser_points == 0, "Should be zero-sum!"
    print("  [PASS]")
    
    # Test 5: 2 winners, 1 loser (SPECIAL CASE - single loser)
    print("\nTest 5: 2 winners, 1 loser (2 tokens, no bock) - SPECIAL CASE")
    tokens_2 = "game,reh"  # 2 tokens
    winners_count = 2
    losers_count = 1
    
    winner_points = calculate_game_points(tokens_2, True, winners_count, losers_count, 1)
    loser_points = calculate_game_points(tokens_2, False, winners_count, losers_count, 1)
    
    print(f"  Each winner gets: {winner_points} points")
    print(f"  Loser gets: {loser_points} points")
    print(f"  Total: 2×{winner_points} + 1×{loser_points} = {2*winner_points + loser_points}")
    assert winner_points == 2, f"Expected 2, got {winner_points}"
    assert loser_points == -4, f"Expected -4, got {loser_points}"
    assert 2*winner_points + loser_points == 0, "Should be zero-sum!"
    print("  [PASS]")
    
    # Test 6: Single loser with bock multiplier
    print("\nTest 6: 3 winners, 1 loser (3 tokens, WITH BOCK 2x) - SPECIAL CASE")
    winners_count = 3
    losers_count = 1
    
    winner_points = calculate_game_points(tokens, True, winners_count, losers_count, 2)
    loser_points = calculate_game_points(tokens, False, winners_count, losers_count, 2)
    
    print(f"  Each winner gets: {winner_points} points")
    print(f"  Loser gets: {loser_points} points")
    print(f"  Total: 3×{winner_points} + 1×{loser_points} = {3*winner_points + loser_points}")
    assert winner_points == 6, f"Expected 6, got {winner_points}"
    assert loser_points == -18, f"Expected -18, got {loser_points}"
    assert 3*winner_points + loser_points == 0, "Should be zero-sum!"
    print("  [PASS]")
    
    print("\n" + "=" * 50)
    print("[SUCCESS] All tests passed!")

if __name__ == "__main__":
    test_winner_loser_scoring()

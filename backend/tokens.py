# Token definitions and calculations for Doppelkopf
TOKEN_VALUES = {
    "0": 1,
    "30": 1,
    "60": 1,
    "90": 1,
    "game": 1,
    "re": 1,
    "contra": 1,
    "gegen": 1,
    "doppelkopf": 1,
    "fuchs_gefangen": 1,
    "charly": 1,
    "solo": 1,
    "bube": 1,
    "dame": 1,
    "trumpf": 1,
    "manual": 1,
    "manual_negative": -1,
}

VALID_TOKENS = list(TOKEN_VALUES.keys())


def calculate_game_points(tokens_str: str, is_winner: bool, winners_count: int, losers_count: int, multiplier: int = 1) -> int:
    """
    Calculate points for a player in winner/loser game mode.
    
    Special case: If only 1 loser, they pay each winner.
    Otherwise: Normal zero-sum calculation.
    
    Args:
        tokens_str: Comma-separated tokens
        is_winner: Whether this player is a winner
        winners_count: Total number of winners in the game
        losers_count: Total number of losers in the game
        multiplier: Point multiplier (1 for normal, 2 for bock)
    
    Returns:
        Total points (positive for winners, negative for losers)
    """
    if not tokens_str or tokens_str.strip() == "" or losers_count == 0:
        return 0
    
    tokens = [t.strip().lower() for t in tokens_str.split(",")]
    token_count = len([t for t in tokens if t in TOKEN_VALUES])
    
    # Special case: Single loser pays each winner
    if losers_count == 1:
        if is_winner:
            # Each winner gets: tokens from the single loser
            points = token_count
        else:
            # Single loser pays tokens to each winner
            points = -token_count * winners_count
    else:
        # Multiple losers: normal zero-sum calculation
        if is_winner:
            # Winner gets: token_value × (losers / winners)
            points = token_count * (losers_count / winners_count)
        else:
            # Loser loses tokens
            points = -token_count
    
    return int(points * multiplier)


def calculate_token_points(tokens_str: str, multiplier: int = 1) -> int:
    """
    Calculate total points from a comma-separated string of tokens.
    Used for non-winner/loser games or statistics calculation.
    
    Args:
        tokens_str: Comma-separated string of tokens
        multiplier: Point multiplier (1 for normal, 2 for bock)
    
    Returns:
        Total points earned
    """
    if not tokens_str or tokens_str.strip() == "":
        return 0
    
    tokens = [t.strip().lower() for t in tokens_str.split(",")]
    token_count = len([t for t in tokens if t in TOKEN_VALUES])
    return token_count * multiplier


def validate_tokens(tokens_str: str) -> bool:
    """
    Validate that all tokens in the string are valid.
    
    Args:
        tokens_str: Comma-separated string of tokens
    
    Returns:
        True if all tokens are valid, False otherwise
    """
    if not tokens_str or tokens_str.strip() == "":
        return True  # Empty is allowed
    
    tokens = [t.strip().lower() for t in tokens_str.split(",")]
    return all(token in TOKEN_VALUES for token in tokens)

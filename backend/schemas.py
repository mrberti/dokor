from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional

class PlayerBase(BaseModel):
    name: str

class PlayerCreate(PlayerBase):
    pass

class Player(PlayerBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class ScoreBase(BaseModel):
    player_id: int
    tokens: str  # Comma-separated tokens

class ScoreCreate(ScoreBase):
    pass

class Score(ScoreBase):
    id: int
    game_id: int
    points: int = 0  # Calculated points (positive for winners, negative for losers)
    player: Player

    class Config:
        from_attributes = True

class GameBase(BaseModel):
    description: Optional[str] = None
    activate_bock: bool = False  # Check this to activate bock for next N games

class GameCreate(GameBase):
    scores: List[ScoreCreate]
    winners: Optional[List[bool]] = None  # List of booleans indicating winners for each score

class Game(GameBase):
    id: int
    date: datetime
    created_at: datetime
    bock_active: bool
    scores: List[Score] = []

    class Config:
        from_attributes = True

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class Player(Base):
    __tablename__ = "players"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    scores = relationship("Score", back_populates="player", cascade="all, delete-orphan")


class Game(Base):
    __tablename__ = "games"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(DateTime, default=datetime.utcnow)
    description = Column(String, nullable=True)
    bock_active = Column(Boolean, default=False)  # Is this game under bock multiplier
    created_at = Column(DateTime, default=datetime.utcnow)

    scores = relationship("Score", back_populates="game", cascade="all, delete-orphan")


class BockCounter(Base):
    __tablename__ = "bock_counter"

    id = Column(Integer, primary_key=True, index=True)
    count = Column(Integer, default=0)  # Number of remaining bock games


class Score(Base):
    __tablename__ = "scores"

    id = Column(Integer, primary_key=True, index=True)
    game_id = Column(Integer, ForeignKey("games.id"), index=True)
    player_id = Column(Integer, ForeignKey("players.id"), index=True)
    tokens = Column(String)  # Comma-separated token string
    points = Column(Integer, default=0)  # Calculated points for the game

    game = relationship("Game", back_populates="scores")
    player = relationship("Player", back_populates="scores")

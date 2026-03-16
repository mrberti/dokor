from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import uvicorn
import sqlite3
from database import engine, get_db
from models import Base, Player, Game, Score, BockCounter
from schemas import PlayerCreate, Player as PlayerSchema, GameCreate, Game as GameSchema
from tokens import calculate_game_points, calculate_token_points, validate_tokens

# Create tables
Base.metadata.create_all(bind=engine)

# Run migration to add points column if needed
def migrate_add_points_column():
    """Add points column to scores table if it doesn't exist"""
    try:
        conn = sqlite3.connect("doppelkopf.db")
        cursor = conn.cursor()
        cursor.execute("PRAGMA table_info(scores)")
        columns = {row[1] for row in cursor.fetchall()}
        
        if "points" not in columns:
            cursor.execute("ALTER TABLE scores ADD COLUMN points INTEGER DEFAULT 0")
            conn.commit()
            print("[Migration] Added 'points' column to scores table")
        
        conn.close()
    except Exception as e:
        print(f"[Migration] Error: {e}")

migrate_add_points_column()

app = FastAPI(title="Doppelkopf Game Logger")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Doppelkopf Game Logger API"}

@app.get("/health")
async def health():
    return {"status": "ok"}

# ==================== PLAYER ENDPOINTS ====================

@app.get("/api/players", response_model=list[PlayerSchema])
async def get_players(db: Session = Depends(get_db)):
    """Get all registered players"""
    return db.query(Player).all()

@app.post("/api/players", response_model=PlayerSchema)
async def create_player(player: PlayerCreate, db: Session = Depends(get_db)):
    """Create a new player"""
    # Check if player already exists
    existing = db.query(Player).filter(Player.name == player.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Player already exists")
    
    db_player = Player(name=player.name)
    db.add(db_player)
    db.commit()
    db.refresh(db_player)
    return db_player

@app.get("/api/players/{player_id}", response_model=PlayerSchema)
async def get_player(player_id: int, db: Session = Depends(get_db)):
    """Get a specific player"""
    player = db.query(Player).filter(Player.id == player_id).first()
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    return player

@app.delete("/api/players/{player_id}")
async def delete_player(player_id: int, db: Session = Depends(get_db)):
    """Delete a player"""
    player = db.query(Player).filter(Player.id == player_id).first()
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    db.delete(player)
    db.commit()
    return {"deleted": True}

# ==================== GAME ENDPOINTS ====================

@app.get("/api/games", response_model=list[GameSchema])
async def get_games(db: Session = Depends(get_db)):
    """Get all games"""
    return db.query(Game).order_by(Game.date.desc()).all()

@app.post("/api/games", response_model=GameSchema)
async def create_game(game: GameCreate, db: Session = Depends(get_db)):
    """Create a new game with scores"""
    # Validate all tokens
    for score in game.scores:
        if not validate_tokens(score.tokens):
            raise HTTPException(status_code=400, detail="Invalid tokens in score")
    
    # Verify all players exist
    player_ids = [score.player_id for score in game.scores]
    players = db.query(Player).filter(Player.id.in_(player_ids)).all()
    if len(players) != len(player_ids):
        raise HTTPException(status_code=400, detail="One or more players not found")
    
    # Validate winners if provided
    if game.winners:
        if len(game.winners) != len(game.scores):
            raise HTTPException(status_code=400, detail="Winners array length must match scores length")
        winners_count = sum(game.winners)
        losers_count = len(game.winners) - winners_count
        if winners_count == 0 or losers_count == 0:
            raise HTTPException(status_code=400, detail="Must have at least one winner and one loser")
    
    # Get current bock counter
    bock_counter = db.query(BockCounter).first()
    if not bock_counter:
        bock_counter = BockCounter(count=0)
        db.add(bock_counter)
        db.flush()
    
    # Check if bock is active for this game
    bock_active = bock_counter.count > 0
    multiplier = 2 if bock_active else 1
    
    # Create game
    db_game = Game(description=game.description, bock_active=bock_active)
    db.add(db_game)
    db.flush()
    
    # Decrement bock counter if active
    if bock_active:
        bock_counter.count -= 1
    
    # If activating bock, increment counter
    if game.activate_bock:
        bock_counter.count += len(player_ids)
    
    # Create scores with calculated points
    winners_count = sum(game.winners) if game.winners else 0
    losers_count = len(game.scores) - winners_count
    
    for idx, score in enumerate(game.scores):
        is_winner = game.winners[idx] if game.winners else False
        
        # Calculate points using zero-sum winner/loser calculation
        if game.winners:
            points = calculate_game_points(
                score.tokens,
                is_winner,
                winners_count,
                losers_count,
                multiplier
            )
        else:
            points = 0
        
        db_score = Score(
            game_id=db_game.id,
            player_id=score.player_id,
            tokens=score.tokens,
            points=points
        )
        db.add(db_score)
    
    db.commit()
    db.refresh(db_game)
    return db_game

@app.get("/api/games/{game_id}", response_model=GameSchema)
async def get_game(game_id: int, db: Session = Depends(get_db)):
    """Get a specific game"""
    game = db.query(Game).filter(Game.id == game_id).first()
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    return game

@app.delete("/api/games/{game_id}")
async def delete_game(game_id: int, db: Session = Depends(get_db)):
    """Delete a game"""
    game = db.query(Game).filter(Game.id == game_id).first()
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    db.delete(game)
    db.commit()
    return {"deleted": True}

# ==================== STATISTICS ENDPOINTS ====================

@app.get("/api/bock/status")
async def get_bock_status(db: Session = Depends(get_db)):
    """Get current bock status"""
    bock_counter = db.query(BockCounter).first()
    if not bock_counter:
        return {"bock_count": 0}
    return {"bock_count": bock_counter.count}

@app.get("/api/players/{player_id}/stats")
async def get_player_stats(player_id: int, db: Session = Depends(get_db)):
    """Get player statistics"""
    player = db.query(Player).filter(Player.id == player_id).first()
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    
    scores = db.query(Score).filter(Score.player_id == player_id).all()
    total_points = sum(calculate_token_points(score.tokens) for score in scores)
    
    return {
        "player_id": player_id,
        "player_name": player.name,
        "games_played": len(scores),
        "total_points": total_points,
        "average_points": total_points / len(scores) if scores else 0
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

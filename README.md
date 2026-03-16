# Doppelkopf Game Logger

A web application for documenting and tracking Doppelkopf game results with a Python FastAPI backend and React frontend.

## Features

- � **Player Management**: Register and manage persistent player profiles
- 📝 **Log Games**: Record game results with token-based scoring
- 🎯 **Token System**: Track game tokens (game, reh, contra, gegen, doppelkopf, etc.)
- 📊 **Automatic Point Calculation**: Points automatically calculated from tokens
- 📈 **Game History**: View all logged games with detailed scores
- 🗄️ **Persistent Storage**: SQL database with SQLite (dev) or PostgreSQL (prod)
- 🎨 **Material-UI**: Responsive and intuitive interface

## Token System

Available tokens and their point values:
- `0` - 0 points
- `30` - 30 points
- `60` - 60 points
- `90` - 90 points
- `game` - 120 points
- `reh` - 60 points
- `contra` - 60 points
- `gegen` - 60 points
- `doppelkopf` - 150 points
- `fuchs_gefangen` - 60 points
- `charly` - 40 points

## Workflow

1. **Register Players**: Set up all players first (minimum 2 players required)
2. **Log Games**: Record each game with tokens earned by each player
3. **View History**: Track all games and player statistics
4. **Manage Players**: Add or remove players as needed

## Project Structure

```
dokor/
├── backend/              # Python FastAPI backend
│   ├── main.py          # FastAPI application entry point
│   ├── models.py        # SQLAlchemy ORM models
│   ├── schemas.py       # Pydantic validation schemas
│   ├── database.py      # Database configuration
│   ├── requirements.txt  # Python dependencies
│   └── .env.example     # Environment variables template
│
└── frontend/            # React + Vite frontend
    ├── src/
    │   ├── pages/       # Page components
    │   ├── components/  # Reusable components
    │   ├── App.jsx      # Main app component
    │   └── main.jsx     # Entry point
    ├── package.json
    ├── vite.config.js
    └── index.html
```

## Prerequisites

- Python 3.9+
- Node.js 18+
- PostgreSQL or SQLite for database

## Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

5. Run the backend server:
```bash
python main.py
```

The backend will be available at `http://localhost:8000`
API documentation: `http://localhost:8000/docs`

## Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Development

### Running Both Services

**Terminal 1 - Backend:**
```bash
cd backend
python main.py
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Building for Production

**Backend:**
```bash
# Using gunicorn
pip install gunicorn
gunicorn main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker
```

**Frontend:**
```bash
npm run build
```

## Database Configuration

### SQLite (Default - Development)
No additional setup required. Uses `test.db` by default.

### PostgreSQL (Production)
Update `.env` file:
```
DATABASE_URL=postgresql://user:password@localhost:5432/doppelkopf
```

## API Endpoints

### Players
- `GET /api/players` - List all players
- `POST /api/players` - Create new player
- `GET /api/players/{player_id}` - Get specific player
- `DELETE /api/players/{player_id}` - Delete player

### Games
- `GET /api/games` - List all games
- `POST /api/games` - Create new game with scores
- `GET /api/games/{game_id}` - Get specific game
- `DELETE /api/games/{game_id}` - Delete game

### Statistics
- `GET /api/players/{player_id}/stats` - Get player statistics (games played, total points, average points)

## Future Enhancements

- Player management and statistics
- Leaderboards and rankings
- Game replay functionality
- Advanced filtering and search
- Export to CSV/PDF
- Player profiles with performance metrics

## License

MIT

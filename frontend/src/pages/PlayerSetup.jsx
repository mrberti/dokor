import React, { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
  IconButton,
  Stack,
  List,
  ListItem,
  ListItemText,
} from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import AddIcon from '@mui/icons-material/Add'

const PlayerSetup = ({ onPlayersUpdated, onContinue }) => {
  const [playerName, setPlayerName] = useState('')
  const [players, setPlayers] = useState([])
  const [error, setError] = useState('')

  const fetchPlayers = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/players')
      if (response.ok) {
        const data = await response.json()
        setPlayers(data)
      }
    } catch (error) {
      console.error('Error fetching players:', error)
    }
  }

  React.useEffect(() => {
    fetchPlayers()
  }, [])

  const handleAddPlayer = async (e) => {
    e.preventDefault()
    setError('')

    if (!playerName.trim()) {
      setError('Player name cannot be empty')
      return
    }

    try {
      const response = await fetch('http://localhost:8000/api/players', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: playerName }),
      })

      if (response.ok) {
        setPlayerName('')
        await fetchPlayers()
        onPlayersUpdated()
      } else {
        try {
          const data = await response.json()
          console.error('Add player error:', response.status, data)
          setError(data.detail || `Error adding player (${response.status})`)
        } catch {
          console.error('Add player error:', response.status, response.statusText)
          setError(`Error adding player (${response.status}: ${response.statusText})`)
        }
      }
    } catch (error) {
      console.error('Error:', error)
      setError('Failed to add player')
    }
  }

  const handleDeletePlayer = async (playerId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/players/${playerId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        await fetchPlayers()
        onPlayersUpdated()
      }
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const handleContinue = () => {
    if (players.length < 2) {
      setError('Please add at least 2 players')
      return
    }
    onContinue()
  }

  return (
    <Box>
      <Typography variant="h3" component="h1" gutterBottom>
        Doppelkopf Game Logger - Player Setup
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Register all players first, then you can log games
      </Typography>

      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h5" component="h2" gutterBottom>
            Add New Player
          </Typography>

          <form onSubmit={handleAddPlayer}>
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <TextField
                fullWidth
                label="Player Name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter player name"
              />
              <Button type="submit" variant="contained" startIcon={<AddIcon />}>
                Add Player
              </Button>
            </Box>
            {error && (
              <Typography color="error" variant="body2">
                {error}
              </Typography>
            )}
          </form>
        </CardContent>
      </Card>

      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h5" component="h2" gutterBottom>
            Registered Players ({players.length})
          </Typography>

          {players.length === 0 ? (
            <Typography color="text.secondary">No players registered yet</Typography>
          ) : (
            <List>
              {players.map((player) => (
                <ListItem
                  key={player.id}
                  secondaryAction={
                    <IconButton
                      edge="end"
                      aria-label="delete"
                      onClick={() => handleDeletePlayer(player.id)}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  }
                >
                  <ListItemText primary={player.name} secondary={`ID: ${player.id}`} />
                </ListItem>
              ))}
            </List>
          )}
        </CardContent>
      </Card>

      {players.length >= 2 && (
        <Button
          variant="contained"
          color="success"
          size="large"
          onClick={handleContinue}
        >
          Continue to Game Logger ({players.length} players)
        </Button>
      )}
    </Box>
  )
}

export default PlayerSetup

import React, { useState, useEffect } from 'react'
import { Box, Button, Typography, Tabs, Tab } from '@mui/material'
import GameForm from '../components/GameForm'
import GameList from '../components/GameList'
import GameStatistics from '../components/GameStatistics'
import PlayerSetup from './PlayerSetup'

const GameLogger = ({ players, onPlayersChange, onManagePlayersClick }) => {
  const [games, setGames] = useState([])
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)

  useEffect(() => {
    fetchGames()
  }, [])

  const fetchGames = async () => {
    setLoading(true)
    try {
      const response = await fetch('http://localhost:8000/api/games')
      if (response.ok) {
        const data = await response.json()
        setGames(data)
      }
    } catch (error) {
      console.error('Error fetching games:', error)
    }
    setLoading(false)
  }

  const handleAddGame = async (gameData) => {
    try {
      const response = await fetch('http://localhost:8000/api/games', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(gameData),
      })

      if (response.ok) {
        const newGame = await response.json()
        setGames([newGame, ...games])
      } else {
        const error = await response.json()
        alert(error.detail || 'Error adding game')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to add game')
    }
  }

  const handleDeleteGame = async (gameId) => {
    if (!window.confirm('Delete this game?')) return

    try {
      const response = await fetch(`http://localhost:8000/api/games/${gameId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setGames(games.filter((g) => g.id !== gameId))
      }
    } catch (error) {
      console.error('Error:', error)
    }
  }

  return (
    <Box>
      <Typography variant="h3" component="h1" gutterBottom>
        Doppelkopf Game Logger
      </Typography>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="Log Game" />
          <Tab label={`Game History (${games.length})`} />
          <Tab label="📊 Statistics" />
          <Tab label="Manage Players" />
        </Tabs>
      </Box>

      {tabValue === 0 && (
        <GameForm players={players} onSubmit={handleAddGame} />
      )}

      {tabValue === 1 && (
        <GameList games={games} loading={loading} players={players} onDeleteGame={handleDeleteGame} />
      )}

      {tabValue === 2 && (
        <GameStatistics games={games} players={players} />
      )}

      {tabValue === 3 && (
        <PlayerSetup onPlayersUpdated={onPlayersChange} onContinue={() => setTabValue(0)} />
      )}
    </Box>
  )
}

export default GameLogger

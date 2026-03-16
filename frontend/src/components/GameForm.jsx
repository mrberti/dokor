import React, { useState, useEffect } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
  Stack,
  Chip,
  FormControlLabel,
  Checkbox,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'

const TOKEN_OPTIONS = [
  { value: '0', label: '0' },
  { value: '30', label: '30' },
  { value: '60', label: '60' },
  { value: '90', label: '90' },
  { value: 'game', label: 'Game' },
  { value: 'reh', label: 'Reh' },
  { value: 'contra', label: 'Contra' },
  { value: 'gegen', label: 'Gegen' },
  { value: 'doppelkopf', label: 'Doppelkopf' },
  { value: 'fuchs_gefangen', label: 'Fuchs Gefangen' },
  { value: 'charly', label: 'Charly' },
  { value: 'null', label: 'Null' },
  { value: 'solo', label: 'Solo' },
  { value: 'bube', label: 'Bube' },
  { value: 'dame', label: 'Dame' },
  { value: 'trumpf', label: 'Trumpf' },
]

const GameForm = ({ players, onSubmit }) => {
  const [selectedTokens, setSelectedTokens] = useState([])
  const [winners, setWinners] = useState(players.map(() => false))
  const [description, setDescription] = useState('')
  const [activateBock, setActivateBock] = useState(false)
  const [bockStatus, setBockStatus] = useState(0)

  useEffect(() => {
    fetchBockStatus()
  }, [])

  useEffect(() => {
    // Reset winners when players change
    setWinners(players.map(() => false))
  }, [players])

  const fetchBockStatus = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/bock/status')
      if (response.ok) {
        const data = await response.json()
        setBockStatus(data.bock_count)
      }
    } catch (error) {
      console.error('Error fetching bock status:', error)
    }
  }

  const calculatePlayerPoints = (playerIndex) => {
    if (selectedTokens.length === 0) return 0

    const tokenCount = selectedTokens.length
    const isWinner = winners[playerIndex]
    const winnerCount = winners.filter((w) => w).length
    const loserCount = players.length - winnerCount

    if (loserCount === 0) return 0 // No losers, no game

    // Special case: if only 1 loser, they pay each winner
    if (loserCount === 1) {
      if (isWinner) {
        // Each winner gets: tokens from the single loser
        return tokenCount
      } else {
        // Single loser pays tokens to each winner
        return -tokenCount * winnerCount
      }
    }

    // Multiple losers: normal zero-sum calculation
    if (isWinner) {
      // Winner gets: token_value × (losers / winners)
      return tokenCount * (loserCount / winnerCount)
    } else {
      // Loser loses tokens
      return -tokenCount
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    // Validate at least one token selected
    if (selectedTokens.length === 0) {
      alert('Please select at least one token')
      return
    }

    // Validate at least one winner
    const winnerCount = winners.filter((w) => w).length
    if (winnerCount === 0) {
      alert('Please select at least one winner')
      return
    }

    if (winnerCount === players.length) {
      alert('Not all players can be winners. At least one must lose.')
      return
    }

    // Build scores with calculated points
    const tokenString = selectedTokens.join(',')
    const scores = players.map((player, index) => ({
      player_id: player.id,
      tokens: tokenString,
    }))

    onSubmit({
      description: description || null,
      activate_bock: activateBock,
      scores: scores,
      winners: winners, // Send winner info to backend
    })

    setDescription('')
    setActivateBock(false)
    setSelectedTokens([])
    setWinners(players.map(() => false))
    fetchBockStatus()
  }

  const toggleWinner = (index) => {
    const newWinners = [...winners]
    newWinners[index] = !newWinners[index]
    setWinners(newWinners)
  }

  return (
    <Card sx={{ mb: 4 }}>
      <CardContent>
        <Typography variant="h5" component="h2" gutterBottom>
          Log New Game
        </Typography>

        <form onSubmit={handleSubmit}>
          {bockStatus > 0 && (
            <Alert severity="info" sx={{ mb: 2 }}>
              🎲 <strong>Bock Active!</strong> {bockStatus} game{bockStatus !== 1 ? 's' : ''} remaining with doubled points
            </Alert>
          )}

          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              label="Game Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Friday night game"
            />
          </Box>

          <Box sx={{ mb: 3 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={activateBock}
                  onChange={(e) => setActivateBock(e.target.checked)}
                />
              }
              label={`Activate Bock (will double points for next ${players.length} game${players.length !== 1 ? 's' : ''})`}
            />
          </Box>

          <Typography variant="h6" gutterBottom>
            Select Tokens (for all players)
          </Typography>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
            {TOKEN_OPTIONS.filter((token) => !['solo', 'bube', 'dame', 'trumpf'].includes(token.value)).map((token) => (
              <Chip
                key={token.value}
                label={token.label}
                onClick={() => {
                  setSelectedTokens((prev) =>
                    prev.includes(token.value)
                      ? prev.filter((t) => t !== token.value)
                      : [...prev, token.value]
                  )
                }}
                color={selectedTokens.includes(token.value) ? 'primary' : 'default'}
                variant={selectedTokens.includes(token.value) ? 'filled' : 'outlined'}
              />
            ))}
          </Box>

          <Typography variant="h6" gutterBottom>
            Solo
          </Typography>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
            {TOKEN_OPTIONS.filter((token) => ['solo', 'bube', 'dame', 'trumpf'].includes(token.value)).map((token) => (
              <Chip
                key={token.value}
                label={token.label}
                onClick={() => {
                  setSelectedTokens((prev) =>
                    prev.includes(token.value)
                      ? prev.filter((t) => t !== token.value)
                      : [...prev, token.value]
                  )
                }}
                color={selectedTokens.includes(token.value) ? 'primary' : 'default'}
                variant={selectedTokens.includes(token.value) ? 'filled' : 'outlined'}
              />
            ))}
          </Box>

          {selectedTokens.length > 0 && (
            <Alert severity="success" sx={{ mb: 3 }}>
              Selected: <strong>{selectedTokens.join(', ')}</strong> ({selectedTokens.length} token{selectedTokens.length !== 1 ? 's' : ''} × 1 point = {selectedTokens.length} point{selectedTokens.length !== 1 ? 's' : ''} each)
            </Alert>
          )}

          <Typography variant="h6" gutterBottom>
            Winners & Losers
          </Typography>

          <TableContainer component={Paper} sx={{ mb: 3 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                  <TableCell>Player</TableCell>
                  <TableCell align="center">Winner?</TableCell>
                  <TableCell align="right">Points</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {players.map((player, index) => (
                  <TableRow key={player.id}>
                    <TableCell>{player.name}</TableCell>
                    <TableCell align="center">
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={winners[index]}
                            onChange={() => toggleWinner(index)}
                          />
                        }
                        label={winners[index] ? <EmojiEventsIcon sx={{ color: 'gold' }} /> : ''}
                      />
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        fontWeight: 'bold',
                        color: calculatePlayerPoints(index) > 0 ? 'green' : calculatePlayerPoints(index) < 0 ? 'red' : 'black',
                      }}
                    >
                      {calculatePlayerPoints(index) > 0 ? '+' : ''}
                      {calculatePlayerPoints(index).toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained" color="success">
              Save Game
            </Button>
          </Box>
        </form>
      </CardContent>
    </Card>
  )
}

export default GameForm

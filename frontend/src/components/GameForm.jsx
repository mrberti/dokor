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
  Badge,
} from '@mui/material'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import EditIcon from '@mui/icons-material/Edit'
import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'

const TOKEN_OPTIONS = [
  { value: '0', label: 'Schwarz' },
  { value: '30', label: '30' },
  { value: '60', label: '60' },
  { value: '90', label: '90' },
  { value: 'game', label: '120 (Spiel)' },
  { value: 're', label: 'Re' },
  { value: 'contra', label: 'Contra' },
  { value: 'gegen', label: 'Gegen' },
  { value: 'doppelkopf', label: 'Doppelkopf' },
  { value: 'fuchs_gefangen', label: 'Fuchs' },
  { value: 'charly', label: 'Charly' },
  { value: 'doppelkopf_gegen', label: 'Doppelkopf' },
  { value: 'fuchs_gegen', label: 'Fuchs' },
  { value: 'charly_gegen', label: 'Charly' },
  { value: 'solo', label: 'Solo' },
  { value: 'bube', label: '🂫 Bube' },
  { value: 'dame', label: '♕ Dame' },
  { value: 'trumpf', label: 'Trumpf' },
]

const GameForm = ({ players, onSubmit }) => {
  const [selectedTokens, setSelectedTokens] = useState([])
  const [winners, setWinners] = useState(players.map(() => false))
  const [description, setDescription] = useState('')
  const [activateBock, setActivateBock] = useState(false)
  const [bockStatus, setBockStatus] = useState(0)
  const [editingPlayerIndex, setEditingPlayerIndex] = useState(null)
  const [manualPoints, setManualPoints] = useState(players.map(() => null))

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

    // Separate gegen tokens from regular tokens
    const gegenTokens = selectedTokens.filter(t => t.includes('_gegen'))
    const regularTokens = selectedTokens.filter(t => !t.includes('_gegen'))

    let points = 0
    const isWinner = winners[playerIndex]
    const winnerCount = winners.filter((w) => w).length
    const loserCount = players.length - winnerCount

    if (loserCount === 0) return 0 // No losers, no game

    // Calculate points from regular tokens
    if (regularTokens.length > 0) {
      const tokenCount = regularTokens.length
      if (loserCount === 1) {
        if (isWinner) {
          points += tokenCount
        } else {
          points -= tokenCount * winnerCount
        }
      } else {
        if (isWinner) {
          points += tokenCount * (loserCount / winnerCount)
        } else {
          points -= tokenCount
        }
      }
    }

    // Calculate points from gegen tokens (inverted logic)
    if (gegenTokens.length > 0) {
      const tokenCount = gegenTokens.length
      if (loserCount === 1) {
        if (isWinner) {
          // Winners lose gegen tokens
          points -= tokenCount
        } else {
          // Single loser gains gegen tokens
          points += tokenCount * winnerCount
        }
      } else {
        if (isWinner) {
          // Winners lose gegen tokens
          points -= tokenCount * (loserCount / winnerCount)
        } else {
          // Losers gain gegen tokens
          points += tokenCount
        }
      }
    }

    return points
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    // Build scores with calculated points and manual token adjustments
    const baseTokenString = selectedTokens.join(',')
    const scores = players.map((player, index) => {
      let tokens = baseTokenString
      
      // Add manual tokens if points were manually adjusted
      if (manualPoints[index] !== null) {
        const calculatedPoints = calculatePlayerPoints(index)
        const pointDifference = manualPoints[index] - calculatedPoints
        
        // Add "manual" tokens for positive adjustments, "manual_negative" for negative
        if (pointDifference > 0) {
          const manualTokens = Array(Math.abs(Math.round(pointDifference))).fill('manual').join(',')
          tokens = tokens ? `${tokens},${manualTokens}` : manualTokens
        } else if (pointDifference < 0) {
          const manualTokens = Array(Math.abs(Math.round(pointDifference))).fill('manual_negative').join(',')
          tokens = tokens ? `${tokens},${manualTokens}` : manualTokens
        }
      }
      
      return {
        player_id: player.id,
        tokens: tokens,
      }
    })

    onSubmit({
      description: description || null,
      activate_bock: activateBock,
      scores: scores,
      winners: winners, // Send winner info to backend
      manual_points: manualPoints, // Send manual points override
    })

    setDescription('')
    setActivateBock(false)
    setSelectedTokens([])
    setWinners(players.map(() => false))
    setEditingPlayerIndex(null)
    setManualPoints(players.map(() => null))
    fetchBockStatus()
  }

  const toggleWinner = (index) => {
    const newWinners = [...winners]
    newWinners[index] = !newWinners[index]
    setWinners(newWinners)
  }

  const adjustManualPoints = (index, delta) => {
    const newManualPoints = [...manualPoints]
    const currentValue = newManualPoints[index] !== null ? newManualPoints[index] : calculatePlayerPoints(index)
    newManualPoints[index] = currentValue + delta
    setManualPoints(newManualPoints)
  }

  const handleTokenClick = (tokenValue) => {
    setSelectedTokens((prev) => {
      const isSelected = prev.includes(tokenValue)
      let newTokens = isSelected
        ? prev.filter((t) => t !== tokenValue)
        : [...prev, tokenValue]

      // Special handling for Fuchs and Charly - allow up to 2 selections
      if (tokenValue === 'fuchs_gefangen' || tokenValue === 'charly' || tokenValue === 'fuchs_gegen' || tokenValue === 'charly_gegen') {
        const count = prev.filter(t => t === tokenValue).length
        if (count < 2) {
          newTokens = [...prev, tokenValue]
        } else {
          newTokens = prev.filter(t => t !== tokenValue)
        }
        return newTokens
      }

      // Special handling for Doppelkopf - allow up to 5 selections
      if (tokenValue === 'doppelkopf' || tokenValue === 'doppelkopf_gegen') {
        const count = prev.filter(t => t === tokenValue).length
        if (count < 5) {
          newTokens = [...prev, tokenValue]
        } else {
          newTokens = prev.filter(t => t !== tokenValue)
        }
        return newTokens
      }

      // Cascading activation rules: when selecting a token, automatically activate higher valued ones
      if (!isSelected) {
        // When adding '0', also add '30', '60', '90', 'game'
        if (tokenValue === '0') {
          if (!newTokens.includes('30')) newTokens = [...newTokens, '30']
          if (!newTokens.includes('60')) newTokens = [...newTokens, '60']
          if (!newTokens.includes('90')) newTokens = [...newTokens, '90']
          if (!newTokens.includes('game')) newTokens = [...newTokens, 'game']
        }
        // When adding '30', also add '60', '90', 'game'
        else if (tokenValue === '30') {
          if (!newTokens.includes('60')) newTokens = [...newTokens, '60']
          if (!newTokens.includes('90')) newTokens = [...newTokens, '90']
          if (!newTokens.includes('game')) newTokens = [...newTokens, 'game']
        }
        // When adding '60', also add '90', 'game'
        else if (tokenValue === '60') {
          if (!newTokens.includes('90')) newTokens = [...newTokens, '90']
          if (!newTokens.includes('game')) newTokens = [...newTokens, 'game']
        }
        // When adding '90', also add 'game'
        else if (tokenValue === '90') {
          if (!newTokens.includes('game')) newTokens = [...newTokens, 'game']
        }
      }

      return newTokens
    })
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
            Spielergebnis
          </Typography>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
            {TOKEN_OPTIONS.filter((token) => !['doppelkopf', 'fuchs_gefangen', 'charly', 'doppelkopf_gegen', 'fuchs_gegen', 'charly_gegen', 'solo', 'bube', 'dame', 'trumpf'].includes(token.value)).map((token) => {
              const count = ['fuchs_gefangen', 'charly', 'doppelkopf'].includes(token.value) ? selectedTokens.filter(t => t === token.value).length : 0
              return (
                <Chip
                  key={token.value}
                  label={count > 0 ? `${token.label} ×${count}` : token.label}
                  onClick={() => handleTokenClick(token.value)}
                  color={selectedTokens.includes(token.value) ? 'primary' : 'default'}
                  variant={selectedTokens.includes(token.value) ? 'filled' : 'outlined'}
                />
              )
            })}
          </Box>

          <Typography variant="h6" gutterBottom>
            Tacken (Gewinner)
          </Typography>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
            {TOKEN_OPTIONS.filter((token) => ['doppelkopf', 'fuchs_gefangen', 'charly'].includes(token.value)).map((token) => {
              const count = selectedTokens.filter(t => t === token.value).length
              return (
                <Box key={token.value} sx={{ position: 'relative', display: 'inline-block' }}>
                  <Badge badgeContent={count > 0 ? count : null} color="primary">
                    <Chip
                      label={token.label}
                      onClick={() => handleTokenClick(token.value)}
                      color={selectedTokens.includes(token.value) ? 'primary' : 'default'}
                      variant={selectedTokens.includes(token.value) ? 'filled' : 'outlined'}
                    />
                  </Badge>
                </Box>
              )
            })}
          </Box>

          <Typography variant="h6" gutterBottom>
            Tacken (Gegen)
          </Typography>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
            {TOKEN_OPTIONS.filter((token) => ['doppelkopf_gegen', 'fuchs_gegen', 'charly_gegen'].includes(token.value)).map((token) => {
              const count = selectedTokens.filter(t => t === token.value).length
              return (
                <Box key={token.value} sx={{ position: 'relative', display: 'inline-block' }}>
                  <Badge badgeContent={count > 0 ? count : null} color="primary">
                    <Chip
                      label={token.label}
                      onClick={() => handleTokenClick(token.value)}
                      color={selectedTokens.includes(token.value) ? 'primary' : 'default'}
                      variant={selectedTokens.includes(token.value) ? 'filled' : 'outlined'}
                    />
                  </Badge>
                </Box>
              )
            })}
          </Box>

          <Typography variant="h6" gutterBottom>
            Solo
          </Typography>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
            {TOKEN_OPTIONS.filter((token) => ['solo', 'bube', 'dame', 'trumpf'].includes(token.value)).map((token) => (
              <Chip
                key={token.value}
                label={token.label}
                onClick={() => handleTokenClick(token.value)}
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
                  <TableCell align="center">Edit</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {players.map((player, index) => {
                  const displayPoints = manualPoints[index] !== null ? manualPoints[index] : calculatePlayerPoints(index)
                  return (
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
                          color: displayPoints > 0 ? 'green' : displayPoints < 0 ? 'red' : 'black',
                        }}
                      >
                        {editingPlayerIndex === index ? (
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1 }}>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => adjustManualPoints(index, -1)}
                            >
                              <RemoveIcon />
                            </Button>
                            <Box sx={{ minWidth: 50, textAlign: 'center' }}>
                              {displayPoints > 0 ? '+' : ''}
                              {displayPoints.toFixed(2)}
                            </Box>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => adjustManualPoints(index, 1)}
                            >
                              <AddIcon />
                            </Button>
                          </Box>
                        ) : (
                          <>
                            {displayPoints > 0 ? '+' : ''}
                            {displayPoints.toFixed(2)}
                          </>
                        )}
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          size="small"
                          variant={editingPlayerIndex === index ? 'contained' : 'outlined'}
                          onClick={() =>
                            editingPlayerIndex === index
                              ? setEditingPlayerIndex(null)
                              : setEditingPlayerIndex(index)
                          }
                        >
                          <EditIcon />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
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

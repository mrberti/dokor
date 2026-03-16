import React from 'react'
import {
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  CircularProgress,
  Button,
  IconButton,
  Chip,
} from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'

const GameList = ({ games, loading, players, onDeleteGame }) => {
  if (loading) {
    return <CircularProgress />
  }

  if (games.length === 0) {
    return (
      <Typography variant="body1" color="text.secondary">
        No games logged yet. Log your first game!
      </Typography>
    )
  }

  const getPlayerName = (playerId) => {
    return players.find((p) => p.id === playerId)?.name || 'Unknown'
  }

  const calculatePoints = (tokens) => {
    if (!tokens) return 0
    const tokenList = tokens.split(',').filter((t) => t.trim())
    return tokenList.length
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {games.map((game) => {
        const multiplier = game.bock_active ? 2 : 1
        return (
          <Card key={game.id}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Typography variant="h6">
                      Game #{game.id}
                      {game.description && ` - ${game.description}`}
                    </Typography>
                    {game.bock_active && (
                      <Chip label="🎲 BOCK" color="primary" size="small" />
                    )}
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    Date: {new Date(game.date).toLocaleDateString()} {new Date(game.date).toLocaleTimeString()}
                  </Typography>
                </Box>
                <IconButton color="error" size="small" onClick={() => onDeleteGame(game.id)}>
                  <DeleteIcon />
                </IconButton>
              </Box>

              <TableContainer component={Paper} sx={{ mt: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                      <TableCell>Player</TableCell>
                      <TableCell>Tokens</TableCell>
                      <TableCell align="right">Points{multiplier > 1 && ` (×${multiplier})`}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {game.scores.map((score) => (
                      <TableRow key={score.id}>
                        <TableCell>{getPlayerName(score.player_id)}</TableCell>
                        <TableCell>{score.tokens || '-'}</TableCell>
                        <TableCell align="right" sx={{ color: score.points > 0 ? 'green' : score.points < 0 ? 'red' : 'black', fontWeight: 'bold' }}>
                          {score.points > 0 ? '+' : ''}{score.points}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        )
      })}
    </Box>
  )
}

export default GameList

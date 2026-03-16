import React, { useState, useEffect } from 'react'
import {
  Box,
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
  LinearProgress,
  Chip,
} from '@mui/material'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'

const GameStatistics = ({ games, players }) => {
  const [stats, setStats] = useState([])

  useEffect(() => {
    calculateStats()
  }, [games, players])

  const calculateStats = () => {
    const playerStats = {}

    // Initialize stats for all players
    players.forEach((player) => {
      playerStats[player.id] = {
        player_id: player.id,
        player_name: player.name,
        games_played: 0,
        total_points: 0,
        average_points: 0,
      }
    })

    // Calculate totals from games
    games.forEach((game) => {
      game.scores.forEach((score) => {
        if (playerStats[score.player_id]) {
          // Use the points field from the backend (already has multiplier applied)
          const points = score.points || 0

          playerStats[score.player_id].games_played += 1
          playerStats[score.player_id].total_points += points
        }
      })
    })

    // Calculate averages
    Object.keys(playerStats).forEach((playerId) => {
      const stat = playerStats[playerId]
      stat.average_points =
        stat.games_played > 0 ? (stat.total_points / stat.games_played).toFixed(2) : 0
    })

    // Sort by total points descending
    const sortedStats = Object.values(playerStats).sort(
      (a, b) => b.total_points - a.total_points
    )

    setStats(sortedStats)
  }

  if (stats.length === 0 || games.length === 0) {
    return (
      <Typography variant="body1" color="text.secondary">
        No games logged yet. Log your first game to see statistics!
      </Typography>
    )
  }

  const maxPoints = Math.max(...stats.map((s) => s.total_points), 1)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Card>
        <CardContent>
          <Typography variant="h5" component="h2" gutterBottom>
            Overall Statistics
          </Typography>

          <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
            <Card variant="outlined" sx={{ flex: 1 }}>
              <CardContent sx={{ py: 1 }}>
                <Typography color="text.secondary" variant="body2">
                  Total Games
                </Typography>
                <Typography variant="h6">{games.length}</Typography>
              </CardContent>
            </Card>
            <Card variant="outlined" sx={{ flex: 1 }}>
              <CardContent sx={{ py: 1 }}>
                <Typography color="text.secondary" variant="body2">
                  Total Points
                </Typography>
                <Typography variant="h6">
                  {stats.reduce((sum, s) => sum + s.total_points, 0)}
                </Typography>
              </CardContent>
            </Card>
            <Card variant="outlined" sx={{ flex: 1 }}>
              <CardContent sx={{ py: 1 }}>
                <Typography color="text.secondary" variant="body2">
                  Players
                </Typography>
                <Typography variant="h6">{stats.length}</Typography>
              </CardContent>
            </Card>
          </Box>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h5" component="h2" gutterBottom>
            Player Rankings
          </Typography>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                  <TableCell align="center" width={50}>
                    Rank
                  </TableCell>
                  <TableCell>Player</TableCell>
                  <TableCell align="center">Games</TableCell>
                  <TableCell align="right">Total Points</TableCell>
                  <TableCell align="right">Avg Points</TableCell>
                  <TableCell width={250}>Progress</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {stats.map((stat, index) => (
                  <TableRow key={stat.player_id} hover>
                    <TableCell align="center">
                      {index < 3 ? (
                        <Chip
                          icon={<EmojiEventsIcon />}
                          label={index + 1}
                          color={
                            index === 0 ? 'warning' : index === 1 ? 'info' : 'default'
                          }
                          size="small"
                        />
                      ) : (
                        <Typography variant="body2">{index + 1}</Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ fontWeight: index === 0 ? 'bold' : 'normal' }}>
                      {stat.player_name}
                    </TableCell>
                    <TableCell align="center">{stat.games_played}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                      {stat.total_points}
                    </TableCell>
                    <TableCell align="right">{stat.average_points}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={(stat.total_points / maxPoints) * 100}
                          sx={{ flex: 1, height: 8, borderRadius: 4 }}
                        />
                        <Typography variant="caption">{stat.total_points}</Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  )
}

export default GameStatistics

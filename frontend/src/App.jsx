import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import Container from '@mui/material/Container'
import { useState, useEffect, useRef } from 'react'
import PlayerSetup from './pages/PlayerSetup'
import GameLogger from './pages/GameLogger'

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
})

function App() {
  const [step, setStep] = useState('players') // 'players' or 'games'
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(false)
  const isInitialLoad = useRef(true)

  useEffect(() => {
    fetchPlayers()
  }, [])

  const fetchPlayers = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/players')
      if (response.ok) {
        const data = await response.json()
        setPlayers(data)
        // Only auto-advance on initial load with existing players
        if (data.length > 0 && step === 'players' && isInitialLoad.current) {
          setStep('games')
        }
        isInitialLoad.current = false
      }
    } catch (error) {
      console.error('Error fetching players:', error)
    }
  }

  const handlePlayersUpdated = () => {
    fetchPlayers()
  }

  const goToPlayerSetup = () => {
    setStep('players')
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {step === 'players' || players.length === 0 ? (
          <PlayerSetup onPlayersUpdated={handlePlayersUpdated} onContinue={() => setStep('games')} />
        ) : (
          <GameLogger players={players} onPlayersChange={handlePlayersUpdated} onManagePlayersClick={goToPlayerSetup} />
        )}
      </Container>
    </ThemeProvider>
  )
}

export default App

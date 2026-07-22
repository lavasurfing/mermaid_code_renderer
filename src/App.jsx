import React, { useEffect, useRef, useState } from 'react'
import mermaid from 'mermaid'
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Paper,
  TextField,
  Button,
  Alert,
  IconButton,
  Divider,
  useTheme,
  createTheme,
  ThemeProvider,
  CssBaseline,
  Dialog,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Chip,
  Card,
  CardContent,
} from '@mui/material'
import CodeIcon from '@mui/icons-material/Code'
import ImageIcon from '@mui/icons-material/Image'
import SaveAltIcon from '@mui/icons-material/SaveAlt'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import BubbleChartIcon from '@mui/icons-material/BubbleChart'
import FullscreenIcon from '@mui/icons-material/Fullscreen'
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit'
import MenuBookIcon from '@mui/icons-material/MenuBook'
import AccountCircleIcon from '@mui/icons-material/AccountCircle'
import FolderOpenIcon from '@mui/icons-material/FolderOpen'
import DownloadIcon from '@mui/icons-material/Download'

const defaultText = `flowchart TD
    A[Start Your Journey] --> B{What sparks joy today?}

    B -->|Creativity| C[Sketch Ideas<br/>🌟]
    B -->|Adventure| D[Explore Unknowns<br/>🗺️]
    B -->|Learning| E[Dive Deep<br/>📚]
    B -->|Rest| F[Flow Freely<br/>☕]

    C --> G[Let Ideas Branch Wildly]
    D --> G
    E --> G
    F --> G

    G --> H{Branching Paths Emerge}

    H --> I[Follow Curiosity<br/>→]
    H --> J[Connect Dots<br/>🔄]
    H --> K[Embrace Chaos<br/>🌊]

    I --> L[Unexpected Discoveries]
    J --> L
    K --> L

    L --> M[Keep Flowing...]
    M --> N[No Dead Ends<br/>Only New Beginnings]

    style A fill:#e0f7fa
    style G fill:#f3e5f5
    style L fill:#e8f5e9
    style N fill:#fff3e0`

function GuidePage() {
  const [guideText, setGuideText] = useState('')

  useEffect(() => {
    fetch('/guide.txt')
      .then((response) => response.text())
      .then((text) => setGuideText(text))
      .catch(() => setGuideText('Guide content could not be loaded.'))
  }, [])

  const sections = guideText
    .split(/\n\s*\n/)
    .map((section) => section.trim())
    .filter(Boolean)

  return (
    <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'auto' }}>
      <Typography variant="h4" fontWeight={700}>
        Mermaid Flowchart Guide
      </Typography>
      <Typography color="text.secondary">
        A practical guide to creating professional-looking flowcharts with Mermaid.
      </Typography>

      {sections.map((section, index) => {
        const lines = section.split('\n')
        const title = lines[0]
        const body = lines.slice(1).join('\n')

        return (
          <Card key={index} variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {title}
              </Typography>
              <Typography
                component="pre"
                sx={{
                  whiteSpace: 'pre-wrap',
                  fontFamily: '"Fira Code", monospace',
                  bgcolor: 'grey.100',
                  p: 1.5,
                  borderRadius: 1,
                  color: 'text.primary',
                }}
              >
                {body || 'Use this section as a reference while building your diagram.'}
              </Typography>
            </CardContent>
          </Card>
        )
      })}
    </Box>
  )
}

function AppContent({ darkMode, onToggleDarkMode }) {
  const [code, setCode] = useState(defaultText)
  const [error, setError] = useState(null)
  const [activeView, setActiveView] = useState('editor')
  const [isPreviewFullscreen, setIsPreviewFullscreen] = useState(false)
  const containerRef = useRef(null)
  const theme = useTheme()

  const projects = [
    { name: 'Product Roadmap', type: 'Flowchart' },
    { name: 'Team Workflow', type: 'Sequence' },
    { name: 'Idea Map', type: 'Mindmap' },
  ]

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      flowchart: {
        useMaxWidth: true,
        htmlLabels: true,
      },
    })
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      renderMermaid()
    }, 300)
    return () => clearTimeout(timer)
  }, [code])

  async function renderMermaid() {
    try {
      setError(null)
      const id = `mermaid-${Date.now()}`
      const normalizedCode = code.replace(/\r\n/g, '\n').replace(/\n/g, '<br/>').trim()

      if (typeof mermaid.parse === 'function') {
        await mermaid.parse(normalizedCode)
      }

      let svg = ''

      if (typeof mermaid.render === 'function') {
        const res = await mermaid.render(id, normalizedCode)
        if (typeof res === 'string') svg = res
        else if (res && typeof res === 'object') svg = res.svg || String(res)
        else svg = String(res)
      } else if (mermaid.mermaidAPI && typeof mermaid.mermaidAPI.render === 'function') {
        const res = mermaid.mermaidAPI.render(id, normalizedCode)
        svg = (res && res.svg) || String(res)
      } else {
        throw new Error('Mermaid render API not available in this build')
      }

      if (containerRef.current) containerRef.current.innerHTML = svg
    } catch (e) {
      setError(e?.str || e?.message || String(e))
      if (containerRef.current) containerRef.current.innerHTML = ''
    }
  }

  function handleChange(e) {
    setCode(e.target.value)
  }

  function download(format) {
    if (format === 'md') {
      const md = '```mermaid\n' + code + '\n```\n'
      const blob = new Blob([md], { type: 'text/markdown' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'diagram.md'
      a.click()
      URL.revokeObjectURL(url)
    } else if (format === 'svg') {
      const svg = containerRef.current?.innerHTML || ''
      const blob = new Blob([svg], { type: 'image/svg+xml' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'diagram.svg'
      a.click()
      URL.revokeObjectURL(url)
    } else if (format === 'png' || format === 'jpg') {
      const svgElement = containerRef.current?.querySelector('svg')
      if (!svgElement) return

      const serializer = new XMLSerializer()
      const svgMarkup = serializer.serializeToString(svgElement)
      const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const width = img.naturalWidth || svgElement.clientWidth || 1600
        const height = img.naturalHeight || svgElement.clientHeight || 900
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, width, height)
        ctx.drawImage(img, 0, 0, width, height)
        canvas.toBlob((imageBlob) => {
          if (!imageBlob) return
          const exportUrl = URL.createObjectURL(imageBlob)
          const a = document.createElement('a')
          a.href = exportUrl
          a.download = `diagram.${format}`
          a.click()
          URL.revokeObjectURL(exportUrl)
          URL.revokeObjectURL(url)
        }, format === 'jpg' ? 'image/jpeg' : 'image/png')
      }
      img.onerror = () => {
        URL.revokeObjectURL(url)
      }
      img.src = url
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <AppBar position="static" elevation={2} sx={{ zIndex: theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <BubbleChartIcon sx={{ mr: 1.5 }} />
          <Typography variant="h6" component="div" sx={{ fontWeight: 700, letterSpacing: '-0.5px' }}>
            Mermaid Diagram Editor
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <IconButton color="inherit" onClick={onToggleDarkMode}>
            {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Paper
          elevation={2}
          sx={{
            width: 280,
            p: 2,
            borderRadius: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            backgroundColor: theme.palette.mode === 'dark' ? 'grey.900' : 'grey.100',
          }}
        >
          <Box>
            <Typography variant="overline" color="text.secondary">
              Signed in as
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <AccountCircleIcon color="primary" />
              <Typography variant="subtitle1" fontWeight={700}>
                demo_user
              </Typography>
            </Stack>
          </Box>

          <Divider />

          <Box>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
              Projects
            </Typography>
            <List dense disablePadding>
              {projects.map((project) => (
                <ListItem key={project.name} disablePadding>
                  <ListItemButton>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <FolderOpenIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText primary={project.name} secondary={project.type} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Box>

          <Divider />

          <Button
            variant="outlined"
            startIcon={<MenuBookIcon />}
            onClick={() => setActiveView(activeView === 'guide' ? 'editor' : 'guide')}
          >
            {activeView === 'guide' ? 'Back to Editor' : 'Open Guide'}
          </Button>
        </Paper>

        <Box sx={{ flex: 1, p: 2, overflow: 'hidden', backgroundColor: theme.palette.background.default }}>
          {activeView === 'guide' ? (
            <Paper elevation={3} sx={{ height: '100%', borderRadius: 2, overflow: 'hidden' }}>
              <GuidePage />
            </Paper>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 2 }}>
              <Paper elevation={3} sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRadius: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 1.5, backgroundColor: theme.palette.mode === 'dark' ? 'grey.900' : 'grey.100' }}>
                  <CodeIcon color="primary" />
                  <Typography variant="subtitle1" fontWeight={600}>
                    Mermaid Code
                  </Typography>
                </Box>
                <Divider />
                <TextField
                  value={code}
                  onChange={handleChange}
                  multiline
                  fullWidth
                  variant="outlined"
                  placeholder="Type your Mermaid diagram code here..."
                  sx={{
                    flex: 1,
                    '& .MuiInputBase-root': {
                      flex: 1,
                      height: '100%',
                      alignItems: 'flex-start',
                      fontFamily: '"Fira Code", "Consolas", monospace',
                      fontSize: 14,
                    },
                    '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                  }}
                />
                <Divider />
                <Box sx={{ display: 'flex', gap: 1, px: 2, py: 1.5, flexWrap: 'wrap' }}>
                  <Button variant="contained" startIcon={<SaveAltIcon />} onClick={() => download('md')} size="small">
                    Download MD
                  </Button>
                  <Button variant="outlined" startIcon={<ImageIcon />} onClick={() => download('svg')} size="small">
                    Download SVG
                  </Button>
                  <Button variant="outlined" startIcon={<DownloadIcon />} onClick={() => download('png')} size="small">
                    Download PNG
                  </Button>
                  <Button variant="outlined" startIcon={<DownloadIcon />} onClick={() => download('jpg')} size="small">
                    Download JPG
                  </Button>
                </Box>
              </Paper>

              <Paper elevation={3} sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRadius: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 1.5, backgroundColor: theme.palette.mode === 'dark' ? 'grey.900' : 'grey.100' }}>
                  <ImageIcon color="primary" />
                  <Typography variant="subtitle1" fontWeight={600}>
                    Live Preview
                  </Typography>
                  <Box sx={{ flexGrow: 1 }} />
                  <IconButton onClick={() => setIsPreviewFullscreen(true)} size="small">
                    <FullscreenIcon />
                  </IconButton>
                </Box>
                <Divider />
                <Box sx={{ flex: 1, overflow: 'auto', p: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.palette.mode === 'dark' ? '#1e1e1e' : '#fafafa' }}>
                  {error ? (
                    <Alert severity="error" sx={{ maxWidth: '100%', wordBreak: 'break-word' }}>
                      {error}
                    </Alert>
                  ) : (
                    <Box ref={containerRef} sx={{ '& svg': { maxWidth: '100%', height: 'auto' } }} />
                  )}
                </Box>
              </Paper>
            </Box>
          )}
        </Box>
      </Box>

      <Dialog fullScreen open={isPreviewFullscreen} onClose={() => setIsPreviewFullscreen(false)}>
        <AppBar position="relative">
          <Toolbar>
            <Typography sx={{ flex: 1 }} variant="h6">
              Fullscreen Preview
            </Typography>
            <Button color="inherit" startIcon={<FullscreenExitIcon />} onClick={() => setIsPreviewFullscreen(false)}>
              Exit Fullscreen
            </Button>
          </Toolbar>
        </AppBar>
        <Box sx={{ p: 3, height: '100%', overflow: 'auto', backgroundColor: theme.palette.mode === 'dark' ? '#121212' : '#f5f7fb' }}>
          {error ? (
            <Alert severity="error">{error}</Alert>
          ) : (
            <Box ref={containerRef} sx={{ display: 'flex', justifyContent: 'center', '& svg': { maxWidth: '100%', height: 'auto' } }} />
          )}
        </Box>
      </Dialog>
    </Box>
  )
}

export default function App() {
  const [darkMode, setDarkMode] = useState(false)

  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: {
        main: '#1976d2',
      },
      secondary: {
        main: '#9c27b0',
      },
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    },
    shape: {
      borderRadius: 8,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
          },
        },
      },
    },
  })

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppContent darkMode={darkMode} onToggleDarkMode={() => setDarkMode(!darkMode)} />
    </ThemeProvider>
  )
}

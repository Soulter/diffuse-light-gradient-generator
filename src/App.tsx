import { useState, useRef, useEffect } from 'react';
import { ThemeProvider, createTheme, CssBaseline, Box, Typography, Button } from '@mui/material';
import { Download as DownloadIcon, Code as CodeIcon } from '@mui/icons-material';
import html2canvas from 'html2canvas';

import type { GradientPoint, TextOverlayConfig } from './types';
import MeshPreview from './components/MeshPreview';
import ControlPanel from './components/ControlPanel';
import PresetManager from './components/PresetManager';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#000000' },
    background: { default: '#f9f9fb', paper: '#ffffff' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  shape: { borderRadius: 12 },
});

const generateId = () => Math.random().toString(36).substr(2, 9);

const INITIAL_POINTS: GradientPoint[] = [
  { id: generateId(), color: '#e0c3fc', positionX: 20, positionY: 45, size: 85 },
  { id: generateId(), color: '#e8b4b8', positionX: 45, positionY: 55, size: 75 },
  { id: generateId(), color: '#fce5cd', positionX: 85, positionY: 80, size: 85 },
];

export default function App() {
  const [points, setPoints] = useState<GradientPoint[]>(() => {
    try {
      const saved = localStorage.getItem('mesh_current_state');
      if (saved && JSON.parse(saved).points) return JSON.parse(saved).points;
    } catch {}
    return INITIAL_POINTS;
  });

  const [backgroundColor, setBackgroundColor] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('mesh_current_state');
      return saved ? JSON.parse(saved).backgroundColor || '#ffffff' : '#ffffff';
    } catch {
      return '#ffffff';
    }
  });
  
  const [texts, setTexts] = useState<TextOverlayConfig[]>(() => {
    try {
      const saved = localStorage.getItem('mesh_current_state');
      if (saved && JSON.parse(saved).texts) return JSON.parse(saved).texts;
    } catch {}
    return [
      {
        id: crypto.randomUUID(),
        content: 'MESH\nGRADIENT',
        positionX: 50,
        positionY: 50,
        fontSize: 80,
        color: '#ffffff',
        fontFamily: 'Inter',
        fontWeight: 800
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('mesh_current_state', JSON.stringify({ points, backgroundColor, texts }));
  }, [points, backgroundColor, texts]);
  
  const previewRef = useRef<HTMLDivElement>(null);

  const handleLoadPreset = (preset: { points?: GradientPoint[], backgroundColor?: string, texts?: TextOverlayConfig[] }) => {
    setPoints(preset.points || []);
    setBackgroundColor(preset.backgroundColor || '#ffffff');
    setTexts(preset.texts || []);
  };

  useEffect(() => {
    texts.forEach(text => {
      if (!text.fontFamily) return;
      const linkId = `google-font-${text.fontFamily.replace(/\s+/g, '-')}`;
      if (document.getElementById(linkId)) return;

      const link = document.createElement('link');
      link.id = linkId;
      link.href = `https://fonts.googleapis.com/css2?family=${text.fontFamily.replace(/\s+/g, '+')}:wght@100;300;400;500;700;900&display=swap`;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    });
  }, [texts]);

  const handleUpdatePoint = (id: string, updated: Partial<GradientPoint>) => {
    setPoints(points.map(p => (p.id === id ? { ...p, ...updated } : p)));
  };

  const handleAddPoint = () => {
    setPoints([
      ...points,
      { id: generateId(), color: '#d3f8e2', positionX: 50, positionY: 50, size: 50 },
    ]);
  };

  const handleRemovePoint = (id: string) => {
    setPoints(points.filter(p => p.id !== id));
  };

  const handleUpdateText = (id: string, updated: Partial<TextOverlayConfig>) => {
    setTexts(prev => prev.map(t => t.id === id ? { ...t, ...updated } : t));
  };

  const handleAddText = () => {
    setTexts(prev => [...prev, {
      id: crypto.randomUUID(),
      content: 'NEW TEXT',
      positionX: 50,
      positionY: 50,
      fontSize: 60,
      color: '#ffffff',
      fontFamily: 'Inter',
      fontWeight: 700
    }]);
  };

  const handleRemoveText = (id: string) => {
    setTexts(prev => prev.filter(t => t.id !== id));
  };

  const hexToRgba = (hex: string, alpha: number) => {
    let c = hex.startsWith('#') ? hex.slice(1) : hex;
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const r = parseInt(c.slice(0, 2), 16);
    const g = parseInt(c.slice(2, 4), 16);
    const b = parseInt(c.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const generateCSS = () => {
    const gradients = points.map(
      (p) => `radial-gradient(at ${p.positionX}% ${p.positionY}%, ${p.color} 0px, ${hexToRgba(p.color, 0)} ${p.size}%)`
    );
    const code = `background-color: ${backgroundColor};\nbackground-image:\n  ${gradients.join(',\n  ')};`;
    return code;
  };

  const exportCSS = async () => {
    try {
      await navigator.clipboard.writeText(generateCSS());
      alert('CSS copied to clipboard!');
    } catch(err) {
      console.error(err);
      alert('Failed to copy, please try again.');
    }
  };

  const exportPNG = async () => {
    if (!previewRef.current) return;
    try {
      const canvas = await html2canvas(previewRef.current, { 
        scale: 2, 
        useCORS: true,
        backgroundColor: backgroundColor 
      });
      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = 'mesh-gradient.png';
      link.click();
    } catch (err) {
      console.error('Export PNG failed', err);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
        
        {/* Left Preview Area */}
        <Box sx={{ 
          flex: 1, 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          bgcolor: '#eaeaef',
          p: 6
        }}>
          <Box sx={{ 
            width: '100%', 
            maxWidth: 800, 
            aspectRatio: '16/9', 
            borderRadius: 2,
            overflow: 'hidden',
            boxShadow: '0 24px 48px rgba(0,0,0,0.08)'
          }}>
            <MeshPreview 
              ref={previewRef}
              points={points} 
              backgroundColor={backgroundColor} 
              onUpdatePoint={handleUpdatePoint}
              texts={texts}
              onUpdateText={handleUpdateText}
            />
          </Box>
        </Box>

        {/* Right Control Panel */}
        <Box sx={{ 
          width: 400, 
          minWidth: 400,
          bgcolor: 'background.paper', 
          borderLeft: '1px solid rgba(0,0,0,0.08)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.02)',
          zIndex: 10
        }}>
          <Box sx={{ p: 3, borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
            <Typography variant="h5" fontWeight="600" gutterBottom>
              Diffuse Light Generator
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Elegant diffuse light gradient generator
            </Typography>
          </Box>
          
          <Box sx={{ flex: 1, overflowY: 'auto', p: 0 }}>
            <Box sx={{ p: 3, pb: 0 }}>
              <PresetManager 
                currentPoints={points}
                currentBackgroundColor={backgroundColor}
                currentTexts={texts}
                onLoadPreset={handleLoadPreset}
              />
            </Box>
            <ControlPanel
              points={points}
              backgroundColor={backgroundColor}
              setBackgroundColor={setBackgroundColor}
              texts={texts}
              onUpdateText={handleUpdateText}
              onAddText={handleAddText}
              onRemoveText={handleRemoveText}
              onUpdatePoint={handleUpdatePoint}
              onRemovePoint={handleRemovePoint}
              onAddPoint={handleAddPoint}
            />
          </Box>

          <Box sx={{ p: 3, borderTop: '1px solid rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<CodeIcon />}
                onClick={exportCSS}
                sx={{ py: 1.5, fontWeight: 600, borderRadius: 2 }}
              >
                Copy CSS
              </Button>
              <Button
                fullWidth
                variant="contained"
                startIcon={<DownloadIcon />}
                onClick={exportPNG}
                sx={{ py: 1.5, fontWeight: 600, borderRadius: 2, boxShadow: 'none' }}
                disableElevation
              >
                Export PNG
              </Button>
            </Box>
            <Typography variant="caption" color="text.secondary" align="center" sx={{ mt: 1 }}>
              Made by <a href="https://github.com/Soulter" target="_blank" rel="noreferrer" style={{color: 'inherit', textDecoration: 'underline'}}>Soulter</a> with ❤️.
            </Typography>
          </Box>
        </Box>

      </Box>
    </ThemeProvider>
  );
}

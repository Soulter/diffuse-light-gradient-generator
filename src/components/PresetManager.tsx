import { useRef } from 'react';
import { 
  Box, Typography, Stack, IconButton, Tooltip
} from '@mui/material';
import { 
  Download as DownloadIcon,
  Upload as UploadIcon
} from '@mui/icons-material';
import type { GradientPoint, TextOverlayConfig } from '../types';

interface PresetManagerProps {
  currentPoints: GradientPoint[];
  currentBackgroundColor: string;
  currentTexts: TextOverlayConfig[];
  onLoadPreset: (preset: { points: GradientPoint[], backgroundColor: string, texts: TextOverlayConfig[] }) => void;
}

export default function PresetManager({
  currentPoints,
  currentBackgroundColor,
  currentTexts,
  onLoadPreset
}: PresetManagerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const currentState = {
      points: currentPoints,
      backgroundColor: currentBackgroundColor,
      texts: currentTexts
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentState, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "mesh-state.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (imported && imported.points && imported.backgroundColor) {
          onLoadPreset(imported);
        } else {
          alert('Invalid state file format');
        }
      } catch (err) {
        console.error('Failed to import config', err);
        alert('Invalid config file');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <Box sx={{ p: 2, bgcolor: 'rgba(0,0,0,0.02)', borderRadius: 2, mb: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
          WORKSPACE CONFIG
        </Typography>
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="Import JSON">
            <IconButton size="small" onClick={() => fileInputRef.current?.click()}>
              <UploadIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Export JSON">
            <IconButton size="small" onClick={handleExport}>
              <DownloadIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

      <input 
        type="file" 
        accept=".json" 
        style={{ display: 'none' }} 
        ref={fileInputRef}
        onChange={handleImport}
      />
    </Box>
  );
}
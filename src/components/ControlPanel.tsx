import { useState } from 'react';
import { 
  Box, Typography, Slider, IconButton, Stack, Paper, TextField, Button,
  Divider, Tooltip, Collapse
} from '@mui/material';
import { 
  DeleteOutline as DeleteIcon, 
  Add as AddIcon,
  KeyboardArrowDown,
  KeyboardArrowUp
} from '@mui/icons-material';
import type { GradientPoint, TextOverlayConfig } from '../types';

interface ControlPanelProps {
  points: GradientPoint[];
  backgroundColor: string;
  setBackgroundColor: (color: string) => void;
  texts: TextOverlayConfig[];
  onUpdateText: (id: string, updated: Partial<TextOverlayConfig>) => void;
  onAddText: () => void;
  onRemoveText: (id: string) => void;
  onUpdatePoint: (id: string, updated: Partial<GradientPoint>) => void;
  onRemovePoint: (id: string) => void;
  onAddPoint: () => void;
}

export default function ControlPanel({
  points,
  backgroundColor,
  setBackgroundColor,
  texts,
  onUpdateText,
  onAddText,
  onRemoveText,
  onUpdatePoint,
  onRemovePoint,
  onAddPoint
}: ControlPanelProps) {
  return (
    <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box>
        <Typography variant="subtitle2" color="text.secondary" fontWeight={600} gutterBottom>
          BACKGROUND COLOR
        </Typography>
        <Stack direction="row" spacing={2} alignItems="center">
          <input 
            type="color" 
            value={backgroundColor}
            onChange={(e) => setBackgroundColor(e.target.value)}
            style={{ width: 40, height: 40, border: 'none', borderRadius: 8, cursor: 'pointer', padding: 0 }}
          />
          <TextField 
            size="small" 
            value={backgroundColor}
            onChange={(e) => setBackgroundColor(e.target.value)}
            sx={{ flex: 1, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
          />
        </Stack>
      </Box>

      <Divider />

      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
          TEXT OVERLAYS
        </Typography>
        <Button 
          size="small" 
          startIcon={<AddIcon />} 
          onClick={onAddText}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Add Text
        </Button>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {texts.map((textConfig, index) => (
          <TextControlItem 
            key={textConfig.id} 
            textConfig={textConfig} 
            index={index}
            onUpdate={(updated) => onUpdateText(textConfig.id, updated)} 
            onRemove={() => onRemoveText(textConfig.id)} 
          />
        ))}
      </Box>

      <Divider />

      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>
          GRADIENT POINTS
        </Typography>
        <Button 
          size="small" 
          startIcon={<AddIcon />} 
          onClick={onAddPoint}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Add Point
        </Button>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {points.map((point, index) => (
          <PointControlItem 
            key={point.id} 
            point={point} 
            index={index}
            onUpdate={(updated) => onUpdatePoint(point.id, updated)} 
            onRemove={() => onRemovePoint(point.id)} 
          />
        ))}
      </Box>
    </Box>
  );
}

function TextControlItem({ 
  textConfig, 
  index,
  onUpdate, 
  onRemove 
}: { 
  textConfig: TextOverlayConfig;
  index: number;
  onUpdate: (u: Partial<TextOverlayConfig>) => void;
  onRemove: () => void;
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <Paper 
      variant="outlined" 
      sx={{ 
        p: 2, 
        borderRadius: 2, 
        borderColor: 'rgba(0,0,0,0.08)',
        background: 'transparent',
        transition: 'all 0.2s',
        '&:hover': {
          borderColor: 'rgba(0,0,0,0.15)',
        }
      }}
    >
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={expanded ? 2 : 0}>
        <Typography variant="body2" fontWeight={500}>
          Text {index + 1}
        </Typography>
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="Expand Controls">
            <IconButton size="small" onClick={() => setExpanded(!expanded)}>
              {expanded ? <KeyboardArrowUp fontSize="small" /> : <KeyboardArrowDown fontSize="small" />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Remove Text">
            <IconButton size="small" color="error" onClick={onRemove}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

      <Collapse in={expanded}>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField 
            label="Content (\n for new line)"
            size="small" 
            multiline
            rows={2}
            fullWidth
            value={textConfig.content}
            onChange={(e) => onUpdate({ content: e.target.value })}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
          />

          <TextField 
            label="Google Font Name"
            size="small" 
            fullWidth
            value={textConfig.fontFamily}
            onChange={(e) => onUpdate({ fontFamily: e.target.value })}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
          />

          <Stack direction="row" spacing={2} alignItems="center">
            <input 
              type="color" 
              value={textConfig.color}
              onChange={(e) => onUpdate({ color: e.target.value })}
              style={{ width: 40, height: 40, border: 'none', borderRadius: 8, cursor: 'pointer', padding: 0 }}
            />
            <Box flex={1}>
              <Typography variant="caption" color="text.secondary" display="block">
                Font Size ({textConfig.fontSize}px)
              </Typography>
              <Slider 
                size="small"
                value={textConfig.fontSize} 
                onChange={(_, value) => onUpdate({ fontSize: value as number })} 
                min={12} max={300} 
                sx={{ py: 0 }}
              />
            </Box>
          </Stack>

          <Box>
            <Typography variant="caption" color="text.secondary" display="block">
              Font Weight ({textConfig.fontWeight})
            </Typography>
            <Slider 
              size="small"
              value={textConfig.fontWeight} 
              onChange={(_, value) => onUpdate({ fontWeight: value as number })} 
              min={100} max={900} step={100}
              marks
            />
          </Box>
        </Stack>
      </Collapse>
    </Paper>
  );
}

function PointControlItem({ 
  point, 
  index,
  onUpdate, 
  onRemove 
}: { 
  point: GradientPoint;
  index: number;
  onUpdate: (u: Partial<GradientPoint>) => void;
  onRemove: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Paper 
      variant="outlined" 
      sx={{ 
        p: 2, 
        borderRadius: 2, 
        borderColor: 'rgba(0,0,0,0.08)',
        background: 'transparent',
        transition: 'all 0.2s',
        '&:hover': {
          borderColor: 'rgba(0,0,0,0.15)',
        }
      }}
    >
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={expanded ? 2 : 0}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box 
            sx={{ 
              width: 24, height: 24, borderRadius: '50%', 
              backgroundColor: point.color, 
              boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.1)' 
            }} 
          />
          <Typography variant="body2" fontWeight={500}>
            Point {index + 1}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="Expand Controls">
            <IconButton size="small" onClick={() => setExpanded(!expanded)}>
              {expanded ? <KeyboardArrowUp fontSize="small" /> : <KeyboardArrowDown fontSize="small" />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Remove Point">
            <IconButton size="small" color="error" onClick={onRemove}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

      <Collapse in={expanded}>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <Stack direction="row" spacing={2} alignItems="center">
            <input 
              type="color" 
              value={point.color}
              onChange={(e) => onUpdate({ color: e.target.value })}
              style={{ width: 36, height: 36, border: 'none', borderRadius: 8, cursor: 'pointer', padding: 0 }}
            />
            <TextField 
              size="small" 
              value={point.color}
              onChange={(e) => onUpdate({ color: e.target.value })}
              sx={{ flex: 1, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
          </Stack>

          <Box>
            <Typography variant="caption" color="text.secondary" gutterBottom display="block">
              Position X ({point.positionX}%)
            </Typography>
            <Slider 
              size="small"
              value={point.positionX} 
              onChange={(_, value) => onUpdate({ positionX: value as number })} 
              min={0} max={100} 
            />
          </Box>

          <Box>
            <Typography variant="caption" color="text.secondary" gutterBottom display="block">
              Position Y ({point.positionY}%)
            </Typography>
            <Slider 
              size="small"
              value={point.positionY} 
              onChange={(_, value) => onUpdate({ positionY: value as number })} 
              min={0} max={100} 
            />
          </Box>

          <Box>
            <Typography variant="caption" color="text.secondary" gutterBottom display="block">
              Spread Size ({point.size}%)
            </Typography>
            <Slider 
              size="small"
              value={point.size} 
              onChange={(_, value) => onUpdate({ size: value as number })} 
              min={10} max={150} 
            />
          </Box>
        </Stack>
      </Collapse>
    </Paper>
  );
}
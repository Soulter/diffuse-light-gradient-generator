import { forwardRef, useRef, useState } from 'react';
import { Box } from '@mui/material';
import type { GradientPoint, TextOverlayConfig } from '../types';

interface MeshPreviewProps {
  points: GradientPoint[];
  backgroundColor: string;
  onUpdatePoint?: (id: string, updated: Partial<GradientPoint>) => void;
  texts?: TextOverlayConfig[];
  onUpdateText?: (id: string, updated: Partial<TextOverlayConfig>) => void;
}

const MeshPreview = forwardRef<HTMLDivElement, MeshPreviewProps>(
  ({ points, backgroundColor, onUpdatePoint, texts = [], onUpdateText }, ref) => {
    const localRef = useRef<HTMLDivElement>(null);
    const [snapGuides, setSnapGuides] = useState({ x: false, y: false });

    const setRefs = (node: HTMLDivElement) => {
      localRef.current = node;
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    };
    
    const hexToRgba = (hex: string, alpha: number) => {
      let c = hex.startsWith('#') ? hex.slice(1) : hex;
      if (c.length === 3) c = c.split('').map(x => x + x).join('');
      const r = parseInt(c.slice(0, 2), 16);
      const g = parseInt(c.slice(2, 4), 16);
      const b = parseInt(c.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    const gradients = points.map(
      (p) => `radial-gradient(at ${p.positionX}% ${p.positionY}%, ${p.color} 0px, ${hexToRgba(p.color, 0)} ${p.size}%)`
    );

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, pointId: string) => {
      e.preventDefault();
      const onPointerMove = (moveEv: PointerEvent) => {
        if (!localRef.current || !onUpdatePoint) return;
        const rect = localRef.current.getBoundingClientRect();
        let x = ((moveEv.clientX - rect.left) / rect.width) * 100;
        let y = ((moveEv.clientY - rect.top) / rect.height) * 100;
        x = Math.max(0, Math.min(100, x));
        y = Math.max(0, Math.min(100, y));
        onUpdatePoint(pointId, { positionX: Math.round(x * 10) / 10, positionY: Math.round(y * 10) / 10 });
      };
      const onPointerUp = () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
      };
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
    };

    const handleTextPointerDown = (e: React.PointerEvent<HTMLDivElement>, textId: string) => {
      e.preventDefault();
      const onPointerMove = (moveEv: PointerEvent) => {
        if (!localRef.current || !onUpdateText) return;
        const rect = localRef.current.getBoundingClientRect();
        let x = ((moveEv.clientX - rect.left) / rect.width) * 100;
        let y = ((moveEv.clientY - rect.top) / rect.height) * 100;
        x = Math.max(0, Math.min(100, x));
        y = Math.max(0, Math.min(100, y));

        let snappedX = Math.round(x * 10) / 10;
        let snappedY = Math.round(y * 10) / 10;
        let isSnapX = false;
        let isSnapY = false;

        // Snapping logic with 3% tolerance
        if (Math.abs(snappedX - 50) < 3) {
          snappedX = 50;
          isSnapX = true;
        }
        if (Math.abs(snappedY - 50) < 3) {
          snappedY = 50;
          isSnapY = true;
        }

        setSnapGuides({ x: isSnapX, y: isSnapY });
        onUpdateText(textId, { positionX: snappedX, positionY: snappedY });
      };
      
      const onPointerUp = () => {
        setSnapGuides({ x: false, y: false });
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
      };
      
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
    };

    return (
      <Box
        ref={setRefs}
        sx={{
          width: '100%',
          height: '100%',
          backgroundColor,
          backgroundImage: gradients.join(', '),
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Snapping Guides */}
        {snapGuides.x && (
          <Box data-html2canvas-ignore="true" sx={{ position: 'absolute', top: 0, left: '50%', width: '1px', height: '100%', bgcolor: 'rgba(0,0,0,0.1)', zIndex: 1, pointerEvents: 'none', borderLeft: '1px dashed #fff', mixBlendMode: 'difference' }} />
        )}
        {snapGuides.y && (
          <Box data-html2canvas-ignore="true" sx={{ position: 'absolute', top: '50%', left: 0, width: '100%', height: '1px', bgcolor: 'rgba(0,0,0,0.1)', zIndex: 1, pointerEvents: 'none', borderTop: '1px dashed #fff', mixBlendMode: 'difference' }} />
        )}

        {points.map((p) => (
          <Box
            key={p.id}
            data-html2canvas-ignore="true"
            onPointerDown={(e) => handlePointerDown(e, p.id)}
            sx={{
              position: 'absolute',
              left: `${p.positionX}%`,
              top: `${p.positionY}%`,
              width: 24,
              height: 24,
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              border: '2px solid white',
              backgroundColor: p.color,
              boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
              cursor: 'grab',
              '&:active': { cursor: 'grabbing' },
              zIndex: 10,
              transition: 'transform 0.1s ease',
              '&:hover': {
                transform: 'translate(-50%, -50%) scale(1.2)'
              }
            }}
          />
        ))}

        {texts.map((textConfig) => (
          <Box
            key={textConfig.id}
            onPointerDown={(e) => handleTextPointerDown(e, textConfig.id)}
            sx={{
              position: 'absolute',
              left: `${textConfig.positionX}%`,
              top: `${textConfig.positionY}%`,
              transform: 'translate(-50%, -50%)',
              color: textConfig.color,
              fontSize: `${textConfig.fontSize}px`,
              fontWeight: textConfig.fontWeight,
              fontFamily: `"${textConfig.fontFamily}", sans-serif`,
              cursor: 'grab',
              '&:active': { cursor: 'grabbing' },
              zIndex: 5,
              whiteSpace: 'pre-wrap',
              textAlign: 'center',
              lineHeight: 1.2,
              userSelect: 'none'
            }}
          >
            {textConfig.content}
          </Box>
        ))}
      </Box>
    );
  }
);

MeshPreview.displayName = 'MeshPreview';

export default MeshPreview;
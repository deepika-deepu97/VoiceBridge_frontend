import { BotCustomization } from '../../types/botCustomization';

export type MascotState =
  | 'idle'
  | 'attentive'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'success'
  | 'error';

export type MascotSize = 'compact' | 'medium' | 'hero' | 'studio';

export interface VoiceBridgeMascotProps {
  state?: MascotState;
  size?: MascotSize;
  waveOnMount?: boolean;
  interactive?: boolean;
  allowDragRotate?: boolean;
  customization?: BotCustomization;
  scrollProgress?: number;
  reducedMotion?: boolean;
  showStateBadge?: boolean;
  onClick?: () => void;
  className?: string;
}


import React from 'react';
import {
  AudioLines,
  ArrowDown,
  ArrowLeft,
  BatteryMedium,
  Check,
  ChevronDown,
  ChevronRight,
  CirclePlus,
  Clock3,
  Heart,
  Home,
  Library,
  ListMusic,
  MoreHorizontal,
  Music2,
  Pause,
  Play,
  Repeat2,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  Wifi,
  X,
  Zap,
  Settings,
  User,
  Menu,
  Grid,
  Mic,
  Headphones,
  Star,
  Download,
  Share2,
  Flag,
  Trash2,
  Edit2,
  Copy,
  Link2,
  Loader2,
  RefreshCw,
  Minus,
  Plus,
  ChevronUp,
  ChevronLeft,
  Filter,
  Layout,
  List,
  MoreVertical,
  Camera,
  Move,
  History,
  ChevronDown as ChevronDownIcon,
} from 'lucide-react-native';
import { TextComponent } from './Text';
import { useTheme } from '../../hooks/useTheme';

export type IconName =
  | 'audio-lines'
  | 'arrow-down'
  | 'arrow-left'
  | 'battery'
  | 'check'
  | 'chevron-down'
  | 'chevron-right'
  | 'chevron-up'
  | 'chevron-left'
  | 'circle-plus'
  | 'clock'
  | 'heart'
  | 'home'
  | 'library'
  | 'list-music'
  | 'more-horizontal'
  | 'music'
  | 'pause'
  | 'play'
  | 'repeat'
  | 'search'
  | 'shuffle'
  | 'skip-back'
  | 'skip-forward'
  | 'sliders'
  | 'sparkles'
  | 'volume'
  | 'wifi'
  | 'x'
  | 'zap'
  | 'settings'
  | 'user'
  | 'menu'
  | 'grid'
  | 'mic'
  | 'headphones'
  | 'star'
  | 'download'
  | 'share'
  | 'flag'
  | 'trash'
  | 'edit'
  | 'copy'
  | 'link'
  | 'loader'
  | 'refresh'
  | 'minus'
  | 'plus'
  | 'filter'
  | 'layout'
  | 'list'
  | 'more-vertical'
  | 'camera'
  | 'drag'
  | 'history'
  | 'keyboard-arrow-down';

const iconMap: Record<IconName, React.ComponentType<any>> = {
  'audio-lines': AudioLines,
  'arrow-down': ArrowDown,
  'arrow-left': ArrowLeft,
  'battery': BatteryMedium,
  'check': Check,
  'chevron-down': ChevronDown,
  'chevron-right': ChevronRight,
  'chevron-up': ChevronUp,
  'chevron-left': ChevronLeft,
  'circle-plus': CirclePlus,
  'clock': Clock3,
  'heart': Heart,
  'home': Home,
  'library': Library,
  'list-music': ListMusic,
  'more-horizontal': MoreHorizontal,
  'music': Music2,
  'pause': Pause,
  'play': Play,
  'repeat': Repeat2,
  'search': Search,
  'shuffle': Shuffle,
  'skip-back': SkipBack,
  'skip-forward': SkipForward,
  'sliders': SlidersHorizontal,
  'sparkles': Sparkles,
  'volume': Volume2,
  'wifi': Wifi,
  'x': X,
  'zap': Zap,
  'settings': Settings,
  'user': User,
  'menu': Menu,
  'grid': Grid,
  'mic': Mic,
  'headphones': Headphones,
  'star': Star,
  'download': Download,
  'share': Share2,
  'flag': Flag,
  'trash': Trash2,
  'edit': Edit2,
  'copy': Copy,
  'link': Link2,
  'loader': Loader2,
  'refresh': RefreshCw,
  'minus': Minus,
  'plus': Plus,
  'filter': Filter,
  'layout': Layout,
  'list': List,
  'more-vertical': MoreVertical,
  'camera': Camera,
  'drag': Move,
  'history': History,
  'keyboard-arrow-down': ChevronDownIcon,
};

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  weight?: 'thin' | 'light' | 'regular' | 'medium' | 'bold' | 'fill';
  fill?: string;
  strokeWidth?: number;
  testID?: string;
  style?: any;
}

export const Icon = React.forwardRef<React.ComponentRef<typeof AudioLines>, IconProps>(
  (
    {
      name,
      size = 20,
      color,
      weight = 'regular',
      fill,
      strokeWidth = 2,
      testID,
      style,
    },
    ref
  ) => {
    const { colors } = useTheme();
    const Component = iconMap[name];
    const resolvedColor = color ? (colors[color as keyof typeof colors] ?? color) : colors.white;

    if (!Component) {
      console.warn(`Icon "${name}" not found in icon map`);
      return <TextComponent testID={testID} style={style}>?</TextComponent>;
    }

    return (
      <Component
        ref={ref as any}
        size={size}
        color={resolvedColor}
        strokeWidth={strokeWidth}
        fill={fill ? (colors[fill as keyof typeof colors] ?? fill) : undefined}
        testID={testID}
        style={style}
      />
    );
  }
);

Icon.displayName = 'Icon';

export const Icons = {
  AudioLines,
  ArrowDown,
  ArrowLeft,
  BatteryMedium,
  Check,
  ChevronDown,
  ChevronRight,
  CirclePlus,
  Clock3,
  Heart,
  Home,
  Library,
  ListMusic,
  MoreHorizontal,
  Music2,
  Pause,
  Play,
  Repeat2,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  Wifi,
  X,
  Zap,
  Settings,
  User,
  Menu,
  Grid,
  Mic,
  Headphones,
  Star,
  Download,
  Share2,
  Flag,
  Trash2,
  Edit2,
  Copy,
  Link2,
  Loader2,
  RefreshCw,
  Minus,
  Plus,
  Filter,
  Layout,
  List,
  ChevronUp,
  ChevronLeft,
  MoreVertical,
};

export function createIconComponent(name: IconName) {
  const Component = iconMap[name];
  if (!Component) return () => null;
  return (props: IconProps) => <Icon name={name} {...props} />;
}
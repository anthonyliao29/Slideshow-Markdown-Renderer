export type ViewMode = 'normal' | 'present' | 'edit';

export interface SlideSection {
  header: string;
  content: string;
}

export interface TableData {
  columnHeaders?: string[];
  rowHeaders?: string[];
  data: string[][];
  hasColumnHeaders: boolean;
  hasRowHeaders: boolean;
}

export interface SlideObject {
  id: string;
  title: string;
  content: string;
  layout: 'basic' | 'two-column' | 'grid' | 'title' | 'header' | 'text-image' | 'image' | 'table' | 'video' | 'text-video';
  sections?: SlideSection[];
  tableData?: TableData;
  metadata: {
    author?: string;
    lessonLength?: string;
    date?: string;
    activityType?: string;
  };
}

export interface SlideShowComponentProps {
  markdownContent: string;
  selectedTheme: 'caution-tape' | 'cyber' | 'default' | 'kids-stem' | 'ocean' | 'caution-tape-robotics';
  containerClassName?: string;
  height?: string;
  width?: string;
  currentMode?: ViewMode;
  activeSlideIndex?: number;
  onSlideChange?: (slideIndex: number) => void;
  onThemeChange?: (theme: string) => void;
  onPresentationStart?: () => void;
  onPresentationEnd?: () => void;
  onModeChange?: (mode: ViewMode) => void;
}

export interface ThemeConfig {
  name: 'caution-tape' | 'cyber' | 'default' | 'kids-stem' | 'ocean' | 'caution-tape-robotics';
  cssClass: string;
}

export interface LayoutProps {
  title: string;
  content: string;
  theme: string;
  currentMode?: ViewMode;
  pageNumber?: number | null;
  headerContext?: string | null;
  metadata?: {
    author?: string;
    lessonLength?: string;
    date?: string;
    activityType?: string;
  };
}

export interface MarkdownEditorProps {
  content: string;
  onContentChange: (content: string) => void;
  onCursorPositionChange: (position: number) => void;
}

export interface EditModeLayoutProps {
  markdownContent: string;
  selectedTheme: 'caution-tape' | 'cyber' | 'default' | 'kids-stem' | 'ocean' | 'caution-tape-robotics';
  activeSlideIndex: number;
  onContentChange: (content: string) => void;
  onCursorPositionChange: (position: number) => void;
} 
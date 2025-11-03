import { useState, useEffect, useMemo } from 'react';
import { SlideShowComponent } from './index';
import EditModeLayout from './components/EditModeLayout';
import LayoutGuide from './components/LayoutGuide';
import type { ViewMode } from './types';
import { calculateSlideFromCursor, debounce } from './utils/cursor-slide-mapper';
import { manageBlobReferences } from './utils/image-paste-handler';
import './App.css';
// Import demo lesson content as raw string at build time
import demoContent from './assets/demolessons/DemoLesson1.md?raw';

function App() {
  const [currentMode, setCurrentMode] = useState<ViewMode>('normal');
  const [markdownContent, setMarkdownContent] = useState(demoContent);
  const [cursorPosition, setCursorPosition] = useState(0);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [showLayoutGuide, setShowLayoutGuide] = useState(false);

  const [selectedTheme, setSelectedTheme] = useState<'caution-tape' | 'cyber' | 'default' | 'kids-stem' | 'ocean' | 'caution-tape-robotics'>('caution-tape-robotics');

  const handleSlideChange = (slideIndex: number) => {
    console.log(`Current slide: ${slideIndex + 1}`);
  };

  const handleThemeChange = (theme: string) => {
    setSelectedTheme(theme as any);
    console.log(`Theme changed to: ${theme}`);
  };

  const handleModeChange = (newMode: ViewMode) => {
    setCurrentMode(newMode);
    console.log(`Mode changed to: ${newMode}`);
  };

  const handleContentChange = (newContent: string) => {
    setMarkdownContent(newContent);
  };

  const handleCursorPositionChange = (position: number) => {
    setCursorPosition(position);
  };

  const handleLayoutGuideToggle = () => {
    setShowLayoutGuide(!showLayoutGuide);
  };

  // Calculate maximum slide index based on content
  const maxSlideIndex = useMemo(() => {
    const slideDelimiter = '---';
    const separators = markdownContent.split(slideDelimiter);
    // Number of slides = number of segments created by splitting on separators
    // For N separators, there are N+1 segments, so max index is N
    const totalSlides = separators.length;
    const maxIndex = Math.max(0, totalSlides - 1);
    
    return maxIndex;
  }, [markdownContent]);

  // Debounced cursor position tracking
  const debouncedCursorUpdate = useMemo(
    () => debounce((position: number) => {
      const slideIndex = calculateSlideFromCursor(markdownContent, position, maxSlideIndex);
      setActiveSlideIndex(slideIndex);
    }, 100),
    [markdownContent, maxSlideIndex]
  );

  // Update active slide when cursor position changes
  useEffect(() => {
    debouncedCursorUpdate(cursorPosition);
  }, [cursorPosition, debouncedCursorUpdate]);

  // Cleanup blob references when component unmounts
  useEffect(() => {
    return () => {
      manageBlobReferences('cleanup');
    };
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>Markdown Slideshow Component Demo</h1>
        
        <div className="controls">
          <label>
            Theme:
            <select 
              value={selectedTheme} 
              onChange={(e) => setSelectedTheme(e.target.value as any)}
            >
              <option value="caution-tape-robotics">Caution Tape Robotics</option>
              <option value="default">Default</option>
              <option value="cyber">Cyber</option>
              <option value="caution-tape">Caution Tape</option>
              <option value="kids-stem">Kids STEM</option>
              <option value="ocean">Ocean</option>
            </select>
          </label>
          
          {currentMode === 'edit' && (
            <button
              className="mode-button"
              onClick={handleLayoutGuideToggle}
              aria-label="Open layout guide"
            >
              Layout Guide
            </button>
          )}
          
          <button
            className={`mode-button ${currentMode === 'edit' ? 'active' : ''}`}
            onClick={() => handleModeChange(currentMode === 'edit' ? 'normal' : 'edit')}
            aria-label={currentMode === 'edit' ? "Exit edit mode" : "Enter edit mode"}
          >
            {currentMode === 'edit' ? "Exit Edit" : "Edit"}
          </button>
          
          {currentMode !== 'edit' && (
            <button
              className={`mode-button ${currentMode === 'present' ? 'active' : ''}`}
              onClick={() => handleModeChange(currentMode === 'present' ? 'normal' : 'present')}
              aria-label={currentMode === 'present' ? "Exit present mode" : "Enter present mode"}
            >
              {currentMode === 'present' ? "Exit Present" : "Present"}
            </button>
          )}
        </div>
      </header>

      <main className="App-main">
        {currentMode === 'normal' && (
          <SlideShowComponent
            markdownContent={markdownContent}
            selectedTheme={selectedTheme}
            currentMode={currentMode}
            onSlideChange={handleSlideChange}
            onThemeChange={handleThemeChange}
            onModeChange={handleModeChange}
            height="600px"
            width="100%"
          />
        )}
        
        {currentMode === 'present' && (
          <SlideShowComponent
            markdownContent={markdownContent}
            selectedTheme={selectedTheme}
            currentMode={currentMode}
            onSlideChange={handleSlideChange}
            onThemeChange={handleThemeChange}
            onModeChange={handleModeChange}
            height="100vh"
            width="100vw"
          />
        )}
        
        {currentMode === 'edit' && (
          <EditModeLayout
            markdownContent={markdownContent}
            selectedTheme={selectedTheme}
            activeSlideIndex={activeSlideIndex}
            onContentChange={handleContentChange}
            onCursorPositionChange={handleCursorPositionChange}
          />
        )}
      </main>

      <LayoutGuide
        isOpen={showLayoutGuide}
        onClose={() => setShowLayoutGuide(false)}
      />
    </div>
  );
}

export default App;

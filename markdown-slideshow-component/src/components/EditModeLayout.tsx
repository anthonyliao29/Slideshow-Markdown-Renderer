import React from 'react';
import { SlideShowComponent } from '../index';
import MarkdownEditor from './MarkdownEditor';
import type { EditModeLayoutProps } from '../types';

const EditModeLayout: React.FC<EditModeLayoutProps> = ({
  markdownContent,
  selectedTheme,
  activeSlideIndex,
  onContentChange,
  onCursorPositionChange
}) => {
  return (
    <div className="edit-mode-container">
      <div className="editor-panel">
        <MarkdownEditor
          content={markdownContent}
          onContentChange={onContentChange}
          onCursorPositionChange={onCursorPositionChange}
        />
      </div>
      
      <div className="viewer-panel">
        <div className="viewer-header">
          <h3>Live Preview</h3>
          <span className="slide-indicator">
            Slide {activeSlideIndex + 1}
          </span>
        </div>
        <div className="viewer-content">
          <SlideShowComponent
            markdownContent={markdownContent}
            selectedTheme={selectedTheme}
            currentMode="edit"
            activeSlideIndex={activeSlideIndex}
            height="100%"
            width="100%"
          />
        </div>
      </div>
    </div>
  );
};

export default EditModeLayout;
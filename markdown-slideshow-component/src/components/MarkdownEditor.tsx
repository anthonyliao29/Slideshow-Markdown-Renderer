import React, { type ChangeEvent, useEffect, useRef } from 'react';
import type { MarkdownEditorProps } from '../types';
import { handleImagePaste } from '../utils/image-paste-handler';

const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  content,
  onContentChange,
  onCursorPositionChange
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = event.target.value;
    const cursorPosition = event.target.selectionStart;
    
    onContentChange(newContent);
    onCursorPositionChange(cursorPosition);
  };

  const handleSelectionChange = (event: Event) => {
    const target = event.target as HTMLTextAreaElement;
    onCursorPositionChange(target.selectionStart);
  };

  const handleKeyUp = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const target = event.target as HTMLTextAreaElement;
    onCursorPositionChange(target.selectionStart);
  };

  const handleMouseUp = (event: React.MouseEvent<HTMLTextAreaElement>) => {
    const target = event.target as HTMLTextAreaElement;
    onCursorPositionChange(target.selectionStart);
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    handleImagePaste(event.nativeEvent, (markdown: string) => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      const cursorPosition = textarea.selectionStart;
      const textBefore = content.substring(0, cursorPosition);
      const textAfter = content.substring(textarea.selectionEnd);
      const newContent = textBefore + markdown + textAfter;
      
      onContentChange(newContent);
      
      // Update cursor position to after the inserted markdown
      setTimeout(() => {
        if (textarea) {
          const newPosition = cursorPosition + markdown.length;
          textarea.setSelectionRange(newPosition, newPosition);
          onCursorPositionChange(newPosition);
        }
      }, 0);
    });
  };

  // Add selection change listener for more precise cursor tracking
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.addEventListener('select', handleSelectionChange);
      return () => {
        textarea.removeEventListener('select', handleSelectionChange);
      };
    }
  }, []);

  return (
    <div className="markdown-editor-container">
      <div className="markdown-editor-header">
        <h3>Markdown Editor</h3>
        <span className="editor-hint">Edit your presentation content here</span>
      </div>
      <textarea
        ref={textareaRef}
        className="markdown-editor"
        value={content}
        onChange={handleChange}
        onKeyUp={handleKeyUp}
        onMouseUp={handleMouseUp}
        onPaste={handlePaste}
        placeholder="Enter your markdown content here..."
        spellCheck={false}
        wrap="soft"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
      />
      <div className="markdown-editor-footer">
        <span className="character-count">
          {content.length} characters
        </span>
        <span className="slide-hint">
          Use --- to separate slides
        </span>
      </div>
    </div>
  );
};

export default MarkdownEditor;
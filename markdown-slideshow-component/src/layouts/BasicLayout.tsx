import React from 'react';
import type { LayoutProps } from '../types';

const BasicLayout: React.FC<LayoutProps> = ({ title, content, theme, metadata, currentMode = 'normal', pageNumber, headerContext }) => {
  // Calculate dynamic font size based only on number of content lines (not line length)
  const calculateItemSizing = (content: string): { fontSize: string, lineHeight: string } => {
    // In present mode, CSS handles scaling via --scale-factor, so use base sizes
    if (currentMode === 'present') {
      return {
        fontSize: 'var(--font-size-base)',
        lineHeight: '1.4'
      };
    }
    // Count actual content lines (filter out empty lines)
    const contentLines = content.split('\n').filter(line => line.trim() !== '').length;
    
    // Estimate available space for basic layout (single column, full width)
    const availableHeight = 350; // More height available in basic layout
    const padding = 16; // 0.5rem padding top/bottom = ~16px
    const contentHeight = availableHeight - padding;
    
    // Calculate target line height in pixels based on actual content lines
    const targetLineHeightPx = Math.max(contentHeight / contentLines, 10); // Minimum 10px line height
    
    // Convert to font size and relative line height
    let fontSize: number;
    let lineHeight: string;
    
    if (targetLineHeightPx >= 20) {
      // Plenty of space - largest sizes for basic layout
      fontSize = 1.1; // 17.6px
      lineHeight = '1.5';
    } else if (targetLineHeightPx >= 16) {
      // Good space - large sizes
      fontSize = 1.0; // 16px
      lineHeight = '1.4';
    } else if (targetLineHeightPx >= 14) {
      // Moderate space
      fontSize = 0.95; // 15.2px
      lineHeight = '1.3';
    } else if (targetLineHeightPx >= 12) {
      // Limited space
      fontSize = 0.9; // 14.4px
      lineHeight = '1.2';
    } else {
      // Very limited space
      fontSize = 0.85; // 13.6px
      lineHeight = '1.1';
    }
    
    return {
      fontSize: `${fontSize}rem`,
      lineHeight
    };
  };

  // Helper function to process inline formatting (bold text)
  const processInlineFormatting = (text: string): JSX.Element[] => {
    // First, process bold text by replacing **text** with <strong> elements
    let processedText = text.replace(/\*\*([^*]+)\*\*/g, (match, content) => {
      return `<BOLD>${content}</BOLD>`;
    });
    
    // Then, process italic text by replacing *text* with <em> elements
    processedText = processedText.replace(/\*([^*]+)\*/g, (match, content) => {
      return `<ITALIC>${content}</ITALIC>`;
    });
    
    // Then, process link text by replacing [text](url) with <a> elements
    processedText = processedText.replace(/(?<!!)\[([^\]]+)\]\(([^)]+)\)/g, (match, linkText, url) => {
      return `<LINK>${linkText}|${url}</LINK>`;
    });
    
    // Then, process bare URLs (but not if they're part of image/video syntax or already in LINK tags)
    processedText = processedText.replace(/(?<!![)(?<!![【[^\]]*]\()(?<!<LINK>[^<]*\|)https?:\/\/[^\s<>[\]]+(?![^<]*<\/LINK>)/g, (match) => {
      return `<LINK>${match}|${match}</LINK>`;
    });
    
    // Split by our temporary tags and convert to JSX
    const parts = processedText.split(/(<BOLD>[^<]+<\/BOLD>|<ITALIC>[^<]+<\/ITALIC>|<LINK>[^<]+<\/LINK>)/);
    return parts.map((part, idx) => {
      if (part.startsWith('<BOLD>') && part.endsWith('</BOLD>')) {
        const content = part.slice(6, -7); // Remove <BOLD> and </BOLD>
        return <strong key={idx}>{content}</strong>;
      } else if (part.startsWith('<ITALIC>') && part.endsWith('</ITALIC>')) {
        const content = part.slice(8, -9); // Remove <ITALIC> and </ITALIC>
        return <em key={idx}>{content}</em>;
      } else if (part.startsWith('<LINK>') && part.endsWith('</LINK>')) {
        const content = part.slice(6, -7); // Remove <LINK> and </LINK>
        const [linkText, url] = content.split('|');
        return <a key={idx} href={url} target="_blank" rel="noopener noreferrer">{linkText}</a>;
      }
      // Only remove sequences of asterisks (formatting remnants), keep single asterisks in context
      const cleanPart = part.replace(/\*{2,}/g, '').replace(/^\*+$/, '').replace(/\s\*+\s/g, ' ');
      return cleanPart ? <span key={idx}>{cleanPart}</span> : null;
    }).filter(Boolean) as JSX.Element[];
  };

  // Helper function to render content with proper list formatting
  const renderContent = (content: string, sizing: { fontSize: string, lineHeight: string }) => {
    const lines = content.split('\n').filter(line => line.trim() !== '');
    const elements: JSX.Element[] = [];
    let currentList: string[] = [];
    let listIndex = 0;

    const flushCurrentList = () => {
      if (currentList.length > 0) {
        elements.push(
          <ul key={`list-${listIndex++}`} 
              style={{ 
                margin: '0.1rem 0',
                paddingLeft: '1rem',
                fontSize: 'inherit',
                lineHeight: 'inherit'
              }}>
            {currentList.map((item, idx) => (
              <li key={idx} 
                  style={{ 
                    marginBottom: '0.05rem',
                    fontSize: 'inherit',
                    lineHeight: 'inherit'
                  }}>
                {processInlineFormatting(item)}
              </li>
            ))}
          </ul>
        );
        currentList = [];
      }
    };

    lines.forEach((line, index) => {
      if (line.trim().startsWith('- ')) {
        // This is a list item
        currentList.push(line.trim().substring(2)); // Remove "- " prefix
      } else {
        // This is regular text, flush any pending list first
        flushCurrentList();
        elements.push(
          <p key={`text-${index}`} 
             className="content-line" 
             style={{ 
               margin: '0.05rem 0',
               fontSize: 'inherit',
               lineHeight: 'inherit',
               flex: '0 0 auto'
             }}>
            {processInlineFormatting(line)}
          </p>
        );
      }
    });

    // Flush any remaining list items
    flushCurrentList();

    return elements;
  };

  return (
    <div className={`layout-basic ${theme}`}>
      <div className="slide-header">
        <h1 className="slide-title">{title}</h1>
        {metadata?.author && (
          <div className="slide-author">By {metadata.author}</div>
        )}
      </div>
      
      <div className="slide-body">
        <div className="content-body"
             style={{
               fontSize: calculateItemSizing(content).fontSize,
               lineHeight: calculateItemSizing(content).lineHeight,
               overflow: 'hidden',
               flex: 1,
               display: 'flex',
               flexDirection: 'column',
               justifyContent: 'flex-start',
               alignItems: 'flex-start',
               textAlign: 'left',
               padding: '0.5rem',
               width: 'calc(100% - 0.25rem)',
               maxWidth: 'calc(100% - 0.25rem)',
               boxSizing: 'border-box'
             }}>
          {renderContent(content, calculateItemSizing(content))}
        </div>
      </div>
      
      {metadata?.lessonLength && (
        <div className="slide-footer">
          <span className="lesson-length">{metadata.lessonLength}</span>
        </div>
      )}
      
      {pageNumber && (
        <div className="page-number">{pageNumber}</div>
      )}
      
      {headerContext && (
        <div className="header-context">{headerContext}</div>
      )}
      
      {metadata?.activityType && (
        <div className={`activity-type-label activity-type-${metadata.activityType.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
          {metadata.activityType}
        </div>
      )}
    </div>
  );
};

export default BasicLayout; 
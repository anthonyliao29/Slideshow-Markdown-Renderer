import React from 'react';
import type { LayoutProps } from '../types';

const TextVideoLayout: React.FC<LayoutProps> = ({ title, content, theme, metadata, pageNumber, headerContext }) => {
  // Calculate dynamic font size based only on number of content lines (not line length)
  const calculateItemSizing = (content: string, header: string = ''): { fontSize: string, lineHeight: string, headerFontSize: string } => {
    // Count actual content lines (filter out empty lines)
    // Don't estimate wrapping - let CSS handle that automatically
    const contentLines = content.split('\n').filter(line => line.trim() !== '').length;
    const hasHeader = header.trim() !== '';
    
    // Estimate available space (accounting for header, padding, margins)
    // Text-video layout has more height than two-column layout
    const availableHeight = 300; // More height available in text-video layout
    const headerHeight = hasHeader ? 25 : 0; // Header takes ~25px
    const padding = 16; // 0.5rem padding top/bottom = ~16px
    const contentHeight = availableHeight - headerHeight - padding;
    
    // Calculate target line height in pixels based on actual content lines only
    // CSS will handle wrapping automatically, so we size based on logical lines
    const targetLineHeightPx = Math.max(contentHeight / contentLines, 10); // Minimum 10px line height
    
    // Convert to font size and relative line height
    let fontSize: number;
    let lineHeight: string;
    let headerFontSize: string;
    
    if (targetLineHeightPx >= 18) {
      // Plenty of space - much larger sizes for text-video layout
      fontSize = 1; // 16px
      lineHeight = '1.4';
      headerFontSize = '1.2rem';
    } else if (targetLineHeightPx >= 14) {
      // Moderate space - significantly bigger than grid layout
      fontSize = 0.95; // 15.2px
      lineHeight = '1.3';
      headerFontSize = '1.1rem';
    } else if (targetLineHeightPx >= 12) {
      // Limited space - still much larger than grid layout
      fontSize = 0.9; // 14.4px
      lineHeight = '1.2';
      headerFontSize = '1rem';
    } else {
      // Very limited space - larger than grid layout normal size
      fontSize = 0.85; // 13.6px
      lineHeight = '1.1';
      headerFontSize = '0.95rem';
    }
    
    return {
      fontSize: `${fontSize}rem`,
      lineHeight,
      headerFontSize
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
  const renderTextContent = (content: string, sizing: { fontSize: string, lineHeight: string }) => {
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
      } else if (line.includes('![【')) {
        // Skip video lines in text section - they'll appear in video section
        flushCurrentList();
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

  // Helper function to render only videos
  const renderVideoContent = (content: string, sizing: { fontSize: string, lineHeight: string }) => {
    const lines = content.split('\n').filter(line => line.trim() !== '');
    const elements: JSX.Element[] = [];

    lines.forEach((line, index) => {
      if (line.includes('![【')) {
        const videoMatch = line.match(/!\[【([^\]]*)\]\(youtube:([^)]+)\)\{([^}]*)\}/);
        if (videoMatch) {
          const [, title, videoId, attributes] = videoMatch;
          
          // Parse width and height from attributes with larger defaults
          const widthMatch = attributes.match(/width=(\d+)/);
          const heightMatch = attributes.match(/height=(\d+)/);
          const width = widthMatch ? parseInt(widthMatch[1]) * 2.5 : 700; // 2.5x larger or 700px default
          const height = heightMatch ? parseInt(heightMatch[1]) * 2.5 : 394; // 2.5x larger or 394px default
          
          elements.push(
            <iframe key={`video-${index}`}
                    src={`https://www.youtube.com/embed/${videoId}`}
                    title={title}
                    width={width}
                    height={height}
                    frameBorder={0}
                    allowFullScreen={true}
                    style={{
                      maxWidth: '100%',
                      height: 'auto',
                      margin: '0.5rem 0',
                      minWidth: '400px',
                      minHeight: '225px'
                    }} />
          );
        }
      }
    });
    
    return elements;
  };

  // For text-video layout: text goes to left, videos go to right
  // Split content properly: text without videos on left, only videos on right
  const lines = content.split('\n').filter(line => line.trim() !== '');
  const textLines = lines.filter(line => !line.includes('![【')); // Text without videos for left section
  const textContent = textLines.join('\n'); // Only text content for left section
  const videoLines = lines.filter(line => line.includes('![【'));
  const videoContent = videoLines.join('\n'); // Only videos for right section

  // 🎥 TEXT-VIDEO LAYOUT DEBUG
  const debugInfo = {
    contentLength: content.length,
    hasVideoSyntax: content.includes('![【'),
    videoLinesFound: videoLines.length,
    videoContent,
    contentPreview: content.substring(0, 150),
    fullContent: content
  };
  console.log('🎥 TextVideoLayout DEBUG:', debugInfo);

  return (
    <div className={`layout-text-video ${theme}`}>
      <div className="slide-header">
        <h1 className="slide-title">{title}</h1>
        {metadata?.author && (
          <div className="slide-author">By {metadata.author}</div>
        )}
      </div>
      
      <div className="slide-body">
        <div className="text-video-container">
          <div className="text-section"
               style={{
                 fontSize: calculateItemSizing(textContent).fontSize,
                 lineHeight: calculateItemSizing(textContent).lineHeight,
                 overflow: 'hidden',
                 flex: 1,
                 display: 'flex',
                 flexDirection: 'column'
               }}>
            {renderTextContent(textContent, calculateItemSizing(textContent))}
          </div>
          <div className="video-section"
               style={{
                 fontSize: calculateItemSizing(videoContent).fontSize,
                 lineHeight: calculateItemSizing(videoContent).lineHeight,
                 overflow: 'hidden',
                 flex: 1,
                 display: 'flex',
                 flexDirection: 'column'
               }}>
            {renderVideoContent(videoContent, calculateItemSizing(videoContent))}
          </div>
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

export default TextVideoLayout;
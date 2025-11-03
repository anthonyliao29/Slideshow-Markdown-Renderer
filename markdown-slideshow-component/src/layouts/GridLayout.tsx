import React from 'react';
import type { LayoutProps } from '../types';

interface GridLayoutProps extends LayoutProps {
  slide?: {
    sections?: Array<{header: string; content: string}>;
  };
}

const GridLayout: React.FC<GridLayoutProps> = ({ title, content, theme, metadata, slide, pageNumber, headerContext }) => {
  let introContent = '';
  let gridItems: Array<{header: string; content: string}> = [];
  
  if (slide?.sections && slide.sections.length > 0) {
    // Use structured section data (eliminates header duplication)
    gridItems = slide.sections;
  } else {
    // Fallback to original regex parsing for backward compatibility
    const cleanContent = content.replace(/\n---\n/g, '\n').replace(/---/g, '');
    const sections = cleanContent.split(/^##\s.*/gm);
    const headings = cleanContent.match(/^##\s.*/gm) || [];
    
    introContent = sections[0]?.trim() || '';
    const gridSections = sections.slice(1).map(section => section.trim()).filter(Boolean);
    
    // Convert to structured format for consistent rendering
    gridItems = gridSections.map((section, index) => ({
      header: headings[index]?.replace(/^##\s/, '') || '',
      content: section
    }));
  }
  
  // Calculate dynamic font size based only on number of content lines (not line length)
  const calculateItemSizing = (content: string, header: string = ''): { fontSize: string, lineHeight: string, headerFontSize: string } => {
    // Count actual content lines (filter out empty lines)
    // Don't estimate wrapping - let CSS handle that automatically
    const contentLines = content.split('\n').filter(line => line.trim() !== '').length;
    const hasHeader = header.trim() !== '';
    
    // Estimate available space (accounting for header, padding, margins)
    // Grid item now has much more height with 75% screen size and 16:9 aspect ratio
    const availableHeight = 200; // Increased from 120px to better match actual grid item size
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
      // Plenty of space - larger starting sizes for grid layout
      fontSize = 0.85; // 13.6px (increased from 0.75)
      lineHeight = '1.4';
      headerFontSize = '1rem'; // Increased from 0.9rem
    } else if (targetLineHeightPx >= 14) {
      // Moderate space - better readability
      fontSize = 0.8; // 12.8px (increased from 0.7)
      lineHeight = '1.3';
      headerFontSize = '0.9rem'; // Increased from 0.8rem
    } else if (targetLineHeightPx >= 12) {
      // Limited space - still readable
      fontSize = 0.75; // 12px (increased from 0.65)
      lineHeight = '1.2';
      headerFontSize = '0.85rem'; // Increased from 0.75rem
    } else {
      // Very limited space - minimum but still readable
      fontSize = 0.7; // 11.2px (increased from 0.6)
      lineHeight = '1.1';
      headerFontSize = '0.8rem'; // Increased from 0.7rem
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
  
  console.log('GridLayout rendering:', { 
    title, 
    usingSections: !!slide?.sections,
    rawSlideObject: slide,
    gridItemsCount: gridItems.length,
    gridItems: gridItems.map((item, index) => ({ 
      index, 
      header: item.header, 
      content: item.content.substring(0, 100) + '...',
      contentLength: item.content.length 
    }))
  });

  return (
    <div className={`layout-grid ${theme}`}>
      <div className="slide-header">
        <h1 className="slide-title">{title}</h1>
        {metadata?.author && (
          <div className="slide-author">By {metadata.author}</div>
        )}
      </div>
      
      <div className="slide-body">
        {introContent && (
          <div className="slide-intro">
            {introContent.split('\n').filter(line => line.trim() !== '').map((line, index) => (
              <p key={index} className="content-line">
                {processInlineFormatting(line)}
              </p>
            ))}
          </div>
        )}
        <div className="grid-container">
          {gridItems.map((item, itemIndex) => {
            const sizing = calculateItemSizing(item.content, item.header);
            
            return (
              <div key={itemIndex} className="grid-item">
                {item.header && (
                  <h2 
                    className="grid-item-title"
                    style={{ 
                      fontSize: sizing.headerFontSize,
                      lineHeight: sizing.lineHeight,
                      marginBottom: '0.2rem'
                    }}
                  >
                    {item.header}
                  </h2>
                )}
                {item.content && (
                  <div 
                    className="grid-item-content"
                    style={{ 
                      fontSize: sizing.fontSize,
                      lineHeight: sizing.lineHeight,
                      overflow: 'hidden', // No scrolling - everything should fit
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column'
                    }}
                  >
                    {renderContent(item.content, sizing)}
                  </div>
                )}
              </div>
            );
          })}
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

export default GridLayout;
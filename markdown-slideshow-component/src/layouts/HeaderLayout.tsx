import React from 'react';
import type { LayoutProps } from '../types';

const HeaderLayout: React.FC<LayoutProps> = ({ title, content, theme, metadata, pageNumber }) => {
  const hasContent = content && content.trim().length > 0;
  
  // Parse content to extract headers and body text
  const parseContent = (content: string) => {
    if (!content) return { headers: [], bodyContent: '' };
    
    const lines = content.split('\n');
    const headers: string[] = [];
    const bodyLines: string[] = [];
    
    lines.forEach(line => {
      const trimmedLine = line.trim();
      if (trimmedLine.startsWith('## ')) {
        // Extract header text (remove ## and extra spaces)
        headers.push(trimmedLine.replace(/^##\s+/, ''));
      } else if (trimmedLine !== '') {
        // Add non-empty lines to body content
        bodyLines.push(line);
      }
    });
    
    return {
      headers,
      bodyContent: bodyLines.join('\n').trim()
    };
  };
  
  const { headers, bodyContent } = hasContent ? parseContent(content) : { headers: [], bodyContent: '' };
  const hasBodyContent = bodyContent.length > 0;
  
  return (
    <div className={`layout-header ${theme}`}>
      <div className="slide-header">
        <h1 className="slide-title-header">{title}</h1>
        {metadata?.author && (
          <div className="slide-author">By {metadata.author}</div>
        )}
      </div>
      
      {(headers.length > 0 || hasBodyContent) && (
        <div className="slide-body">
          {headers.map((header, index) => (
            <h2 key={index} className="content-header">
              {header}
            </h2>
          ))}
          {hasBodyContent && (
            <div className="content-body-header">
              {bodyContent.split('\n').map((line, index) => (
                line.trim() !== '' && (
                  <p key={index} className="content-line">
                    {line}
                  </p>
                )
              ))}
            </div>
          )}
        </div>
      )}
      
      {metadata?.lessonLength && (
        <div className="slide-footer">
          <span className="lesson-length">{metadata.lessonLength}</span>
        </div>
      )}
      
      {metadata?.activityType && (
        <div className={`activity-type-label activity-type-${metadata.activityType.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
          {metadata.activityType}
        </div>
      )}
    </div>
  );
};

export default HeaderLayout;
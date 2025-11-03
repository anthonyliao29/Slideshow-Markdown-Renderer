import React from 'react';
import type { LayoutProps } from '../types';

const TitleLayout: React.FC<LayoutProps> = ({ title, content, theme, metadata, pageNumber }) => {
  // For title layout, we only show minimal content if any
  // The title should be the main focus, with only brief supporting content
  const hasContent = content && content.trim().length > 0;
  
  // Debug logging
  console.log('TitleLayout Debug:', {
    theme,
    title,
    hasContent,
    metadata
  });
  
  return (
    <div className={`layout-title ${theme}`}>
      <div className="slide-header">
        <h1 className="slide-title-large">{title}</h1>
        {metadata?.author && (
          <div className="slide-author">By {metadata.author}</div>
        )}
      </div>
      
      {hasContent && (
        <div className="slide-body">
          <div className="content-body-minimal">
            {content}
          </div>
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

export default TitleLayout;
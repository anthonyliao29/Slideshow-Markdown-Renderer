import React from 'react';
import type { LayoutProps } from '../types';
import { renderImages } from '../utils/content-analyzer';

const ImageLayout: React.FC<LayoutProps> = ({ title, content, theme, metadata, pageNumber, headerContext }) => {
  // Render images using the extracted utility
  const imageElements = renderImages(content);
  
  return (
    <div className={`layout-image ${theme}`}>
      <div className="slide-header">
        <h1 className="slide-title">{title}</h1>
      </div>
      
      <div className="slide-body">
        <div className="image-container">
          {imageElements}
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

export default ImageLayout;
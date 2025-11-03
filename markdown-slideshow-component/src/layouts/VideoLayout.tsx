import React from 'react';
import type { LayoutProps } from '../types';
import { renderVideos } from '../utils/content-analyzer';

const VideoLayout: React.FC<LayoutProps> = ({ title, content, theme, metadata, pageNumber, headerContext }) => {
  // Render videos using the extracted utility
  const videoElements = renderVideos(content);
  
  // 🎥 VIDEO LAYOUT DEBUG
  const debugInfo = {
    contentLength: content.length,
    hasVideoSyntax: content.includes('![【'),
    videoElements: videoElements.length,
    contentPreview: content.substring(0, 100),
    fullContent: content
  };
  console.log('🎥 VideoLayout DEBUG:', debugInfo);
  
  return (
    <div className={`layout-video ${theme}`}>
      <div className="slide-header">
        <h1 className="slide-title">{title}</h1>
      </div>
      
      <div className="slide-body">
        <div className="video-container">
          {videoElements}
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

export default VideoLayout;
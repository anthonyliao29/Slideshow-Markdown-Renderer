import React from 'react';

/**
 * Shared utility for rendering images from markdown content
 * Extracted from TextImageLayout to enable reuse across layout components
 */
export const renderImages = (content: string): JSX.Element[] => {
  const lines = content.split('\n').filter(line => line.trim() !== '');
  const elements: JSX.Element[] = [];

  lines.forEach((line, index) => {
    if (line.includes('![')) {
      const imageMatch = line.match(/!\[([^\]]*)\]\(([^)]+)\)/);
      if (imageMatch) {
        const [, alt, src] = imageMatch;
        elements.push(
          React.createElement('img', {
            key: `image-${index}`,
            src: src,
            alt: alt,
            style: {
              maxWidth: '100%',
              height: 'auto',
              margin: '0.5rem 0'
            }
          })
        );
      }
    }
  });
  
  return elements;
};

/**
 * Analyzes content to determine if it contains only images (with minimal text)
 */
export const isImageOnlyContent = (content: string): boolean => {
  const lines = content.split('\n').filter(line => line.trim() !== '');
  
  // Count image lines
  const imageLines = lines.filter(line => line.includes('!['));
  
  // Count non-image text lines (excluding empty lines and minimal text)
  const textLines = lines.filter(line => {
    const trimmed = line.trim();
    return trimmed !== '' && !trimmed.includes('![') && trimmed.length > 3;
  });
  
  // Content is image-only if it has images and minimal/no substantial text
  return imageLines.length > 0 && textLines.length === 0;
};

/**
 * Analyzes content to determine if it contains both text and images
 */
export const isMixedContent = (content: string): boolean => {
  const hasImages = content.includes('![');
  const hasSubstantialText = isImageOnlyContent(content) === false && hasImages;
  
  return hasImages && hasSubstantialText;
};

/**
 * Shared utility for rendering videos from markdown content
 * Follows exact same pattern as renderImages but for video tags
 */
export const renderVideos = (content: string): JSX.Element[] => {
  const lines = content.split('\n').filter(line => line.trim() !== '');
  const elements: JSX.Element[] = [];

  // 🎥 RENDER DEBUG - Enhanced logging
  console.log('🎥 RENDER DEBUG - Processing content for videos:', {
    totalLines: lines.length,
    videoLines: lines.filter(line => line.includes('![【')),
    exactContent: content,
    contentLength: content.length
  });

  lines.forEach((line, index) => {
    if (line.includes('![【')) {
      console.log('🎥 Found video line:', line);
      console.log('🎥 Video line character codes:', Array.from(line).map(c => `${c}(${c.charCodeAt(0)})`).join(' '));
      
      const videoMatch = line.match(/!\[【([^\]]*)\]\(youtube:([^)]+)\)\{([^}]*)\}/);
      console.log('🎥 Video match result:', videoMatch);
      console.log('🎥 Regex test result:', /!\[【([^\]]*)\]\(youtube:([^)]+)\)\{([^}]*)\}/.test(line));
      
      if (videoMatch) {
        const [, title, videoId, attributes] = videoMatch;
        console.log('Parsed video:', { title, videoId, attributes });
        
        // Parse width and height from attributes with larger defaults
        const widthMatch = attributes.match(/width=(\d+)/);
        const heightMatch = attributes.match(/height=(\d+)/);
        const width = widthMatch ? parseInt(widthMatch[1]) * 2.5 : 700; // 2.5x larger or 700px default
        const height = heightMatch ? parseInt(heightMatch[1]) * 2.5 : 394; // 2.5x larger or 394px default
        
        console.log('Creating iframe for video:', videoId);
        elements.push(
          React.createElement('iframe', {
            key: `video-${index}`,
            src: `https://www.youtube.com/embed/${videoId}`,
            title: title,
            width: width,
            height: height,
            frameBorder: 0,
            allowFullScreen: true,
            style: {
              maxWidth: '100%',
              height: 'auto',
              margin: '0.5rem 0',
              minWidth: '500px',
              minHeight: '300px'
            }
          })
        );
      } else {
        console.log('Video regex did not match for line:', line);
      }
    }
  });
  
  return elements;
};

/**
 * Analyzes content to determine if it contains only videos (with minimal text)
 */
export const isVideoOnlyContent = (content: string): boolean => {
  const lines = content.split('\n').filter(line => line.trim() !== '');
  console.log('isVideoOnlyContent - analyzing lines:', lines);
  
  // Count video lines
  const videoLines = lines.filter(line => line.includes('![【'));
  console.log('isVideoOnlyContent - video lines found:', videoLines);
  
  // Count non-video text lines (excluding empty lines and minimal text)
  // Only count lines that are substantial content, not just titles
  const textLines = lines.filter(line => {
    const trimmed = line.trim();
    // Exclude video lines, empty lines, and lines that are just titles/headers
    if (trimmed === '' || trimmed.includes('![【')) return false;
    
    // Consider it substantial text only if it's longer than 10 characters
    // This way single word titles like "video" don't count as substantial text
    return trimmed.length > 10;
  });
  console.log('isVideoOnlyContent - substantial text lines found:', textLines);
  
  const result = videoLines.length > 0 && textLines.length === 0;
  console.log('isVideoOnlyContent - result:', result);
  
  // Content is video-only if it has videos and minimal/no substantial text
  return result;
};

/**
 * Analyzes content to determine if it contains both text and videos
 */
export const isMixedVideoContent = (content: string): boolean => {
  const hasVideos = content.includes('![【');
  const hasSubstantialText = isVideoOnlyContent(content) === false && hasVideos;
  
  return hasVideos && hasSubstantialText;
};
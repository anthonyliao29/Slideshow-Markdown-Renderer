import type { SlideObject, TableData } from '../types';
import { isImageOnlyContent, isMixedContent, isVideoOnlyContent, isMixedVideoContent } from './content-analyzer';

export const isTableContent = (content: string): boolean => {
  const lines = content.split('\n').filter(line => line.trim() !== '');
  
  // Must have at least 1 line for a table
  if (lines.length < 1) return false;
  
  // All lines must start and end with |
  const tableLines = lines.filter(line => line.trim().startsWith('|') && line.trim().endsWith('|'));
  
  // All non-empty lines must be table lines
  if (tableLines.length !== lines.length) return false;
  
  // Parse first row to get expected column count
  const firstRow = tableLines[0].split('|').filter(cell => cell.trim() !== '');
  const expectedColumns = firstRow.length;
  
  // Must have at least 1 column
  if (expectedColumns < 1) return false;
  
  // All rows must have the same number of columns
  for (const line of tableLines) {
    const columns = line.split('|').filter(cell => cell.trim() !== '');
    if (columns.length !== expectedColumns) return false;
  }
  
  return true;
};

export const extractTableData = (content: string): TableData => {
  const lines = content.split('\n').filter(line => line.trim() !== '');
  
  if (lines.length < 1) {
    return {
      columnHeaders: [],
      rowHeaders: [],
      data: [],
      hasColumnHeaders: false,
      hasRowHeaders: false
    };
  }
  
  // Parse all rows
  const allRows = lines.map(line => 
    line.split('|').map(cell => cell.trim()).filter(cell => cell !== '')
  );
  
  // Check if first cell is exactly "##" (empty marker for both headers)
  const firstCellIsEmptyMarker = allRows[0]?.[0] === '##';
  
  // Check if first row has ALL ## markers (column headers only)
  const firstRowAllHeaders = allRows[0]?.every(cell => cell.startsWith('##')) && !firstCellIsEmptyMarker;
  
  // Check if first column has ALL ## markers (row headers only) 
  const firstColumnAllHeaders = allRows.every(row => row[0]?.startsWith('##')) && !firstCellIsEmptyMarker;
  
  let hasColumnHeaders = false;
  let hasRowHeaders = false;
  let columnHeaders: string[] = [];
  let rowHeaders: string[] = [];
  let data: string[][] = [];
  
  if (firstCellIsEmptyMarker) {
    // Case: |##|hi|hi| - Both headers (empty ## in corner)
    hasColumnHeaders = true;
    hasRowHeaders = true;
    columnHeaders = allRows[0].slice(1); // Skip first cell (the ##)
    rowHeaders = allRows.slice(1).map(row => row[0] || ''); // First column of remaining rows
    data = allRows.slice(1).map(row => row.slice(1)); // Skip first row and first column
  } else if (firstRowAllHeaders) {
    // Case: |##hello|##world|##test| - Column headers only
    hasColumnHeaders = true;
    columnHeaders = allRows[0].map(cell => cell.replace(/^##/, ''));
    data = allRows.slice(1);
  } else if (firstColumnAllHeaders) {
    // Case: |##hi| + |##hello| - Row headers only
    hasRowHeaders = true;
    rowHeaders = allRows.map(row => row[0]?.replace(/^##/, '') || '');
    data = allRows.map(row => row.slice(1));
  } else {
    // No headers - all data (including |##hi|hi|hi| cases)
    data = allRows;
  }
  
  return {
    columnHeaders: hasColumnHeaders ? columnHeaders : undefined,
    rowHeaders: hasRowHeaders ? rowHeaders : undefined,
    data,
    hasColumnHeaders,
    hasRowHeaders
  };
};

export const detectLayout = (slide: SlideObject): SlideObject['layout'] => {
  const { title, content } = slide;
  
  console.log('🚀 DETECT_LAYOUT CALLED with slide:', { title, content });
  
  // 🎥 VIDEO DETECTION DEBUG
  console.log('🎥 VIDEO DETECTION DEBUG:', {
    title,
    contentSample: content.substring(0, 200),
    hasVideoSyntax: content.includes('![【'),
    videoMatches: content.match(/!\[【[^\]]*\]\(youtube:[^)]+\)\{[^}]*\}/g),
    isVideoOnly: content.includes('![【') ? 'checking...' : false,
    isMixedVideo: content.includes('![【') ? 'checking...' : false
  });
  
  // Count the number of ## headings (section headers)
  const sectionHeadingsCount = (content.match(/^##\s.*/gm) || []).length;
  
  console.log('Layout detection:', { title, contentLength: content.length, sectionHeadingsCount });
  console.log('Content:', content);
  
  // Numbered header layout: title that is just a number
  if (title && /^\d+$/.test(title.trim())) {
    console.log('Detected layout: header (numbered header)');
    return 'header';
  }
  
  // Table layout: content with GFM table syntax (check before section-based layouts)
  if (isTableContent(content)) {
    console.log('Detected layout: table (GFM table syntax)');
    return 'table';
  }
  
  // Two-column layout: content with exactly two ## section headings
  if (sectionHeadingsCount === 2) {
    console.log('Detected layout: two-column');
    return 'two-column';
  }
  
  // Grid layout: content with more than two ## section headings
  if (sectionHeadingsCount > 2) {
    console.log('Detected layout: grid');
    return 'grid';
  }
  
  // Video-only layout: content with only videos and minimal text
  console.log('Checking video-only content for:', content);
  const isVideoOnly = isVideoOnlyContent(content);
  console.log('isVideoOnlyContent returned:', isVideoOnly);
  
  if (isVideoOnly) {
    console.log('Detected layout: video (video-only content)');
    console.log('Video search result:', content.match(/!\[【.*\]/g));
    return 'video';
  }
  
  // Text-video layout: content with both text and videos
  console.log('Checking mixed video content for:', content);
  const isMixedVideo = isMixedVideoContent(content);
  console.log('isMixedVideoContent returned:', isMixedVideo);
  
  if (isMixedVideo) {
    console.log('Detected layout: text-video (mixed text and video content)');
    console.log('Video search result:', content.match(/!\[【.*\]/g));
    return 'text-video';
  }
  
  // Image-only layout: content with only images and minimal text
  if (isImageOnlyContent(content)) {
    console.log('Detected layout: image (image-only content)');
    console.log('Image search result:', content.match(/!\[.*\]/g));
    return 'image';
  }
  
  // Text-image layout: content with both text and images
  if (isMixedContent(content)) {
    console.log('Detected layout: text-image (mixed text and image content)');
    console.log('Image search result:', content.match(/!\[.*\]/g));
    return 'text-image';
  }
  
  // Default to basic layout
  console.log('Detected layout: basic');
  return 'basic';
};

/**
 * Decorator function that applies layout overrides based on slide position.
 * 
 * This implements a decorator pattern where slide-specific rules (like first slide = title)
 * are applied before delegating to the base detectLayout function for content-based detection.
 * 
 * @param slide - The slide object to analyze
 * @param slideIndex - Zero-based index of the slide in the presentation
 * @returns Layout type string for the slide
 */
export const applyLayoutOverrides = (slide: SlideObject, slideIndex: number): SlideObject['layout'] => {
  const { title, content } = slide;
  
  console.log('Layout override detection:', { title, contentLength: content.length, slideIndex });
  console.log('Content preview for slide index', slideIndex, ':', content.substring(0, 100) + '...');
  
  // First slide: always assign as title layout regardless of content
  if (slideIndex === 0) {
    console.log('🎯 FIRST SLIDE DETECTED - slideIndex === 0 is TRUE');
    console.log('📋 First slide content:', content);
    console.log('🎨 Forcing title layout for first slide regardless of content analysis');
    console.log('Detected layout: title (first slide override)');
    return 'title';
  }
  
  console.log('➡️ Not first slide (index:', slideIndex, ') - delegating to original detectLayout function');
  
  // For all other slides, use existing detection logic
  return detectLayout(slide);
};

export const sanitizeContent = (content: string): string => {
  return content
    .trim()
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');
};
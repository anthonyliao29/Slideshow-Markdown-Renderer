import React from 'react';
import type { SlideObject, ViewMode } from '../types';
import BasicLayout from '../layouts/BasicLayout';
import TwoColumnLayout from '../layouts/TwoColumnLayout';
import GridLayout from '../layouts/GridLayout';
import TitleLayout from '../layouts/TitleLayout';
import HeaderLayout from '../layouts/HeaderLayout';
import TextImageLayout from '../layouts/TextImageLayout';
import ImageLayout from '../layouts/ImageLayout';
import TableLayout from '../layouts/TableLayout';
import VideoLayout from '../layouts/VideoLayout';
import TextVideoLayout from '../layouts/TextVideoLayout';

interface SlideRendererProps {
  slide: SlideObject;
  theme: string;
  currentMode?: ViewMode;
  slideIndex: number;
  totalSlides: number;
  allSlides: SlideObject[];
}

const SlideRenderer: React.FC<SlideRendererProps> = ({ slide, theme, currentMode = 'normal', slideIndex, allSlides }) => {
  const { title, content, layout, metadata } = slide;
  
  // Calculate the display page number for slides that should show page numbers
  // The page number should be the actual slide number (slideIndex + 1), not a sequential counter
  const getDisplayPageNumber = () => {
    if (layout === 'title' || layout === 'header') {
      return null; // Don't show page number for these layouts
    }
    
    // Return the actual slide number (1-based index)
    return slideIndex + 1;
  };
  
  // Calculate the header context for slides that should show header context
  // Scan backwards to find the most recent header slide and extract content only
  const getHeaderContext = () => {
    if (layout === 'title' || layout === 'header') {
      return null; // Don't show header context for these layouts
    }
    
    // Scan backwards from current slide to find most recent header
    for (let i = slideIndex - 1; i >= 0; i--) {
      if (allSlides[i].layout === 'header') {
        const headerContent = allSlides[i].content;
        
        // Parse content to extract only the text content, not the ## headers
        const lines = headerContent.split('\n');
        const contentLines = lines.filter(line => {
          const trimmed = line.trim();
          return trimmed !== '' && !trimmed.startsWith('## ');
        });
        
        return contentLines.join(' ').trim();
      }
    }
    return null; // No header found
  };
  
  const displayPageNumber = getDisplayPageNumber();
  const headerContext = getHeaderContext();
  
  console.log('SlideRenderer received slide:', {
    title,
    layout,
    hasSections: !!slide.sections,
    sections: slide.sections,
    hasTableData: !!slide.tableData,
    tableData: slide.tableData
  });
  
  console.log('🎨 LAYOUT DEBUG for slide:', {
    title: title.substring(0, 30),
    detectedLayout: layout,
    theme: theme,
    expectedCSSClass: `slide-component.${theme} .layout-${layout}`
  });

  switch (layout) {
    case 'basic':
      return <BasicLayout title={title} content={content} theme={theme} metadata={metadata} currentMode={currentMode} pageNumber={displayPageNumber} headerContext={headerContext} />;
    
    case 'two-column':
      return <TwoColumnLayout title={title} content={content} theme={theme} metadata={metadata} slide={slide} currentMode={currentMode} pageNumber={displayPageNumber} headerContext={headerContext} />;
    
    case 'grid':
      return <GridLayout title={title} content={content} theme={theme} metadata={metadata} slide={slide} currentMode={currentMode} pageNumber={displayPageNumber} headerContext={headerContext} />;
    
    case 'title':
      return <TitleLayout title={title} content={content} theme={theme} metadata={metadata} currentMode={currentMode} pageNumber={displayPageNumber} headerContext={headerContext} />;
    
    case 'header':
      return <HeaderLayout title={title} content={content} theme={theme} metadata={metadata} currentMode={currentMode} pageNumber={displayPageNumber} headerContext={headerContext} />;
    
    case 'text-image':
      return <TextImageLayout title={title} content={content} theme={theme} metadata={metadata} currentMode={currentMode} pageNumber={displayPageNumber} headerContext={headerContext} />;
    
    case 'image':
      return <ImageLayout title={title} content={content} theme={theme} metadata={metadata} currentMode={currentMode} pageNumber={displayPageNumber} headerContext={headerContext} />;
    
    case 'table':
      return <TableLayout title={title} content={content} theme={theme} metadata={metadata} slide={slide} currentMode={currentMode} pageNumber={displayPageNumber} headerContext={headerContext} />;
    
    case 'video':
      return <VideoLayout title={title} content={content} theme={theme} metadata={metadata} currentMode={currentMode} pageNumber={displayPageNumber} headerContext={headerContext} />;
    
    case 'text-video':
      return <TextVideoLayout title={title} content={content} theme={theme} metadata={metadata} currentMode={currentMode} pageNumber={displayPageNumber} headerContext={headerContext} />;
    
    default:
      return <BasicLayout title={title} content={content} theme={theme} metadata={metadata} currentMode={currentMode} pageNumber={displayPageNumber} headerContext={headerContext} />;
  }
};

export default SlideRenderer; 
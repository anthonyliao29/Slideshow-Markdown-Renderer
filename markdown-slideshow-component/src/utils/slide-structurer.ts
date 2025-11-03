import type { SlideObject, SlideSection } from '../types';
import { applyLayoutOverrides, isTableContent, extractTableData } from './layout-detector';

export const createSlideId = (index: number): string => {
  return `slide-${index + 1}`;
};

// Detect activity type from ### heading text
export const detectActivityType = (headingText: string): string | null => {
  const normalized = headingText.toLowerCase().replace(/[-\s]/g, '');
  
  const activityMap: Record<string, string> = {
    'homework': 'Homework',
    'inclassactivity': 'In-Class Activity',
    'inclass': 'In-Class Activity'
  };
  
  for (const [key, value] of Object.entries(activityMap)) {
    if (normalized.includes(key)) {
      return value;
    }
  }
  
  return null;
};

// Extract structured sections from slide content for layouts that need them
export const extractSections = (content: string): SlideSection[] => {
  const sections: SlideSection[] = [];
  
  // Split content into sections based on ## headers
  // Use split with capturing group to separate sections
  const parts = content.split(/^##\s+(.+)$/gm);
  
  // parts array will be: [intro, header1, content1, header2, content2, ...]
  // We skip the intro (index 0) and process pairs starting from index 1
  for (let i = 1; i < parts.length; i += 2) {
    const header = parts[i]?.trim();
    const sectionContent = parts[i + 1]?.trim() || '';
    
    if (header) {
      sections.push({
        header,
        content: sectionContent
      });
    }
  }
  
  return sections;
};

export const structureSlides = (ast: any): SlideObject[] => {
  console.log('🚀 STRUCTURING SLIDES - structureSlides function called!');
  console.log('🚀 AST input:', ast);
  const slides: SlideObject[] = [];
  let currentSlide: Partial<SlideObject> = {
    id: '',
    title: '',
    content: '',
    layout: 'basic',
    metadata: {}
  };
  
  let slideIndex = 0;
  
  // Keep track of processed text values to avoid duplication
  const processedTextValues = new Set<string>();
  
  // Simple slide separation based on headings
  // This is a basic implementation - can be enhanced with custom remark plugin
  const processNode = (node: any, parentType?: string) => {
    if (node.type === 'heading' && node.depth === 1) {
      // Start new slide
      if (currentSlide.title) {
        currentSlide.id = createSlideId(slideIndex);
        
        // 🎥 VIDEO DEBUG - Log slide content before pushing
        console.log('🎥 VIDEO DEBUG - Slide content before push:', {
          slideIndex,
          title: currentSlide.title,
          rawContent: currentSlide.content,
          hasVideoSyntax: currentSlide.content?.includes('![【'),
          videoMatches: currentSlide.content?.match(/!\[【[^\]]*\]\(youtube:[^)]+\)\{[^}]*\}/g)
        });
        
        slides.push(currentSlide as SlideObject);
        slideIndex++;
      }
      
      const title = node.children?.[0]?.value || 'Untitled';
      currentSlide = {
        id: '',
        title: title,
        content: '',
        layout: 'basic',
        metadata: {}
      };
      
      // Clear processed text values for new slide
      processedTextValues.clear();
      // Add the title to processed values to avoid including it in content
      processedTextValues.add(title);
    } else if (currentSlide.title) {
      // Collect content for the current slide
      if (node.type === 'heading' && node.depth === 2) {
        // Add ## headings to content (will be parsed into sections later)
        const headingText = node.children?.[0]?.value || '';
        currentSlide.content = (currentSlide.content || '') + '## ' + headingText + '\n';
        // Mark this heading text as processed to avoid duplication
        processedTextValues.add(headingText);
        // Don't process children of headings - we already got the text
        return;
      } else if (node.type === 'heading' && node.depth === 3) {
        // Handle ### headings for activity type detection
        const headingText = node.children?.[0]?.value || '';
        const activityType = detectActivityType(headingText);
        if (activityType) {
          currentSlide.metadata = {
            ...currentSlide.metadata,
            activityType
          };
        }
        // Don't add ### headings to content - they are metadata only
        processedTextValues.add(headingText);
        return;
      } else if (node.type === 'text' && node.value && parentType !== 'heading' && parentType !== 'strong' && parentType !== 'emphasis') {
        // Skip text nodes that are children of headings, strong, or emphasis since we handle them elsewhere
        // Also skip if we've already processed this exact text
        if (!processedTextValues.has(node.value)) {
          processedTextValues.add(node.value);
          currentSlide.content = (currentSlide.content || '') + node.value;
        }
      } else if (node.type === 'paragraph') {
        // For paragraphs, collect all text and add a newline
        let paragraphText = '';
        const collectText = (n: any) => {
          if (n.type === 'text' && n.value) {
            // Skip if we've already processed this exact text
            if (!processedTextValues.has(n.value)) {
              processedTextValues.add(n.value);
              paragraphText += n.value;
            }
          } else if (n.type === 'strong' && n.children) {
            // Preserve markdown semantics for bold text as required by PRD
            paragraphText += '**';
            n.children.forEach(collectText);
            paragraphText += '**';
          } else if (n.type === 'emphasis' && n.children) {
            // Preserve markdown semantics for italic text as required by PRD
            paragraphText += '*';
            n.children.forEach(collectText);
            paragraphText += '*';
          } else if (n.children) {
            n.children.forEach(collectText);
          }
        };
        if (node.children) {
          node.children.forEach(collectText);
        }
        if (paragraphText) {
          currentSlide.content = (currentSlide.content || '') + paragraphText + '\n';
        }
      } else if (node.type === 'list') {
        // Handle lists
        if (node.children) {
          node.children.forEach((item: any) => {
            if (item.type === 'listItem') {
              // Collect text from list item
              let itemText = '';
              const collectItemText = (n: any) => {
                if (n.type === 'text' && n.value) {
                  // Skip if we've already processed this exact text
                  if (!processedTextValues.has(n.value)) {
                    processedTextValues.add(n.value);
                    itemText += n.value;
                  }
                } else if (n.type === 'strong' && n.children) {
                  // Preserve markdown semantics for bold text as required by PRD
                  itemText += '**';
                  n.children.forEach(collectItemText);
                  itemText += '**';
                } else if (n.type === 'emphasis' && n.children) {
                  // Preserve markdown semantics for italic text as required by PRD
                  itemText += '*';
                  n.children.forEach(collectItemText);
                  itemText += '*';
                } else if (n.children) {
                  n.children.forEach(collectItemText);
                }
              };
              if (item.children) {
                item.children.forEach(collectItemText);
              }
              if (itemText) {
                currentSlide.content = (currentSlide.content || '') + '- ' + itemText + '\n';
              }
            }
          });
          // Only add spacing if we added list items
          if (node.children.some((item: any) => item.type === 'listItem')) {
            currentSlide.content = (currentSlide.content || '') + '\n'; // Add spacing after lists
          }
        }
      } else if (node.type === 'image') {
        // Handle image nodes
        const alt = node.alt || '';
        const url = node.url || '';
        if (url) {
          const imageMarkdown = `![${alt}](${url})`;
          currentSlide.content = (currentSlide.content || '') + imageMarkdown + '\n';
        }
      } else if (node.type === 'link') {
        // Handle link nodes
        const url = node.url || '';
        const title = node.title || '';
        if (url && node.children) {
          // Extract text content from children
          let linkText = '';
          const extractText = (n: any) => {
            if (n.type === 'text' && n.value) {
              linkText += n.value;
            } else if (n.children) {
              n.children.forEach(extractText);
            }
          };
          node.children.forEach(extractText);
          
          if (linkText) {
            const linkMarkdown = title ? `[${linkText}](${url} "${title}")` : `[${linkText}](${url})`;
            currentSlide.content = (currentSlide.content || '') + linkMarkdown;
          }
        }
      } else if (node.type === 'thematicBreak') {
        // Skip thematic breaks - they're used for slide separation only
        // Don't add them to the content
      }
    }
  };

  const traverse = (node: any, parentType?: string) => {
    processNode(node, parentType);
    if (node.children) {
      node.children.forEach((child: any) => traverse(child, node.type));
    }
  };

  traverse(ast);
  
  // Add the last slide
  if (currentSlide.title) {
    currentSlide.id = createSlideId(slideIndex);
    
    // 🎥 VIDEO DEBUG - Log final slide content
    console.log('🎥 VIDEO DEBUG - Final slide content:', {
      slideIndex,
      title: currentSlide.title,
      rawContent: currentSlide.content,
      hasVideoSyntax: currentSlide.content?.includes('![【'),
      videoMatches: currentSlide.content?.match(/!\[【[^\]]*\]\(youtube:[^)]+\)\{[^}]*\}/g)
    });
    
    slides.push(currentSlide as SlideObject);
  }
  // If no slides were created, create a default slide
  if (slides.length === 0) {
    slides.push({
      id: createSlideId(0),
      title: 'Untitled',
      content: '',
      layout: 'basic',
      metadata: {}
    });
  }
  
  // 🎥 VIDEO FIX - Post-process slides to reconstruct split video syntax
  const videoFixedSlides = slides.map((slide) => {
    let content = slide.content;
    
    // Look for pattern: {attributes} followed by ![【...](youtube:...) on next line
    const lines = content.split('\n');
    const reconstructedLines: string[] = [];
    
    for (let i = 0; i < lines.length; i++) {
      const currentLine = lines[i]?.trim() || '';
      const nextLine = lines[i + 1]?.trim() || '';
      
      // Check if current line is attributes and next line is incomplete video syntax
      if (currentLine.match(/^\{[^}]*\}$/) && 
          nextLine.includes('![【') && 
          nextLine.includes('](youtube:') &&
          !nextLine.includes('{')) {
        // Merge the lines: video syntax + attributes
        const mergedLine = nextLine + currentLine;
        reconstructedLines.push(mergedLine);
        console.log('🎥 VIDEO RECONSTRUCTION - Merged:', mergedLine);
        i++; // Skip the next line since we've merged it
      } else {
        reconstructedLines.push(currentLine);
      }
    }
    
    const reconstructedContent = reconstructedLines.join('\n');
    
    return {
      ...slide,
      content: reconstructedContent
    };
  });
  
  // Post-process slides to add section data and detect proper layout
  const processedSlides = videoFixedSlides.map((slide, index) => {
    // Check if slide content has ## headings (indicating sections)
    const hasSection = slide.content.includes('##');
    console.log(`Slide ${index + 1} (${slide.title}):`, {
      hasSection,
      contentSample: slide.content.substring(0, 200) + '...'
    });
    
    // Detect the proper layout based on content (with overrides)
    const detectedLayout = applyLayoutOverrides(slide, index);
    console.log(`Slide ${index + 1} layout detection:`, detectedLayout);
    console.log('🔍 DEBUG: detectedLayout variable value:', detectedLayout);
    
    let processedSlide = {
      ...slide,
      layout: detectedLayout // Override the default 'basic' layout
    };
    
    console.log('🔍 DEBUG: processedSlide object after layout assignment:', processedSlide);
    console.log('🔍 DEBUG: processedSlide.layout specifically:', processedSlide.layout);
    
    if (hasSection) {
      const sections = extractSections(slide.content);
      console.log(`Slide ${index + 1} extracted sections:`, sections);
      processedSlide = {
        ...processedSlide,
        sections
      };
    }
    
    // Extract table data if it's a table layout
    if (detectedLayout === 'table' && isTableContent(slide.content)) {
      const tableData = extractTableData(slide.content);
      console.log(`Slide ${index + 1} extracted table data:`, tableData);
      processedSlide = {
        ...processedSlide,
        tableData
      };
    }
    
    console.log('🔍 DEBUG: Final slide object before return:', processedSlide);
    console.log('🔍 DEBUG: Final slide layout before return:', processedSlide.layout);
    return processedSlide;
  });
  
  console.log('🚀 FINAL RESULT: structureSlides returning slides array:', processedSlides);
  console.log('🚀 FINAL RESULT: First slide layout:', processedSlides[0]?.layout);
  
  return processedSlides;
};

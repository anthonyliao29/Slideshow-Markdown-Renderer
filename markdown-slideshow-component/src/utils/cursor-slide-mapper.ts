/**
 * Utility functions for mapping cursor position in markdown to corresponding slide index
 */

/**
 * Calculate which slide the cursor position corresponds to in the markdown content
 * @param content - The full markdown content
 * @param cursorPos - The cursor position (character index)
 * @param maxSlideIndex - Maximum valid slide index (optional bounds check)
 * @returns The slide index (0-based) that the cursor position corresponds to
 */
export const calculateSlideFromCursor = (content: string, cursorPos: number, maxSlideIndex?: number): number => {
  // Ensure cursor position is within bounds
  const safeCursorPos = Math.max(0, Math.min(cursorPos, content.length));
  
  // Get text before cursor position
  const textBeforeCursor = content.substring(0, safeCursorPos);
  
  // Split by slide delimiter to count slides
  const slideDelimiter = '---';
  const slideSeparators = textBeforeCursor.split(slideDelimiter);
  
  // Calculate slide index (number of separators before cursor = slide index)
  let slideIndex = Math.max(0, slideSeparators.length - 1);
  
  // If maxSlideIndex is provided, ensure we don't exceed the actual number of slides
  if (maxSlideIndex !== undefined) {
    slideIndex = Math.min(slideIndex, maxSlideIndex);
  }
  
  return slideIndex;
};

/**
 * Debounce function to limit the frequency of function calls
 * @param func - The function to debounce
 * @param delay - The delay in milliseconds
 * @returns The debounced function
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

/**
 * Get slide boundaries (start and end positions) for all slides in content
 * @param content - The full markdown content
 * @returns Array of slide boundaries with start and end positions
 */
export const getSlideBoundaries = (content: string): Array<{start: number, end: number, index: number}> => {
  const slideDelimiter = '---';
  const boundaries = [];
  
  let currentPos = 0;
  let slideIndex = 0;
  
  // First slide starts at beginning
  let slideStart = 0;
  
  while (true) {
    const delimiterPos = content.indexOf(slideDelimiter, currentPos);
    
    if (delimiterPos === -1) {
      // Last slide ends at content end
      boundaries.push({
        start: slideStart,
        end: content.length,
        index: slideIndex
      });
      break;
    }
    
    // Current slide ends before delimiter
    boundaries.push({
      start: slideStart,
      end: delimiterPos,
      index: slideIndex
    });
    
    // Next slide starts after delimiter + newlines
    currentPos = delimiterPos + slideDelimiter.length;
    slideStart = currentPos;
    
    // Skip whitespace/newlines after delimiter
    while (slideStart < content.length && (content[slideStart] === '\n' || content[slideStart] === '\r')) {
      slideStart++;
    }
    
    slideIndex++;
  }
  
  return boundaries;
};
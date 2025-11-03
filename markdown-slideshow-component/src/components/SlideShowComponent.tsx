import React, { useState, useEffect, useCallback } from 'react';
import type { SlideShowComponentProps, SlideObject } from '../types';
import { processMarkdown, validateMarkdown } from '../utils/markdown-parser';
import { structureSlides } from '../utils/slide-structurer';
import { applyLayoutOverrides, sanitizeContent } from '../utils/layout-detector';
import { applyTheme, validateTheme } from '../utils/theme-manager';
import SlideRenderer from './SlideRenderer';

const SlideShowComponent: React.FC<SlideShowComponentProps> = ({
  markdownContent,
  selectedTheme,
  containerClassName = '',
  height = '100%',
  width = '100%',
  currentMode = 'normal',
  activeSlideIndex,
  onSlideChange,
  onPresentationStart,
  onPresentationEnd,
  onModeChange
}) => {
  const [internalSlide, setInternalSlide] = useState(0);
  const [slides, setSlides] = useState<SlideObject[]>([]);
  
  // Use activeSlideIndex if provided (for edit mode), otherwise use internal state  
  // Add safety check to ensure slide index is within bounds
  const rawCurrentSlide = activeSlideIndex ?? internalSlide;
  const currentSlide = slides.length > 0 ? Math.max(0, Math.min(rawCurrentSlide, slides.length - 1)) : 0;
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scaleValue, setScaleValue] = useState(1);

  // Process markdown content when it changes
  useEffect(() => {
    const processContent = async () => {
      setIsProcessing(true);
      setError(null);

      try {
        // Validate markdown input
        if (!validateMarkdown(markdownContent)) {
          throw new Error('Invalid markdown content');
        }

        // Validate theme
        if (!validateTheme(selectedTheme)) {
          throw new Error(`Invalid theme: ${selectedTheme}`);
        }

        // Process markdown through the pipeline
        const ast = processMarkdown(markdownContent);
        const rawSlides = structureSlides(ast);
        
        // Apply layout detection and content sanitization
        const processedSlides = rawSlides.map((slide, index) => ({
          ...slide,
          content: sanitizeContent(slide.content),
          layout: applyLayoutOverrides(slide, index)
        }));

        setSlides(processedSlides);
        setInternalSlide(0);
        
        // Trigger presentation start callback
        onPresentationStart?.();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
        setSlides([]);
      } finally {
        setIsProcessing(false);
      }
    };

    processContent();
  }, [markdownContent, selectedTheme, onPresentationStart]);

  // Handle slide changes
  const handleSlideChange = useCallback((newIndex: number) => {
    if (newIndex >= 0 && newIndex < slides.length) {
      // Only update internal state if not controlled by activeSlideIndex
      if (activeSlideIndex === undefined) {
        setInternalSlide(newIndex);
      }
      onSlideChange?.(newIndex);
    }
  }, [slides.length, onSlideChange, activeSlideIndex]);

  const handlePrevious = useCallback(() => {
    handleSlideChange(currentSlide - 1);
  }, [currentSlide, handleSlideChange]);

  const handleNext = useCallback(() => {
    handleSlideChange(currentSlide + 1);
  }, [currentSlide, handleSlideChange]);

  const handleSlideSelect = useCallback((index: number) => {
    handleSlideChange(index);
  }, [handleSlideChange]);

  // Apply theme CSS class
  const themeClass = applyTheme(selectedTheme);
  
  // Debug logging for theme application
  console.log('🎨 THEME DEBUG (UPDATED):', {
    selectedTheme,
    themeClass,
    newExpectedSelector: `.slide-component.${themeClass}`,
    oldExpectedSelector: `.${themeClass} .slide-component`
  });
  
  console.log('🏗️ DOM STRUCTURE DEBUG (FIXED):', {
    currentElement: 'slide-component',
    appliedClasses: `slide-component ${themeClass}`,
    domStructure: 'Single element with both classes',
    cssNowExpects: 'Combined classes on same element'
  });
  
  // Check if CSS rules exist
  useEffect(() => {
    const checkCSSRules = () => {
      const stylesheets = document.styleSheets;
      let foundRule = false;
      const expectedSelector = `.slide-component.${themeClass}`;
      
      console.log('🔍 CHECKING CSS RULES for:', expectedSelector);
      
      for (let i = 0; i < stylesheets.length; i++) {
        try {
          const rules = stylesheets[i].cssRules || stylesheets[i].rules;
          if (rules) {
            for (let j = 0; j < rules.length; j++) {
              const rule = rules[j] as CSSStyleRule;
              if (rule.selectorText && rule.selectorText.includes(themeClass)) {
                console.log('🔍 FOUND CSS RULE:', {
                  selector: rule.selectorText,
                  backgroundStyle: rule.style.backgroundColor,
                  allStyles: rule.style.cssText,
                  matches: rule.selectorText === expectedSelector
                });
                if (rule.selectorText === expectedSelector) {
                  foundRule = true;
                }
              }
            }
          }
        } catch (e) {
          console.log('Could not access stylesheet:', stylesheets[i], e);
        }
      }
      
      if (!foundRule) {
        console.error('❌ CSS RULE NOT FOUND:', expectedSelector);
        console.log('💡 SOLUTION APPLIED: Updated CSS selectors to match combined classes');
      } else {
        console.log('✅ CSS RULE FOUND:', expectedSelector);
      }
    };
    
    // Small delay to ensure CSS is loaded
    setTimeout(checkCSSRules, 500);
  }, [themeClass]);

  // Calculate scale factor based on current mode
  const calculateScale = useCallback(() => {
    switch (currentMode) {
      case 'present':
        // CSS Grid letterboxing handles positioning, use fixed scale for zoom
        setScaleValue(1.2);
        break;
      case 'edit':
        // Scale down for edit mode since container is ~50% width
        setScaleValue(0.6);
        break;
      case 'normal':
      default:
        // Normal scale for full-width display
        setScaleValue(1);
        break;
    }
  }, [currentMode]);

  // Handle present mode toggle
  const handlePresentModeToggle = useCallback(() => {
    const newPresentMode = currentMode !== 'present';
    onModeChange?.(newPresentMode ? 'present' : 'normal');
    
    if (newPresentMode) {
      onPresentationStart?.();
    } else {
      onPresentationEnd?.();
    }
  }, [currentMode, onModeChange, onPresentationStart, onPresentationEnd]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          handlePrevious();
          break;
        case 'ArrowRight':
          event.preventDefault();
          handleNext();
          break;
        case 'Home':
          event.preventDefault();
          handleSlideChange(0);
          break;
        case 'End':
          event.preventDefault();
          handleSlideChange(slides.length - 1);
          break;
        case 'F11':
        case 'f':
        case 'F':
          event.preventDefault();
          handlePresentModeToggle();
          break;
        case 'Escape':
          if (currentMode === 'present') {
            event.preventDefault();
            onModeChange?.('normal');
            onPresentationEnd?.();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePrevious, handleNext, handleSlideChange, slides.length, handlePresentModeToggle, currentMode, onModeChange]);

  // Handle window resize for dynamic scaling
  useEffect(() => {
    const handleResize = () => {
      calculateScale();
    };

    calculateScale();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [calculateScale]);

  // Trigger presentation end when component unmounts
  useEffect(() => {
    return () => {
      onPresentationEnd?.();
    };
  }, [onPresentationEnd]);

  if (error) {
    return (
      <div className={`slide-component-container ${containerClassName}`} style={{ height, width }}>
        <div className="error-message">
          <h3>Error</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (isProcessing) {
    return (
      <div className={`slide-component-container ${containerClassName}`} style={{ height, width }}>
        <div className="loading-message">
          <p>Processing presentation...</p>
        </div>
      </div>
    );
  }

  if (slides.length === 0) {
    return (
      <div className={`slide-component-container ${containerClassName}`} style={{ height, width }}>
        <div className="empty-message">
          <p>No slides to display</p>
        </div>
      </div>
    );
  }

  const currentSlideData = slides[currentSlide];

  const containerStyle = { height, width };
  
  const slideComponentStyle = (currentMode === 'present' || currentMode === 'edit')
    ? { 
        zoom: scaleValue, 
        transformOrigin: 'center center',
        '--scale-factor': scaleValue.toString()
      } as React.CSSProperties & { '--scale-factor': string }
    : {};

  return (
    <div 
      className={currentMode === 'present' ? 'present-mode-overlay' : ''}
      style={currentMode === 'present' ? {} : {}}
    >
      <div 
        className={`slide-component-container ${containerClassName}`} 
        style={containerStyle}
        role="region"
        aria-label="Presentation slideshow"
      >
        <div className="slide-content">
          <div 
            className={`slide-component ${themeClass}`} 
            style={slideComponentStyle}
            ref={(el) => {
              if (el && currentSlideData.layout === 'title') {
                const rect = el.getBoundingClientRect();
                const parent = el.parentElement?.getBoundingClientRect();
                console.log('🎯 TITLE SLIDE CENTERING DEBUG:', {
                  slideRect: { width: rect.width, left: rect.left, right: rect.right },
                  parentRect: parent ? { width: parent.width, left: parent.left, right: parent.right } : null,
                  leftSpace: rect.left - (parent?.left || 0),
                  rightSpace: (parent?.right || 0) - rect.right,
                  isCentered: Math.abs((rect.left - (parent?.left || 0)) - ((parent?.right || 0) - rect.right)) < 5
                });
              }
            }}
          >
            <SlideRenderer 
              slide={currentSlideData} 
              theme={themeClass} 
              currentMode={currentMode}
              slideIndex={currentSlide}
              totalSlides={slides.length}
              allSlides={slides}
            />
          </div>
        </div>
        
        {/* Hide navigation controls in edit mode since cursor synchronization handles slide display */}
        {currentMode !== 'edit' && (
          <div className="slide-navigation">
            <button
              className="nav-button previous-button"
              onClick={handlePrevious}
              disabled={currentSlide === 0}
              aria-label="Previous slide"
            >
              Previous
            </button>
            
            <div className="slide-indicators">
              {slides.map((_, index) => (
                <button
                  key={index}
                  className={`indicator ${index === currentSlide ? 'active' : ''}`}
                  onClick={() => handleSlideSelect(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={index === currentSlide ? 'true' : 'false'}
                >
                  {index + 1}
                </button>
              ))}
            </div>
            
            <button
              className="nav-button next-button"
              onClick={handleNext}
              disabled={currentSlide === slides.length - 1}
              aria-label="Next slide"
            >
              Next
            </button>
            
            <div className="slide-counter" aria-live="polite">
              Slide {currentSlide + 1} of {slides.length}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SlideShowComponent; 
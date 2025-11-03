export interface LayoutGuideItem {
  layoutType: string;
  title: string;
  rule: string;
  example: string;
  preview: string;
}

export const getLayoutGuideContent = (): LayoutGuideItem[] => {
  return [
    {
      layoutType: 'title',
      title: '🎯 Title Layout',
      rule: 'Automatically applied to the first slide of your presentation regardless of the markdown content (slideIndex === 0)',
      example: `# My Amazing Presentation

Welcome to our lesson content.

---

# Next Slide`,
      preview: 'Large centered title with minimal supporting content'
    },
    {
      layoutType: 'header',
      title: '🔢 Header Layout',
      rule: 'Use a number as the slide title (# 1, # 5, # 12, etc.)',
      example: `# 3

## Module Three

Advanced Topics

This section covers advanced concepts.`,
      preview: 'Large number display with section header and description'
    },
    {
      layoutType: 'two-column',
      title: '↔️ Two Column Layout',
      rule: 'Include exactly 2 section headers (##) - sectionHeadingsCount === 2',
      example: `# Comparison

## Left Side
- Modern approach
- Uses hooks
- Easier to test

## Right Side
- Traditional approach
- Uses this.state
- Lifecycle methods`,
      preview: 'Side-by-side content sections with headers'
    },
    {
      layoutType: 'grid',
      title: '⊞ Grid Layout',
      rule: 'Include 3 or more section headers (##) - sectionHeadingsCount > 2',
      example: `# React Ecosystem

## Routing
React Router for navigation

## State Management
Redux, Zustand, Context API

## Styling
CSS Modules, Styled Components

## Testing
Jest, React Testing Library`,
      preview: 'Multi-item grid with organized content blocks'
    },
    {
      layoutType: 'text-image',
      title: '🖼️ Text & Image Layout',
      rule: 'Mix text content with images using ![alt](url) - isMixedContent() returns true',
      example: `# Component Architecture

React follows a component-based architecture:
- Reusable UI pieces
- Props for data flow
- State for interactivity

![React Logo](https://via.placeholder.com/150x100)`,
      preview: 'Text content on left, images on right side'
    },
    {
      layoutType: 'image',
      title: '🖼️ Image Only Layout',
      rule: 'Content with only images and minimal text - isImageOnlyContent() returns true',
      example: `# Diagrams

![React Architecture](https://via.placeholder.com/400x300)
![Component Tree](https://via.placeholder.com/400x200)`,
      preview: 'Image-focused layout with minimal text'
    },
    {
      layoutType: 'text-video',
      title: '📹 Text & Video Layout',
      rule: 'Mix text content with videos using ![【title](youtube:videoId){width=X height=Y} - isMixedVideoContent() returns true',
      example: `# React Tutorial

Learn React fundamentals:
- Components and JSX
- Props and state
- Event handling
- Hooks usage

![【React Basics Tutorial](youtube:RN-UyJbe_yg){width=200 height=113}`,
      preview: 'Text content on left, videos on right side'
    },
    {
      layoutType: 'video',
      title: '🎬 Video Only Layout',
      rule: 'Content with only videos and minimal text - isVideoOnlyContent() returns true',
      example: `# Tutorial Video

![【Complete React Course](youtube:RN-UyJbe_yg){width=200 height=113}`,
      preview: 'Video-focused layout with minimal text'
    },
    {
      layoutType: 'table',
      title: '📊 Table Layout',
      rule: 'All content lines must start and end with | and have consistent column counts. Use ## markers for headers.',
      example: `# Performance Comparison

Column headers: |##Framework|##Bundle Size|##Performance|
Row headers: |##React| + |##Vue| + |##Angular|
Both headers: |##|Col1|Col2| + |Row1|data|data|
No headers: |data|data|data|

List support: |Pros|- point1- point2- point3|
Multiple lists: |- item1- item2|- other1- other2|

Note: |##content| creates no headers (treated as data)`,
      preview: 'Data table with flexible ## header configurations'
    },
    {
      layoutType: 'basic',
      title: '📄 Basic Layout',
      rule: 'Default fallback layout for simple content (no other rules match)',
      example: `# Introduction to React

React is a JavaScript library for building user interfaces.

Key benefits:
- Component-based architecture
- Virtual DOM for performance
- Large ecosystem and community
- Easy to learn and use`,
      preview: 'Standard title and body text layout'
    },
    {
      layoutType: 'activity-labels',
      title: '🏷️ Activity Type Labels (Homework & In-Class)',
      rule: 'Add ### followed by "Homework" or "In-Class Activity" anywhere in your slide to display colored badges in the top-right corner',
      example: `# Assignment Slide

### Homework

Complete the programming exercises:
- Write a basic robot movement function
- Test your code with the simulator

---

# Group Exercise

### In-Class Activity

Work together to solve:
- Debug the sensor reading code
- Implement collision detection`,
      preview: 'Green "Homework" badge or blue "In-Class Activity" badge appears in top-right corner. Works with all layout types.'
    },
    {
      layoutType: 'bold-text',
      title: '**Bold Text Formatting**',
      rule: 'Surround text with double asterisks **text** to make it bold. Works in all content areas including paragraphs and list items.',
      example: `# Formatting Example

This is regular text with **bold words** in the middle.

You can also use it in lists:
- Regular list item
- List item with **bold text**
- Another **bold** word here

Multiple **bold sections** can appear in the **same line**.`,
      preview: 'Text appears bold wherever double asterisks are used. Asterisks are removed and only the formatting remains.'
    },
    {
      layoutType: 'italic-text',
      title: '*Italic Text Formatting*',
      rule: 'Surround text with single asterisks *text* to make it italic. Works in all content areas including paragraphs and list items.',
      example: `# Formatting Example

This is regular text with *italic words* in the middle.

You can also use it in lists:
- Regular list item
- List item with *italic text*
- Another *italic* word here

Multiple *italic sections* can appear in the *same line*.

You can combine **bold** and *italic* formatting together.`,
      preview: 'Text appears italic wherever single asterisks are used. Asterisks are removed and only the formatting remains.'
    }
  ];
};
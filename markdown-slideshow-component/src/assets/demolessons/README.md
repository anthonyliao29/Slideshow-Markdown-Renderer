# Demo Lessons

This directory contains markdown files for demo presentations used by the SlideShowComponent.

## File Structure

- `DemoLesson1.md` - "Block to Text Transition" C++ programming lesson
- Future lesson files can be added following the same pattern

## Markdown Format

Each lesson file should follow these conventions:

### Slide Separators
Use `---` (three dashes) to separate slides:

```markdown
# First Slide Title

Content for first slide...

---

# Second Slide Title

Content for second slide...

---
```

### Supported Content Types

- **Headings**: Use `#`, `##`, `###` for slide titles and sections
- **Lists**: Use `-` or `*` for bullet points
- **Images**: Use `![Alt Text](image-url)` format
- **Text**: Plain text and markdown formatting

### Layout Detection

The component automatically detects layouts based on content structure:

- **Title Layout**: Large headings with minimal content
- **Basic Layout**: Standard title and body text
- **Two-Column Layout**: Content with multiple sections
- **Grid Layout**: Multiple bullet points or structured content
- **Text-Image Layout**: Content with embedded images

## Usage Pattern

To use a lesson file in the application:

```typescript
// Import the markdown file as raw text
import demoContent from './assets/demolessons/DemoLesson1.md?raw';

// Use in component
const [markdownContent] = useState(demoContent);
```

## Adding New Lessons

1. Create a new `.md` file in this directory (e.g., `DemoLesson2.md`)
2. Follow the markdown format conventions above
3. Import using the `?raw` suffix in your component
4. Update your component to use the new content

## Template for New Lessons

```markdown
# Lesson Title

Brief lesson description

---

# Section 1

## Subsection Title

Content here...

---

# Section 2

More content...

---
```

This pattern ensures consistent formatting and proper slide generation across all demo lessons.
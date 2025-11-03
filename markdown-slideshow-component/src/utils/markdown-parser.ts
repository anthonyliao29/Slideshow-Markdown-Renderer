import { remark } from 'remark';

export const processMarkdown = (markdownContent: string) => {
  try {
    // Parse markdown string to AST
    const ast = remark().parse(markdownContent);
    return ast;
  } catch (error) {
    console.error('Error parsing markdown:', error);
    throw new Error('Failed to parse markdown content');
  }
};

export const validateMarkdown = (markdownContent: string): boolean => {
  if (!markdownContent || typeof markdownContent !== 'string') {
    return false;
  }
  
  try {
    remark().parse(markdownContent);
    return true;
  } catch {
    return false;
  }
}; 
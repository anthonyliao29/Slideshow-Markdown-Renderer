export interface BlobReference {
  id: string;
  url: string;
  filename: string;
}

let blobReferenceMap = new Map<string, string>();

export const generateImageId = (): string => {
  return `img-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const handleImagePaste = (
  event: ClipboardEvent, 
  onImagePasted: (markdown: string) => void
): void => {
  const items = event.clipboardData?.items;
  if (!items) return;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    
    if (item.type.startsWith('image/')) {
      event.preventDefault();
      
      const file = item.getAsFile();
      if (!file) continue;

      // Create blob URL for the image
      const blobUrl = URL.createObjectURL(file);
      const imageId = generateImageId();
      const filename = `pasted-image-${imageId}`;

      // Store reference for cleanup
      blobReferenceMap.set(imageId, blobUrl);

      // Generate markdown syntax
      const markdown = `![${filename}](${blobUrl})`;
      
      // Notify parent component
      onImagePasted(markdown);
      
      return; // Handle only first image found
    }
  }
};

export const manageBlobReferences = (
  action: 'add' | 'cleanup', 
  reference?: BlobReference
): void => {
  if (action === 'cleanup') {
    // Cleanup all blob URLs
    blobReferenceMap.forEach((url) => {
      URL.revokeObjectURL(url);
    });
    blobReferenceMap.clear();
  } else if (action === 'add' && reference) {
    // Add new reference (for future use if needed)
    blobReferenceMap.set(reference.id, reference.url);
  }
};
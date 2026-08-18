/**
 * High-performance client-side image compression utility.
 * Optimizes payment receipts and screenshots for storage & fast sync
 * while preserving pin-sharp text readability for UTRs, amounts, and dates.
 */

export interface CompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0.1 to 1.0
  mimeType?: "image/jpeg" | "image/webp";
}

export function compressImage(
  file: File | Blob,
  options: CompressionOptions = {}
): Promise<{ base64: string; sizeKB: number; originalSizeKB: number }> {
  const {
    maxWidth = 1280,
    maxHeight = 1280,
    quality = 0.78,
    mimeType = "image/jpeg",
  } = options;

  const originalSizeKB = Math.round(file.size / 1024);

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (readerEvent) => {
      const img = new Image();

      img.onload = () => {
        let { width, height } = img;

        // Calculate scaling preserving aspect ratio
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not acquire 2D canvas rendering context"));
          return;
        }

        // Use high quality image smoothing for crisp text readability
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        // Fill white background for transparent PNG screenshots
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);

        ctx.drawImage(img, 0, 0, width, height);

        const base64 = canvas.toDataURL(mimeType, quality);
        const head = `data:${mimeType};base64,`;
        const sizeInBytes = Math.round(((base64.length - head.length) * 3) / 4);
        const sizeKB = Math.round(sizeInBytes / 1024);

        resolve({ base64, sizeKB, originalSizeKB });
      };

      img.onerror = () => {
        reject(new Error("Failed to load and parse image file"));
      };

      img.src = readerEvent.target?.result as string;
    };

    reader.onerror = () => {
      reject(new Error("Failed to read image file into memory"));
    };

    reader.readAsDataURL(file);
  });
}

import { mkdir, writeFile } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';
import sharp from 'sharp';
import { fileTypeFromBuffer } from 'file-type';
import DOMPurify from 'isomorphic-dompurify';

const UPLOAD_DIR = join(process.cwd(), 'public', 'uploads');
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// Whitelist of allowed MIME types and their corresponding safe extensions and sharp formats.
const MIME_TYPE_MAP = {
  'image/jpeg': { extension: 'jpg', format: 'jpeg' as const },
  'image/png': { extension: 'png', format: 'png' as const },
  'image/gif': { extension: 'gif', format: 'gif' as const },
  'image/webp': { extension: 'webp', format: 'webp' as const },
  'image/avif': { extension: 'avif', format: 'avif' as const },
  'image/svg+xml': { extension: 'svg', format: null }, // SVG is handled separately
};

type AllowedMimeType = keyof typeof MIME_TYPE_MAP;
const ALLOWED_MIME_TYPES: AllowedMimeType[] = Object.keys(MIME_TYPE_MAP) as AllowedMimeType[];

export class ServerImageProcessor {
  private async ensureUploadDirExists(): Promise<void> {
    try {
      await mkdir(UPLOAD_DIR, { recursive: true });
    } catch (error) {
      console.error('Error creating upload directory:', error);
      throw new Error('Could not create upload directory.');
    }
  }

  async processAndSaveImage(file: File): Promise<{ url: string; error: string | null }> {
    if (file.size > MAX_FILE_SIZE) {
      return { url: '', error: `File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB.` };
    }

    try {
      const buffer = Buffer.from(await file.arrayBuffer());
      
      const fileType = await fileTypeFromBuffer(buffer);
      const detectedMime = fileType?.mime;

      if (!detectedMime || !(ALLOWED_MIME_TYPES as string[]).includes(detectedMime)) {
        return { url: '', error: 'Invalid file content. Only JPEG, PNG, GIF, WebP, AVIF, and SVG are allowed.' };
      }
      
      const validMime = detectedMime as AllowedMimeType;

      await this.ensureUploadDirExists();

      const { extension, format } = MIME_TYPE_MAP[validMime];
      const uniqueFilename = `${randomUUID()}.${extension}`;
      const outputPath = join(UPLOAD_DIR, uniqueFilename);

      if (format) {
        // For raster images, process with sharp
        await sharp(buffer)
          .resize(1200, 800, { fit: 'inside', withoutEnlargement: true })
          .toFormat(format, { quality: 80 })
          .toFile(outputPath);
      } else {
        if (validMime === 'image/svg+xml') {
            const svgContent = buffer.toString('utf-8');
            const sanitizedSvg = DOMPurify.sanitize(svgContent, {
              ALLOWED_TAGS: ['svg', 'g', 'path', 'rect', 'circle', 'line', 'text', 'tspan', 'defs', 'style'],
              ALLOWED_ATTR: ['width', 'height', 'viewBox', 'fill', 'stroke', 'stroke-width', 'd', 'cx', 'cy', 'r', 'x', 'y', 'transform', 'style', 'class'],
              FORBID_TAGS: ['script', 'foreignObject', 'iframe', 'embed', 'object'],
              FORBID_ATTR: ['on* '],
              ALLOWED_URI_REGEXP: /^(https?:|data:image\/)/i
            });

            if (!sanitizedSvg) {
              console.error('SVG sanitization resulted in an empty string. Aborting save for security reasons.');
              throw new Error('Invalid SVG content. The file might be corrupted or contain disallowed elements.');
            }

            await writeFile(outputPath, sanitizedSvg, 'utf-8');
        } else {
            console.error(`Attempted to save an unsupported non-raster file type: ${validMime}`);
            throw new Error(`Unsupported file type: ${validMime}`);
        }
      }

      return { url: `/uploads/${uniqueFilename}`, error: null };
    } catch (err) {
      console.error('Failed to process or save image:', err);
      const errorMessage = err instanceof Error ? err.message : 'Server error during image processing.';
      return { url: '', error: errorMessage };
    }
  }
}


import { NextRequest, NextResponse } from 'next/server';
import { ServerImageProcessor } from '@/lib/image/image-processor';

// Pre-define magic bytes for common image formats
const magicBytes: { [key: string]: Uint8Array } = {
  jpeg: new Uint8Array([0xFF, 0xD8, 0xFF]),
  png: new Uint8Array([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
  gif: new Uint8Array([0x47, 0x49, 0x46, 0x38]),
  webp: new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50]),
};

async function validateImageContent(file: File): Promise<boolean> {
  const buffer = await file.arrayBuffer();
  const view = new Uint8Array(buffer);

  return Object.values(magicBytes).some(bytes =>
    bytes.every((byte, index) => view[index] === byte)
  );
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const fileEntry = formData.get('file');

  if (!fileEntry || !(fileEntry instanceof File)) {
    return NextResponse.json(
      { error: 'No file provided or file must be an uploaded File.' },
      { status: 400 }
    );
  }

  // Validate file content against magic bytes
  if (!await validateImageContent(fileEntry)) {
    return NextResponse.json(
      { error: 'Invalid file content. Only JPEG, PNG, GIF, and WebP formats are allowed.' },
      { status: 400 }
    );
  }

  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  if (fileEntry.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: 'File size exceeds maximum allowed size of 5MB.' },
      { status: 413 } // 413 Payload Too Large
    );
  }

  const processor = new ServerImageProcessor();
  const { url, error } = await processor.processAndSaveImage(fileEntry);

  if (error) {
    return NextResponse.json({ error }, { status: 400 });
  }

  return NextResponse.json({ url });
}

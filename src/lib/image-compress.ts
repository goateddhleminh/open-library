const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/avif']);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB before client-side WebP compression

export function validateImageFile(
  file: { type: string; size: number }
): { ok: true } | { ok: false; error: string } {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return { ok: false, error: 'Only PNG, JPG, WebP, or AVIF images are supported.' };
  }
  if (file.size <= 0) {
    return { ok: false, error: 'Selected image file is empty.' };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: 'Image must be smaller than 10 MB.' };
  }
  return { ok: true };
}

export async function compressImageToWebP(
  file: File,
  maxWidth = 1600,
  quality = 0.82
): Promise<Blob> {
  const check = validateImageFile(file);
  if (!check.ok) {
    throw new Error(check.error);
  }

  const bitmap = await createImageBitmap(file);
  try {
    const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize canvas for image compression.');
    }
    ctx.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', quality)
    );
    if (!blob) {
      throw new Error('Failed to encode WebP image.');
    }
    return blob;
  } finally {
    bitmap.close();
  }
}

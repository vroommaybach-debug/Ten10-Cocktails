'use client';

import {getDownloadURL, ref, uploadBytes} from 'firebase/storage';
import {storage} from './client';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const TARGET_MAX_WIDTH = 1200;

export async function compressImageToWebp(
  file: File,
  maxWidth = TARGET_MAX_WIDTH,
  quality = 0.84
): Promise<Blob> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, or WebP).');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error('Could not decode the selected image.'));
      element.src = objectUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas is unavailable for image compression.');
    }

    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) {
            resolve(result);
          } else {
            reject(new Error('Failed to encode WebP image.'));
          }
        },
        'image/webp',
        quality
      );
    });

    if (blob.size > MAX_UPLOAD_BYTES) {
      throw new Error(
        'Compressed image still exceeds 5MB. Please select a smaller image.'
      );
    }

    return blob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function uploadAdminImage(params: {
  folder: 'menu' | 'events' | 'brand';
  slug: string;
  file: File;
}): Promise<string> {
  const safeSlug =
    params.slug
      .toLowerCase()
      .replace(/[^a-z0-9\-]+/g, '-')
      .replace(/^-|-$/g, '') || 'asset';

  const compressedBlob = await compressImageToWebp(params.file);
  const objectPath = `${params.folder}/${safeSlug}-${Date.now()}.webp`;
  const storageRef = ref(storage, objectPath);

  await uploadBytes(storageRef, compressedBlob, {
    contentType: 'image/webp',
    cacheControl: 'public, max-age=31536000, immutable',
  });

  return getDownloadURL(storageRef);
}

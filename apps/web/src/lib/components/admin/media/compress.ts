import { MAX_UPLOAD_BYTES } from '@fo/shared/limits';

export interface CompressedImage {
  image: Blob;
  thumbnail: Blob;
  width: number;
  height: number;
}

function dimensions(width: number, height: number, limit: number) {
  const scale = Math.min(1, limit / Math.max(width, height));
  return [
    Math.max(1, Math.round(width * scale)),
    Math.max(1, Math.round(height * scale)),
  ] as const;
}

async function encode(canvas: HTMLCanvasElement): Promise<Blob> {
  for (const type of ['image/webp', 'image/jpeg']) {
    if (type === 'image/jpeg') {
      const context = canvas.getContext('2d');
      if (!context) throw new Error('canvas');
      context.globalCompositeOperation = 'destination-over';
      context.fillStyle = getComputedStyle(document.documentElement)
        .getPropertyValue('--color-surface')
        .trim();
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.globalCompositeOperation = 'source-over';
    }
    for (const quality of [0.88, 0.75, 0.6, 0.45]) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, type, quality),
      );
      if (blob && blob.type === type && blob.size <= MAX_UPLOAD_BYTES)
        return blob;
    }
  }
  throw new Error('size');
}

export async function compressImage(file: File): Promise<CompressedImage> {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: 'from-image',
  });
  try {
    const render = async (limit: number) => {
      const [width, height] = dimensions(bitmap.width, bitmap.height, limit);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('canvas');
      context.drawImage(bitmap, 0, 0, width, height);
      const blob = await encode(canvas);
      canvas.width = 0;
      canvas.height = 0;
      return { blob, width, height };
    };
    const image = await render(1920);
    const thumbnail = await render(400);
    return {
      image: image.blob,
      thumbnail: thumbnail.blob,
      width: image.width,
      height: image.height,
    };
  } finally {
    bitmap.close();
  }
}

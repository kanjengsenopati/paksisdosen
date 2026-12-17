export interface CompressedImageResult {
  dataUrl: string;
  byteLength: number;
  width: number;
  height: number;
}

const MAX_RAW_FILE_BYTES = 15 * 1024 * 1024; // 15 MB raw input cap
export const MAX_PORTRAIT_DATA_URL_LENGTH = 250000;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result) {
        resolve(reader.result);
      } else {
        reject(new Error('Berkas gambar gagal dibaca sebagai Data URL.'));
      }
    };
    reader.onerror = () => {
      reject(new Error('Terjadi kesalahan saat membaca berkas dari perangkat.'));
    };
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      reject(new Error('Format gambar tidak dapat diproses oleh peramban.'));
    };
    img.src = src;
  });
}

function encodeCanvasImage(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number,
): string {
  try {
    const encoded = canvas.toDataURL(mimeType, quality);
    if (encoded.startsWith(`data:${mimeType}`)) {
      return encoded;
    }
  } catch {
    // Fallback below if mimeType is unsupported
  }
  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * Mengubah ukuran dan mengompresi gambar profil secara otomatis di peramban
 * agar menghasilkan Data URL ringan yang aman disimpan di Firestore dan cepat dimuat.
 */
export async function compressPortraitFileToDataUrl(
  file: File,
  maxDataUrlLength = MAX_PORTRAIT_DATA_URL_LENGTH,
): Promise<CompressedImageResult> {
  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('Berkas yang dipilih harus berupa gambar (JPG, PNG, WebP, atau SVG).');
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('Ukuran berkas melebihi 15 MB. Pilih foto dengan ukuran lebih kecil.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);

  if (file.type === 'image/svg+xml') {
    if (rawDataUrl.length > maxDataUrlLength) {
      throw new Error('Ukuran berkas SVG terlalu besar untuk disimpan langsung.');
    }
    return {
      dataUrl: rawDataUrl,
      byteLength: rawDataUrl.length,
      width: 0,
      height: 0,
    };
  }

  const img = await loadImageElement(rawDataUrl);
  const naturalWidth = img.naturalWidth || img.width || 800;
  const naturalHeight = img.naturalHeight || img.height || 800;

  const dimensionSteps = [800, 640, 480];
  const qualitySteps = [0.85, 0.72, 0.58, 0.45];

  let bestResult: CompressedImageResult | null = null;

  for (const maxDim of dimensionSteps) {
    const scale = Math.min(1, maxDim / Math.max(naturalWidth, naturalHeight));
    const targetWidth = Math.max(1, Math.round(naturalWidth * scale));
    const targetHeight = Math.max(1, Math.round(naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Peramban tidak mendukung konteks Canvas untuk memproses gambar.');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    for (const quality of qualitySteps) {
      const candidate = encodeCanvasImage(canvas, 'image/webp', quality);
      const result: CompressedImageResult = {
        dataUrl: candidate,
        byteLength: candidate.length,
        width: targetWidth,
        height: targetHeight,
      };
      bestResult = result;
      if (candidate.length <= maxDataUrlLength) {
        return result;
      }
    }
  }

  if (bestResult && bestResult.byteLength <= maxDataUrlLength) {
    return bestResult;
  }

  throw new Error(
    'Ukuran gambar setelah kompresi masih melebihi batas penyimpanan cloud (250 KB). Silakan pilih foto lain.',
  );
}

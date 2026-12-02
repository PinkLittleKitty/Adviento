export const compressImageFile = (
  file: File,
  maxWidth: number = 900,
  maxHeight: number = 900,
  quality: number = 0.72,
  maxBase64Chars: number = 110_000
): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('El archivo no es una imagen válida'));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let width = img.width;
      let height = img.height;

      if (width > maxWidth || height > maxHeight) {
        if (width / height > maxWidth / maxHeight) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        } else {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('No se pudo obtener el contexto 2D del canvas'));
        return;
      }

      ctx.fillStyle = '#120307';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      let currentQuality = quality;
      let result = canvas.toDataURL('image/jpeg', currentQuality);

      while (result.length > maxBase64Chars && currentQuality > 0.35) {
        currentQuality = Math.max(0.35, currentQuality - 0.1);
        result = canvas.toDataURL('image/jpeg', currentQuality);
      }

      resolve(result);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Error al cargar la imagen para compresión'));
    };

    img.src = objectUrl;
  });
};

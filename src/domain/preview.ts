const PREVIEW_PX = 480;

export async function createPreviewUrl(
  file: File
): Promise<string> {
  
  const bitmap = await createImageBitmap(file);

  try {

    const scale = Math.min(1, PREVIEW_PX / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((r) => {
      return canvas.toBlob(r, "image/webp", 0.8);
    });

    if (!blob) throw new Error("Preview failed");
    canvas.width = canvas.height = 0;

    return URL.createObjectURL(blob);

  } finally {

    bitmap.close();

  }
  
}

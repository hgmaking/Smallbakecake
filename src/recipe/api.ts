import { type ParseRecipeResponse, type RecipeSource } from './schema';

/** Sends a recipe to the server function to be read. */
export async function readRecipe(source: RecipeSource): Promise<ParseRecipeResponse> {
  try {
    const response = await fetch('/api/parse-recipe', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(source),
    });
    const data = (await response.json()) as ParseRecipeResponse;
    if (data && typeof data === 'object' && 'ok' in data) return data;
  } catch {
    // Fall through to the generic message.
  }
  return { ok: false, message: 'We couldn’t reach the recipe reader. Check your connection and try again.' };
}

const MAX_EDGE_PX = 1568;

/**
 * Shrinks a phone photo before sending it: big enough to read the text,
 * small enough to upload quickly. Returns base64 JPEG data.
 */
export async function photoToJpeg(file: File): Promise<{ mediaType: 'image/jpeg'; data: string }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE_PX / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  return { mediaType: 'image/jpeg', data: dataUrl.slice(dataUrl.indexOf(',') + 1) };
}

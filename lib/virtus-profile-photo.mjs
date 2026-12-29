export const PROFILE_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_PROFILE_PHOTO_UPLOAD_BYTES = 2 * 1024 * 1024;
export const MAX_PROFILE_PHOTO_SOURCE_BYTES = 25 * 1024 * 1024;
const MAX_PIXELS = 80_000_000;
const RESIZED_TARGET_BYTES = 1_800_000;

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("This photograph could not be opened. Choose a valid image."));
    image.src = url;
  });
}

function encodeCanvas(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Keep the API/storage limit unchanged while letting people select ordinary
 * full-size camera photos. The original never leaves the device or changes.
 */
export async function prepareProfilePhoto(file) {
  if (!PROFILE_PHOTO_TYPES.includes(file.type)) {
    throw new Error("Choose a JPEG, PNG or WebP photograph.");
  }
  if (file.size < 100) {
    throw new Error("This photograph is too small or invalid. Choose another image.");
  }
  if (file.size > MAX_PROFILE_PHOTO_SOURCE_BYTES) {
    throw new Error("Choose a photograph up to 25 MB.");
  }
  if (file.size <= MAX_PROFILE_PHOTO_UPLOAD_BYTES) return file;

  const sourceUrl = URL.createObjectURL(file);
  let canvas;
  try {
    const image = await loadImage(sourceUrl);
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    if (!width || !height || width * height > MAX_PIXELS) {
      throw new Error("This photograph has very large dimensions. Choose a smaller image.");
    }

    canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Your device could not resize this photograph. Choose a smaller image.");
    // JPEG is widely supported; WebP preserves PNG transparency. Browsers
    // without WebP encoding may return PNG instead, which is also accepted.
    const type = file.type === "image/jpeg" ? "image/jpeg" : "image/webp";
    for (const [maxSide, quality] of [[1200, 0.88], [960, 0.78], [720, 0.72], [480, 0.65]]) {
      const scale = Math.min(1, maxSide / Math.max(width, height));
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await encodeCanvas(canvas, type, quality);
      if (!blob || !PROFILE_PHOTO_TYPES.includes(blob.type) || blob.size < 100 || blob.size > RESIZED_TARGET_BYTES) continue;
      const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[blob.type];
      return new File([blob], "profile-photo." + extension, { type: blob.type });
    }
    throw new Error("This photograph could not be resized enough. Choose a smaller image.");
  } finally {
    URL.revokeObjectURL(sourceUrl);
    if (canvas) {
      canvas.width = 1;
      canvas.height = 1;
    }
  }
}

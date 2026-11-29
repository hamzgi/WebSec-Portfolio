import "server-only";
import sharp from "sharp";

export const MAX_THUMBNAIL_UPLOAD = 3 * 1024 * 1024;
const MAX_PIXELS = 16_000_000;
const MAX_OUTPUT = 700 * 1024;

export class ThumbnailError extends Error {}

/** Decode supported raster formats and re-encode without metadata or animation. */
export async function prepareThumbnail(file: File): Promise<Buffer> {
  if (file.size === 0) throw new ThumbnailError("이미지 파일이 비어 있습니다.");
  if (file.size > MAX_THUMBNAIL_UPLOAD) throw new ThumbnailError("썸네일은 3MB 이하의 파일을 선택해 주세요.");
  const input = Buffer.from(await file.arrayBuffer());
  try {
    const metadata = await sharp(input, { limitInputPixels: MAX_PIXELS, failOn: "error" }).metadata();
    if (!["jpeg", "png", "webp"].includes(metadata.format || "") || (metadata.pages && metadata.pages > 1)) throw new ThumbnailError("JPG, PNG, 정지 이미지 WebP만 사용할 수 있습니다.");
    if (!metadata.width || !metadata.height || metadata.width * metadata.height > MAX_PIXELS) throw new ThumbnailError("이미지는 최대 1,600만 픽셀까지 사용할 수 있습니다.");
    const create = (quality: number) => sharp(input, { limitInputPixels: MAX_PIXELS, failOn: "error" }).rotate().resize({ width: 1200, height: 900, fit: "inside", withoutEnlargement: true }).webp({ quality }).toBuffer();
    let output = await create(78);
    if (output.length > MAX_OUTPUT) output = await create(55);
    if (output.length > MAX_OUTPUT) throw new ThumbnailError("이미지를 충분히 줄이지 못했습니다. 더 작은 이미지를 선택해 주세요.");
    return output;
  } catch (error) {
    if (error instanceof ThumbnailError) throw error;
    throw new ThumbnailError("이미지를 읽을 수 없습니다. JPG, PNG 또는 WebP 파일을 확인해 주세요.");
  }
}

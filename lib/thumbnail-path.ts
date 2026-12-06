/** The image route checks publication state for every request. */
export function thumbnailPath(id: string, updatedAt: unknown): string {
  if (!/^[a-f\d]{24}$/i.test(id) || !(updatedAt instanceof Date) || Number.isNaN(updatedAt.getTime())) return "";
  return `/api/project-thumbnails/${id}?v=${updatedAt.getTime()}`;
}

export function journeyPhotoPath(id: string, updatedAt: unknown): string {
  if (!/^[a-f\d]{24}$/i.test(id) || !(updatedAt instanceof Date) || Number.isNaN(updatedAt.getTime())) return "";
  return `/api/journey-photos/${id}?v=${updatedAt.getTime()}`;
}

// Central configuration for the in-browser PDF editor.
export const MAX_UPLOAD_SIZE_MB = 100;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_SIZE_MB * 1024 * 1024;
export const LARGE_FILE_WARNING_MB = 40;
export const LARGE_FILE_WARNING_BYTES = LARGE_FILE_WARNING_MB * 1024 * 1024;

export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const ZOOM_LEVELS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];

export const THUMB_SCALE = 0.22;
export const EXPORT_OVERLAY_SCALE = 2.5;

export const DEFAULT_PAGE_SIZE = { w: 612, h: 792 }; // US Letter in PDF points

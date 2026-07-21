export const ADMIN_COOKIE = "bwfpi_admin_session";

export const SITE_MEDIA_SLOTS = new Set([
  "hero", "about", "prahari-background", "prahari-poster", "market-seed",
  "market-farmer", "market-harvest", "market-market", "market-consumer",
  "market-truth", "vision", "leader-male", "leader-female", "contact",
]);

export const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
export const DOCUMENT_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export const MAX_SITE_IMAGE_SIZE = 12 * 1024 * 1024;
export const MAX_TALENT_FILE_SIZE = 10 * 1024 * 1024;

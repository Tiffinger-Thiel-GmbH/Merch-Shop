-- Store this backend's own image URLs as paths; the public host is prepended at runtime from PUBLIC_BASE_URL.
-- Only localhost /assets/ URLs are rewritten; any other absolute URL (e.g. an external CDN) is kept as-is.
UPDATE "Product"
SET "imageUrl" = regexp_replace("imageUrl", '^https?://(localhost|127\.0\.0\.1)(:[0-9]+)?', '')
WHERE "imageUrl" ~ '^https?://(localhost|127\.0\.0\.1)(:[0-9]+)?/assets/';

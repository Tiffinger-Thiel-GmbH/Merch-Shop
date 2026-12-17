-- Store this backend's own image URLs as paths; the public host is prepended at runtime from PUBLIC_BASE_URL.
-- Only the URLs the seed wrote (http://localhost:3000/assets/...) are rewritten; every other URL is kept as-is.
UPDATE "Product"
SET "imageUrl" = substr("imageUrl", length('http://localhost:3000') + 1)
WHERE "imageUrl" LIKE 'http://localhost:3000/assets/%';

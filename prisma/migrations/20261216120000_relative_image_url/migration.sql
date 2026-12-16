-- Store image URLs as paths; the public host is prepended at runtime from PUBLIC_BASE_URL.
UPDATE "Product" SET "imageUrl" = regexp_replace("imageUrl", '^https?://[^/]+', '');

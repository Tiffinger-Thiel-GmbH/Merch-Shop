import { Product } from '../../../../generated/prisma/client';
import { ProductDTO } from '../dtos/product.dto';

// imageUrl is stored as a path (e.g. /assets/<id>), MS Teams needs an absolute Path
export function getPublicBaseUrl(): URL {
  const baseUrl = process.env.PUBLIC_BASE_URL || `http://localhost:${process.env.PORT ?? 3000}`;
  const url = URL.canParse(baseUrl) ? new URL(baseUrl) : null;
  if (!url || (url.protocol !== 'http:' && url.protocol !== 'https:')) {
    throw new Error(
      `PUBLIC_BASE_URL must be a full http(s) URL like "https://merch.tiffi.dev", got ${JSON.stringify(baseUrl)}`,
    );
  }
  return url;
}

function toPublicUrl(path: string): string {
  const url = new URL(path, getPublicBaseUrl());
  // Changing ASSET_VERSION gives clients (e.g. the MS Teams image proxy) new URLs, so they don't reuse cached results.
  const assetVersion = process.env.ASSET_VERSION;
  if (assetVersion && url.origin === getPublicBaseUrl().origin) {
    url.searchParams.set('v', assetVersion);
  }
  return url.toString();
}

export function mapProductDTO(product: Product): ProductDTO {
  return {
    id: product.id,
    name: product.name,
    description: product.description || null,
    imageUrl: toPublicUrl(product.imageUrl),
  };
}

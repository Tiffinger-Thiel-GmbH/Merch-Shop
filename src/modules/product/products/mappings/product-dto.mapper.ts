import { Product } from '../../../../generated/prisma/client';
import { ProductDTO } from '../dtos/product.dto';

// imageUrl is stored as a path (e.g. /assets/<id>); clients such as MS Teams need an absolute, publicly reachable URL.
export function getPublicBaseUrl(): URL {
  const baseUrl = process.env.PUBLIC_BASE_URL || `http://localhost:${process.env.PORT ?? 3000}`;
  const url = new URL(baseUrl);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`PUBLIC_BASE_URL must be an http(s) URL, got "${baseUrl}"`);
  }
  return url;
}

function toPublicUrl(path: string): string {
  return new URL(path, getPublicBaseUrl()).toString();
}

export function mapProductDTO(product: Product): ProductDTO {
  return {
    id: product.id,
    name: product.name,
    description: product.description || null,
    imageUrl: toPublicUrl(product.imageUrl),
  };
}

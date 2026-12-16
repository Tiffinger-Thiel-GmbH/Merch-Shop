import { Product } from '../../../../generated/prisma/client';
import { ProductDTO } from '../dtos/product.dto';

// imageUrl is stored as a path (e.g. /assets/<id>); clients such as MS Teams need an absolute, publicly reachable URL.
function toPublicUrl(path: string): string {
  const baseUrl = process.env.PUBLIC_BASE_URL ?? `http://localhost:${process.env.PORT ?? 3000}`;
  return new URL(path, baseUrl).toString();
}

export function mapProductDTO(product: Product): ProductDTO {
  return {
    id: product.id,
    name: product.name,
    description: product.description || null,
    imageUrl: toPublicUrl(product.imageUrl),
  };
}

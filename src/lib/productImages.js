export function productImages(product) {
  if (!product) return [];
  return [...new Set([product.image_url, ...(Array.isArray(product.images) ? product.images : [])].filter((url) => typeof url === "string" && url))];
}

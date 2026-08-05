export interface ProductImage {
  secure_url: string;
  public_id?: string;
}

export interface Product {
  _id?: string;
  id: string;
  name: string;
  slug: string;
  price: number;
  originalPrice?: number;
  discountPrice?: number;
  description: string;
  category: string;
  brand?: string;
  stock?: number;
  status?: string;
  soldOut?: boolean;
  images: (string | ProductImage)[];
  sizes: string[];
  colors: string[];
  features?: string[];
  tags?: string[];
  inStock?: boolean;
  isNew?: boolean;
  isTrending?: boolean;
  featured?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem extends Product {
  cartItemId: string; // unique id combining product id, size, and color
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export function getImageUrl(img?: string | ProductImage): string {
  if (!img) return "/placeholder.jpg";
  if (typeof img === "string") return img;
  return img.secure_url || "/placeholder.jpg";
}

export function getProductImageUrls(product: Product): string[] {
  if (!product || !Array.isArray(product.images) || product.images.length === 0) {
    return ["/placeholder.jpg"];
  }
  return product.images.map((img) => getImageUrl(img));
}

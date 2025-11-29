export interface Product {
    id: number;
    sku: string;
    name: string;
    slug: string;
    description: string;
    category_name: string;
    price: number; // Computed field from backend
    images: ProductImage[];
}

export interface ProductImage {
    id: number;
    image: string;
    is_primary: boolean;
    order: number;
}

"use client"

import { Product } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useCart } from '@/store/cart';
import { Badge } from '@/components/ui/badge';

interface ProductCardProps {
    product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
    const addItem = useCart((state) => state.addItem);

    return (
        <Card className="overflow-hidden flex flex-col h-full transition-all hover:shadow-lg">
            <div className="aspect-square bg-muted relative">
                {/* Placeholder for image */}
                {product.images?.[0]?.image ? (
                    <img
                        src={product.images[0].image}
                        alt={product.name}
                        className="object-cover w-full h-full"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        No Image
                    </div>
                )}
            </div>
            <CardHeader className="p-4">
                <div className="flex justify-between items-start gap-2">
                    <CardTitle className="text-lg line-clamp-1">{product.name}</CardTitle>
                    <Badge variant="secondary" className="shrink-0">${product.price.toLocaleString()}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{product.category_name}</p>
            </CardHeader>
            <CardContent className="p-4 pt-0 flex-1">
                <p className="text-sm text-muted-foreground line-clamp-2">
                    {product.description}
                </p>
            </CardContent>
            <CardFooter className="p-4 pt-0">
                <Button
                    className="w-full"
                    onClick={() => addItem({
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        quantity: 1,
                        image: product.images?.[0]?.image
                    })}
                >
                    Add to Cart
                </Button>
            </CardFooter>
        </Card>
    );
}

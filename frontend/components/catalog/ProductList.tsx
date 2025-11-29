"use client"

import { useEffect, useState } from 'react';
import { Product } from '@/types';
import api from '@/lib/api';
import ProductCard from './ProductCard';
import { Loader2 } from 'lucide-react';
import CategoryTreeSelect from '@/components/inventory/CategoryTreeSelect';

export default function ProductList() {
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                let url = '/products/products/';
                if (selectedCategory) {
                    url += `?category=${selectedCategory}`;
                }
                const response = await api.get(url);
                // Handle pagination results or direct list
                const data = response.data.results ? response.data.results : response.data;
                setProducts(data);
            } catch (err) {
                console.error(err);
                setError('Failed to load products. Make sure the backend is running and you have a tenant configured.');
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [selectedCategory]);

    if (error) {
        return (
            <div className="text-center text-destructive py-10">
                {error}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="w-full md:w-64">
                <CategoryTreeSelect
                    value={selectedCategory}
                    onChange={setSelectedCategory}
                />
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : products.length === 0 ? (
                <div className="text-center text-muted-foreground py-10">
                    No products found in this category.
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
}

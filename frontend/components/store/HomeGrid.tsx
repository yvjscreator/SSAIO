"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShoppingCart } from "lucide-react"
import Link from "next/link"

export default function HomeGrid() {
    const [products, setProducts] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        api.get('/products/products/') // Public endpoint? Need to check permissions
            .then(res => setProducts(res.data.results || res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false))
    }, [])

    if (loading) return <div className="p-8 text-center">Cargando productos...</div>

    return (
        <div className="container py-8">
            <h2 className="text-3xl font-bold tracking-tight mb-8">Nuestros Productos</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((product) => (
                    <Card key={product.id} className="overflow-hidden group">
                        <div className="aspect-square relative bg-muted">
                            {product.image ? (
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="object-cover w-full h-full transition-transform group-hover:scale-105"
                                />
                            ) : (
                                <div className="flex items-center justify-center h-full text-muted-foreground">
                                    Sin Imagen
                                </div>
                            )}
                        </div>
                        <CardContent className="p-4">
                            <h3 className="font-semibold truncate">{product.name}</h3>
                            <p className="text-sm text-muted-foreground mt-1">${parseFloat(product.price).toLocaleString()}</p>
                        </CardContent>
                        <CardFooter className="p-4 pt-0">
                            <Button className="w-full">
                                <ShoppingCart className="mr-2 h-4 w-4" />
                                Agregar
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    )
}

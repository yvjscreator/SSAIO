"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import ProductForm from "@/components/admin/ProductForm"
import api from "@/lib/api"
import { AdminProduct } from "@/types/admin"

export default function EditProductPage() {
    const params = useParams()
    const [product, setProduct] = useState<AdminProduct | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                // Assuming the route param is the ID, but API uses slug. 
                // However, the list view links to /admin/products/{id}.
                // If the API only supports slug lookup, we have a problem.
                // Let's check if we can fetch by ID or if we need to change the link to use slug.
                // For now, let's assume we can fetch by ID if we change the API or if we use slug in the URL.
                // Actually, the ProductViewSet lookup_field is 'slug'.
                // So the URL should be /admin/products/{slug}.

                const response = await api.get(`/products/products/${params.slug}/`)
                setProduct(response.data)
            } catch (error) {
                console.error("Failed to fetch product", error)
            } finally {
                setLoading(false)
            }
        }

        if (params.slug) {
            fetchProduct()
        }
    }, [params.slug])

    if (loading) {
        return <div>Loading...</div>
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Editar Producto</h1>
            <ProductForm initialData={product} />
        </div>
    )
}

"use client"

import { useEffect, useState } from "react"
import { AdminProduct } from "@/types/admin"
import { columns } from "./columns"
import { DataTable } from "@/components/ui/data-table"
import api from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"

export default function ProductsPage() {
    const [data, setData] = useState<AdminProduct[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.get('/products/products/')
                setData(response.data)
            } catch (error) {
                console.error("Failed to fetch products", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    if (loading) {
        return <div className="p-8">Cargando productos...</div>
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Productos</h1>
                <Button asChild>
                    <Link href="/admin/inventory/products/new">
                        <Plus className="mr-2 h-4 w-4" /> Nuevo Producto
                    </Link>
                </Button>
            </div>

            <DataTable columns={columns} data={data} searchKey="name" />
        </div>
    )
}

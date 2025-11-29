"use client"

import { useEffect, useState } from "react"
import { StockMovement } from "@/types/inventory"
import { columns } from "./columns"
import { DataTable } from "@/components/ui/data-table"
import api from "@/lib/api"

export default function MovementsPage() {
    const [data, setData] = useState<StockMovement[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.get('/inventory/movements/')
                setData(response.data)
            } catch (error) {
                console.error("Failed to fetch movements", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    if (loading) {
        return <div className="p-8">Cargando movimientos...</div>
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight">Movimientos de Stock</h2>
            </div>

            <DataTable columns={columns} data={data} searchKey="product_name" />
        </div>
    )
}

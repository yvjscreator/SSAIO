"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { columns, LowStockProduct } from "./columns"
import { DataTable } from "@/components/ui/data-table"

export default function LowStockReportPage() {
    const [data, setData] = useState<LowStockProduct[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.get('/inventory/reports/low-stock/')
                setData(response.data)
            } catch (error) {
                console.error("Failed to fetch low stock report", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    if (loading) {
        return <div className="p-8">Cargando reporte de stock bajo...</div>
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight">Reporte de Stock Bajo</h2>
            </div>

            <DataTable columns={columns} data={data} searchKey="name" />
        </div>
    )
}

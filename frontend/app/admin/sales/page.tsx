"use client"

import { useEffect, useState } from "react"
import { Sale } from "@/types/sales"
import { columns } from "./columns"
import { DataTable } from "@/components/ui/data-table"
import api from "@/lib/api"

export default function SalesPage() {
    const [data, setData] = useState<Sale[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.get('/sales/sales/')
                setData(response.data)
            } catch (error) {
                console.error("Failed to fetch sales", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    if (loading) {
        return <div className="p-8">Cargando ventas...</div>
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight">Ventas Realizadas</h2>
            </div>

            <DataTable columns={columns} data={data} searchKey="customer_name" />
        </div>
    )
}

"use client"

import { useEffect, useState } from "react"
import { Reception } from "@/types/inventory"
import { columns } from "./columns"
import { DataTable } from "@/components/ui/data-table"
import api from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"

export default function ReceptionsPage() {
    const [data, setData] = useState<Reception[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.get('/inventory/receptions/')
                setData(response.data)
            } catch (error) {
                console.error("Failed to fetch receptions", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    if (loading) {
        return <div className="p-8">Cargando recepciones...</div>
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight">Recepciones de Mercadería</h2>
                <Button asChild>
                    <Link href="/admin/inventory/receptions/new">
                        <Plus className="mr-2 h-4 w-4" /> Nueva Recepción
                    </Link>
                </Button>
            </div>

            <DataTable columns={columns} data={data} searchKey="supplier_name" />
        </div>
    )
}

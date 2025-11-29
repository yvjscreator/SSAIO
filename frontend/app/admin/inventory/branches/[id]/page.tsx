"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import api from "@/lib/api"
import { Branch } from "@/types/inventory"
import BranchForm from "@/components/inventory/BranchForm"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"

export default function EditBranchPage() {
    const params = useParams()
    const [branch, setBranch] = useState<Branch | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const loadBranch = async () => {
            try {
                const res = await api.get(`/inventory/branches/${params.id}/`)
                setBranch(res.data)
            } catch (error) {
                console.error("Error loading branch", error)
            } finally {
                setLoading(false)
            }
        }
        loadBranch()
    }, [params.id])

    if (loading) {
        return <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
    }

    if (!branch) {
        return <div>Sucursal no encontrada</div>
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Editar Sucursal</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Detalles de la Sucursal</CardTitle>
                </CardHeader>
                <CardContent>
                    <BranchForm initialData={branch} isEditing />
                </CardContent>
            </Card>
        </div>
    )
}

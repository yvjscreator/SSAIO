"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Plus, Pencil, Trash2, MapPin, Phone } from "lucide-react"
import api from "@/lib/api"
import { Branch } from "@/types/inventory"
import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"

export default function BranchesPage() {
    const [branches, setBranches] = useState<Branch[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadBranches()
    }, [])

    const loadBranches = async () => {
        try {
            const res = await api.get('/inventory/branches/')
            setBranches(res.data)
        } catch (error) {
            console.error("Error loading branches", error)
            toast.error("Error al cargar sucursales")
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm("¿Estás seguro de eliminar esta sucursal?")) return

        try {
            await api.delete(`/inventory/branches/${id}/`)
            toast.success("Sucursal eliminada")
            loadBranches()
        } catch (error) {
            console.error("Error deleting branch", error)
            toast.error("No se puede eliminar la sucursal (posiblemente tenga stock asociado)")
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Sucursales</h1>
                <Link href="/admin/inventory/branches/new">
                    <Button>
                        <Plus className="mr-2 h-4 w-4" /> Nueva Sucursal
                    </Button>
                </Link>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Listado de Sucursales</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nombre</TableHead>
                                <TableHead>Código</TableHead>
                                <TableHead>Ubicación</TableHead>
                                <TableHead>Tipo</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead className="text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {branches.map((branch) => (
                                <TableRow key={branch.id}>
                                    <TableCell className="font-medium">
                                        {branch.name}
                                        {branch.is_main && (
                                            <Badge variant="secondary" className="ml-2 text-xs">Principal</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell>{branch.code}</TableCell>
                                    <TableCell>
                                        <div className="flex flex-col text-sm">
                                            <span className="flex items-center gap-1">
                                                <MapPin className="h-3 w-3 text-muted-foreground" />
                                                {branch.city}, {branch.address}
                                            </span>
                                            {branch.phone && (
                                                <span className="flex items-center gap-1 text-muted-foreground">
                                                    <Phone className="h-3 w-3" />
                                                    {branch.phone}
                                                </span>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {branch.is_warehouse ? (
                                            <Badge variant="outline">Bodega</Badge>
                                        ) : (
                                            <Badge variant="outline">Tienda</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {branch.is_active ? (
                                            <Badge className="bg-green-500">Activa</Badge>
                                        ) : (
                                            <Badge variant="destructive">Inactiva</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Link href={`/admin/inventory/branches/${branch.id}`}>
                                                <Button variant="ghost" size="icon">
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-destructive"
                                                onClick={() => handleDelete(branch.id)}
                                                disabled={branch.is_main} // Prevent deleting main branch easily
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {branches.length === 0 && !loading && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                        No hay sucursales registradas.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}

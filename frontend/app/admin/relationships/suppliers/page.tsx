"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Supplier } from "@/types/inventory"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Plus, Mail, Phone } from "lucide-react"
import CreateSupplierDialog from "@/components/inventory/CreateSupplierDialog"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"

export default function SuppliersPage() {
    const [data, setData] = useState<Supplier[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")
    const [openCreate, setOpenCreate] = useState(false)

    const fetchSuppliers = async () => {
        try {
            const response = await api.get('/inventory/suppliers/')
            setData(response.data)
        } catch (error) {
            console.error("Error fetching suppliers:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchSuppliers()
    }, [])

    const handleSupplierCreated = (newSupplier: Supplier) => {
        setData([...data, newSupplier])
        setOpenCreate(false)
    }

    const filteredData = data.filter(item =>
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.rut.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Proveedores</h2>
                    <p className="text-muted-foreground">Gestión de proveedores y acreedores.</p>
                </div>
                <Dialog open={openCreate} onOpenChange={setOpenCreate}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Nuevo Proveedor
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <CreateSupplierDialog onSuccess={handleSupplierCreated} />
                    </DialogContent>
                </Dialog>
            </div>

            <div className="flex items-center gap-2 max-w-sm">
                <Search className="h-4 w-4 text-gray-500" />
                <Input
                    placeholder="Buscar por nombre o RUT..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nombre / Razón Social</TableHead>
                            <TableHead>RUT</TableHead>
                            <TableHead>Contacto</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Teléfono</TableHead>
                            <TableHead>Crédito (Días)</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center">
                                    Cargando proveedores...
                                </TableCell>
                            </TableRow>
                        ) : filteredData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center">
                                    No se encontraron proveedores.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredData.map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell className="font-medium">{item.name}</TableCell>
                                    <TableCell>{item.rut}</TableCell>
                                    <TableCell>{item.contact_name}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Mail className="h-3 w-3 text-gray-400" />
                                            {item.email}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Phone className="h-3 w-3 text-gray-400" />
                                            {item.phone}
                                        </div>
                                    </TableCell>
                                    <TableCell>{item.payment_terms_days} días</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}

"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Stock } from "@/types/inventory"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

export default function StockPage() {
    const [data, setData] = useState<Stock[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")

    useEffect(() => {
        const fetchStock = async () => {
            try {
                const response = await api.get('/inventory/stock/')
                setData(response.data)
            } catch (error) {
                console.error("Error fetching stock:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchStock()
    }, [])

    const filteredData = data.filter(item =>
        item.product_name.toLowerCase().includes(search.toLowerCase()) ||
        item.product_sku.toLowerCase().includes(search.toLowerCase())
    )

    if (loading) {
        return <div className="p-8">Cargando inventario...</div>
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 max-w-sm">
                <Search className="h-4 w-4 text-gray-500" />
                <Input
                    placeholder="Buscar por nombre o SKU..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Producto</TableHead>
                            <TableHead>SKU</TableHead>
                            <TableHead>Sucursal</TableHead>
                            <TableHead className="text-right">Cantidad</TableHead>
                            <TableHead>Última Act.</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    No se encontraron productos en inventario.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredData.map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell className="font-medium">{item.product_name}</TableCell>
                                    <TableCell>{item.product_sku}</TableCell>
                                    <TableCell>{item.branch_name}</TableCell>
                                    <TableCell className="text-right font-bold">
                                        {item.quantity}
                                    </TableCell>
                                    <TableCell>
                                        {new Date(item.last_updated).toLocaleDateString()}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}

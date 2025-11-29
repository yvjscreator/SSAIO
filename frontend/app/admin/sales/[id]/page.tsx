"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import api from "@/lib/api"
import { Sale } from "@/types/sales"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"

export default function SaleDetailPage() {
    const params = useParams()
    const [sale, setSale] = useState<Sale | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchSale = async () => {
            try {
                const response = await api.get(`/sales/sales/${params.id}/`)
                setSale(response.data)
            } catch (error) {
                console.error("Error fetching sale details", error)
            } finally {
                setLoading(false)
            }
        }
        if (params.id) {
            fetchSale()
        }
    }, [params.id])

    if (loading) return <div className="p-8">Cargando detalle de venta...</div>
    if (!sale) return <div className="p-8">Venta no encontrada</div>

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Venta {sale.sale_number}</h2>
                    <p className="text-muted-foreground">
                        Realizada el {new Date(sale.date).toLocaleDateString()} a las {new Date(sale.date).toLocaleTimeString()}
                    </p>
                </div>
                <Badge className="text-lg px-4 py-1" variant={sale.status === 'COMPLETED' ? 'default' : sale.status === 'CANCELLED' ? 'destructive' : 'secondary'}>
                    {sale.status === 'COMPLETED' ? 'Completada' : sale.status === 'CANCELLED' ? 'Anulada' : 'Pendiente'}
                </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Información del Cliente</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex justify-between">
                            <span className="font-semibold">Nombre:</span>
                            <span>{sale.customer_name}</span>
                        </div>
                        {/* Add more customer details if available in serializer */}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Detalles de la Venta</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex justify-between">
                            <span className="font-semibold">Sucursal:</span>
                            <span>{sale.branch_name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="font-semibold">Método de Pago:</span>
                            <span>{sale.payment_method}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="font-semibold">Vendedor:</span>
                            <span>{sale.created_by_name}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Productos</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Producto</TableHead>
                                <TableHead className="text-right">Cantidad</TableHead>
                                <TableHead className="text-right">Precio Unit.</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sale.lines.map((line) => (
                                <TableRow key={line.id}>
                                    <TableCell>{line.product_name}</TableCell>
                                    <TableCell className="text-right">{line.quantity}</TableCell>
                                    <TableCell className="text-right">${line.unit_price.toLocaleString()}</TableCell>
                                    <TableCell className="text-right font-medium">${line.total.toLocaleString()}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <div className="w-full md:w-1/3 space-y-4 bg-gray-50 p-6 rounded-lg">
                    <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span>${sale.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Impuestos:</span>
                        <span>${sale.tax_amount.toLocaleString()}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-xl font-bold">
                        <span>Total:</span>
                        <span>${sale.total.toLocaleString()}</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Loader2, RefreshCw, Ban, ArrowUpCircle, ArrowDownCircle, ShoppingCart, Eye } from "lucide-react"
import api from "@/lib/api"
import { toast } from "sonner"
import { format } from "date-fns"

interface ShiftHistoryDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    shiftId: number | null
}

interface TimelineEvent {
    id: string
    type: 'SALE' | 'MOVEMENT_IN' | 'MOVEMENT_OUT' | 'OPENING'
    date: Date
    amount: number
    description: string
    balance: number
    data?: any // Original object
}

export default function ShiftHistoryDialog({ open, onOpenChange, shiftId }: ShiftHistoryDialogProps) {
    const [events, setEvents] = useState<TimelineEvent[]>([])
    const [loading, setLoading] = useState(false)
    const [voidingId, setVoidingId] = useState<number | null>(null)
    const [shiftData, setShiftData] = useState<any>(null)
    const [selectedSale, setSelectedSale] = useState<any>(null)

    useEffect(() => {
        if (open && shiftId) {
            fetchHistory()
        }
    }, [open, shiftId])

    const fetchHistory = async () => {
        if (!shiftId) return
        setLoading(true)
        try {
            // 1. Fetch Shift Details
            const shiftRes = await api.get(`/sales/shifts/${shiftId}/`)
            setShiftData(shiftRes.data)
            const openingCash = parseFloat(shiftRes.data.opening_cash)

            // 2. Fetch Sales
            const salesRes = await api.get(`/sales/sales/?pos_shift=${shiftId}&ordering=date`)
            const sales = salesRes.data.results || salesRes.data

            // 3. Fetch Movements
            const movementsRes = await api.get(`/sales/shifts/${shiftId}/movements/`)
            const movements = movementsRes.data

            // Build Timeline
            let runningBalance = openingCash
            const timeline: TimelineEvent[] = []

            // Add Opening
            timeline.push({
                id: 'opening',
                type: 'OPENING',
                date: new Date(shiftRes.data.opened_at),
                amount: openingCash,
                description: 'Apertura de Caja',
                balance: runningBalance
            })

            // Merge Sales and Movements
            const allEvents = [
                ...sales.map((s: any) => ({ ...s, _type: 'SALE', _date: new Date(s.date) })),
                ...movements.map((m: any) => ({ ...m, _type: m.type === 'IN' ? 'MOVEMENT_IN' : 'MOVEMENT_OUT', _date: new Date(m.created_at) }))
            ].sort((a, b) => a._date.getTime() - b._date.getTime())

            allEvents.forEach(e => {
                let amount = 0
                if (e._type === 'SALE') {
                    if (e.status === 'COMPLETED') {
                        amount = parseFloat(e.total)
                        runningBalance += amount
                    }
                } else if (e._type === 'MOVEMENT_IN') {
                    amount = parseFloat(e.amount)
                    runningBalance += amount
                } else if (e._type === 'MOVEMENT_OUT') {
                    amount = parseFloat(e.amount)
                    runningBalance -= amount
                }

                timeline.push({
                    id: `${e._type}-${e.id}`,
                    type: e._type,
                    date: e._date,
                    amount: amount,
                    description: e._type === 'SALE' ? `Venta #${e.sale_number}` : e.reason,
                    balance: runningBalance,
                    data: e
                })
            })

            setEvents(timeline.reverse()) // Show newest first

        } catch (error) {
            console.error(error)
            toast.error("Error al cargar historial")
        } finally {
            setLoading(false)
        }
    }

    const handleVoid = async (saleId: number) => {
        if (!confirm("¿Estás seguro de anular esta venta? El stock será restaurado.")) return

        setVoidingId(saleId)
        try {
            await api.post(`/sales/sales/${saleId}/void/`)
            toast.success("Venta anulada correctamente")
            fetchHistory() // Refresh list
        } catch (error) {
            console.error(error)
            toast.error("Error al anular venta")
        } finally {
            setVoidingId(null)
        }
    }

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex justify-between items-center">
                            <span>Historial del Turno Actual</span>
                            <Button variant="ghost" size="icon" onClick={fetchHistory}>
                                <RefreshCw className="h-4 w-4" />
                            </Button>
                        </DialogTitle>
                        <DialogDescription>
                            Movimientos de caja y ventas registradas en este turno.
                        </DialogDescription>
                    </DialogHeader>

                    {loading && events.length === 0 ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="h-8 w-8 animate-spin" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Hora</TableHead>
                                    <TableHead>Tipo</TableHead>
                                    <TableHead>Descripción</TableHead>
                                    <TableHead className="text-right">Monto</TableHead>
                                    <TableHead className="text-right">Saldo</TableHead>
                                    <TableHead>Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {events.map((event) => (
                                    <TableRow key={event.id} className={event.type === 'OPENING' ? 'bg-muted/50' : ''}>
                                        <TableCell className="font-mono text-xs">
                                            {format(event.date, "HH:mm")}
                                        </TableCell>
                                        <TableCell>
                                            {event.type === 'SALE' && <Badge variant="outline"><ShoppingCart className="w-3 h-3 mr-1" /> Venta</Badge>}
                                            {event.type === 'MOVEMENT_IN' && <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><ArrowUpCircle className="w-3 h-3 mr-1" /> Ingreso</Badge>}
                                            {event.type === 'MOVEMENT_OUT' && <Badge variant="destructive"><ArrowDownCircle className="w-3 h-3 mr-1" /> Egreso</Badge>}
                                            {event.type === 'OPENING' && <Badge variant="secondary">Apertura</Badge>}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span>{event.description}</span>
                                                {event.type === 'SALE' && event.data.status === 'CANCELLED' && (
                                                    <span className="text-xs text-red-500 font-bold">ANULADA</span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right font-medium">
                                            {event.type === 'MOVEMENT_OUT' ? '-' : '+'}${event.amount.toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-right font-bold text-slate-600">
                                            ${event.balance.toLocaleString()}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex gap-2">
                                                {event.type === 'SALE' && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 w-8 p-0"
                                                        onClick={() => setSelectedSale(event.data)}
                                                        title="Ver Detalle"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                )}
                                                {event.type === 'SALE' && event.data.status !== 'CANCELLED' && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-red-500 hover:text-red-700 h-8 w-8 p-0"
                                                        onClick={() => handleVoid(event.data.id)}
                                                        disabled={voidingId === event.data.id}
                                                        title="Anular Venta"
                                                    >
                                                        {voidingId === event.data.id ? (
                                                            <Loader2 className="h-4 w-4 animate-spin" />
                                                        ) : (
                                                            <Ban className="h-4 w-4" />
                                                        )}
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog open={!!selectedSale} onOpenChange={(open) => !open && setSelectedSale(null)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Detalle de Venta #{selectedSale?.sale_number}</DialogTitle>
                        <DialogDescription>
                            {selectedSale && format(new Date(selectedSale.date), "dd/MM/yyyy HH:mm")}
                        </DialogDescription>
                    </DialogHeader>
                    {selectedSale && (
                        <div className="grid gap-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="font-semibold">Cliente:</span> {selectedSale.customer_name}
                                </div>
                                <div>
                                    <span className="font-semibold">Vendedor:</span> {selectedSale.created_by_name}
                                </div>
                                <div>
                                    <span className="font-semibold">Método de Pago:</span> {selectedSale.payment_method}
                                </div>
                                <div>
                                    <span className="font-semibold">Estado:</span> {selectedSale.status}
                                </div>
                            </div>

                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Producto</TableHead>
                                        <TableHead className="text-right">Cant.</TableHead>
                                        <TableHead className="text-right">P. Unit</TableHead>
                                        <TableHead className="text-right">Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {selectedSale.lines.map((line: any) => (
                                        <TableRow key={line.id}>
                                            <TableCell>{line.product_name}</TableCell>
                                            <TableCell className="text-right">{line.quantity}</TableCell>
                                            <TableCell className="text-right">${parseFloat(line.unit_price).toLocaleString()}</TableCell>
                                            <TableCell className="text-right">${parseFloat(line.total).toLocaleString()}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            <div className="flex justify-end text-lg font-bold">
                                Total: ${parseFloat(selectedSale.total).toLocaleString()}
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    )
}

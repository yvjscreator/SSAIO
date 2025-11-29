import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Calculator, Wallet, CreditCard, ArrowUpCircle, ArrowDownCircle } from "lucide-react"
import api from "@/lib/api"
import { toast } from "sonner"
import { format } from "date-fns"

interface CloseShiftDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    shiftId: number
    onShiftClosed: () => void
}

export default function CloseShiftDialog({ open, onOpenChange, shiftId, onShiftClosed }: CloseShiftDialogProps) {
    const [closingCash, setClosingCash] = useState("")
    const [notes, setNotes] = useState("")
    const [loading, setLoading] = useState(false)
    const [data, setData] = useState<any>(null)
    const [fetching, setFetching] = useState(false)

    useEffect(() => {
        if (open && shiftId) {
            fetchTotals()
        }
    }, [open, shiftId])

    const fetchTotals = async () => {
        setFetching(true)
        try {
            const res = await api.get(`/sales/shifts/${shiftId}/totals/`)
            setData(res.data)
        } catch (error) {
            console.error(error)
            toast.error("Error al cargar totales")
        } finally {
            setFetching(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            await api.post(`/sales/shifts/${shiftId}/close/`, {
                closing_cash: parseFloat(closingCash),
                notes: notes
            })
            toast.success("Turno cerrado exitosamente")
            onShiftClosed()
            onOpenChange(false)
        } catch (error) {
            console.error(error)
            toast.error("Error al cerrar turno")
        } finally {
            setLoading(false)
        }
    }

    const getPaymentTotal = (method: string) => {
        if (!data?.sales_by_method) return 0
        const found = data.sales_by_method.find((s: any) => s.payment_method === method)
        return found ? found.total : 0
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Información del Turno</DialogTitle>
                    <DialogDescription>
                        Resumen de ventas y cierre de caja.
                    </DialogDescription>
                </DialogHeader>

                {fetching ? (
                    <div className="flex justify-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                ) : data && (
                    <div className="space-y-6">
                        {/* Info Header */}
                        <div className="grid grid-cols-3 gap-4 text-sm bg-muted p-4 rounded-lg">
                            <div>
                                <span className="font-semibold block text-muted-foreground">Cajero</span>
                                {data.cashier_name}
                            </div>
                            <div>
                                <span className="font-semibold block text-muted-foreground">Sucursal</span>
                                {data.branch_name}
                            </div>
                            <div>
                                <span className="font-semibold block text-muted-foreground">Apertura</span>
                                {format(new Date(data.opened_at), "dd/MM/yyyy HH:mm")}
                            </div>
                        </div>

                        {/* Totals Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="border rounded-lg p-3">
                                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                    <Wallet className="h-4 w-4" /> Efectivo
                                </div>
                                <div className="text-xl font-bold">
                                    ${getPaymentTotal('CASH').toLocaleString()}
                                </div>
                            </div>
                            <div className="border rounded-lg p-3">
                                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                    <CreditCard className="h-4 w-4" /> Tarjeta
                                </div>
                                <div className="text-xl font-bold">
                                    ${getPaymentTotal('CARD').toLocaleString()}
                                </div>
                            </div>
                            <div className="border rounded-lg p-3">
                                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                    <ArrowUpCircle className="h-4 w-4 text-green-500" /> Ingresos
                                </div>
                                <div className="text-xl font-bold text-green-600">
                                    ${data.movements_in.toLocaleString()}
                                </div>
                            </div>
                            <div className="border rounded-lg p-3">
                                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                    <ArrowDownCircle className="h-4 w-4 text-red-500" /> Egresos
                                </div>
                                <div className="text-xl font-bold text-red-600">
                                    ${data.movements_out.toLocaleString()}
                                </div>
                            </div>
                        </div>

                        <div className="bg-blue-50 p-4 rounded-lg flex justify-between items-center border border-blue-100">
                            <span className="font-semibold text-blue-800">Efectivo Esperado en Caja:</span>
                            <span className="text-2xl font-bold text-blue-900">
                                ${data.expected_cash.toLocaleString()}
                            </span>
                        </div>

                        <div className="border-t pt-4">
                            <h3 className="font-semibold mb-4">Cierre de Turno</h3>
                            <form onSubmit={handleSubmit}>
                                <div className="grid gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="closing_cash">Efectivo Real en Caja</Label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-2.5 text-muted-foreground">$</span>
                                            <Input
                                                id="closing_cash"
                                                type="number"
                                                className="pl-7 text-lg font-bold"
                                                placeholder="0"
                                                value={closingCash}
                                                onChange={(e) => setClosingCash(e.target.value)}
                                                required
                                                min="0"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="notes">Notas / Observaciones</Label>
                                        <Textarea
                                            id="notes"
                                            placeholder="Diferencias justificadas, etc."
                                            value={notes}
                                            onChange={(e) => setNotes(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <DialogFooter className="mt-6">
                                    <Button type="submit" disabled={loading} variant="destructive" className="w-full sm:w-auto">
                                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Confirmar Cierre de Turno
                                    </Button>
                                </DialogFooter>
                            </form>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}

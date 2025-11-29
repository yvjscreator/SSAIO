"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, ArrowUpCircle, ArrowDownCircle } from "lucide-react"
import api from "@/lib/api"
import { toast } from "sonner"

interface CashMovementDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    shiftId: number
    onMovementCreated: () => void
}

export default function CashMovementDialog({ open, onOpenChange, shiftId, onMovementCreated }: CashMovementDialogProps) {
    const [loading, setLoading] = useState(false)
    const [type, setType] = useState<'IN' | 'OUT'>('OUT')
    const [amount, setAmount] = useState("")
    const [reason, setReason] = useState("")

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!amount || !reason) return

        setLoading(true)
        try {
            await api.post(`/sales/shifts/${shiftId}/add_movement/`, {
                type,
                amount: parseFloat(amount),
                reason
            })
            toast.success("Movimiento registrado correctamente")
            onMovementCreated()
            onOpenChange(false)
            setAmount("")
            setReason("")
            setType('OUT')
        } catch (error) {
            console.error(error)
            toast.error("Error al registrar movimiento")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Registrar Movimiento de Caja</DialogTitle>
                    <DialogDescription>
                        Ingresa los detalles del ingreso o egreso de efectivo.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Tipo de Movimiento</Label>
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant={type === 'IN' ? 'default' : 'outline'}
                                className={`flex-1 ${type === 'IN' ? 'bg-green-600 hover:bg-green-700' : ''}`}
                                onClick={() => setType('IN')}
                            >
                                <ArrowUpCircle className="mr-2 h-4 w-4" />
                                Ingreso
                            </Button>
                            <Button
                                type="button"
                                variant={type === 'OUT' ? 'destructive' : 'outline'}
                                className="flex-1"
                                onClick={() => setType('OUT')}
                            >
                                <ArrowDownCircle className="mr-2 h-4 w-4" />
                                Egreso
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="amount">Monto</Label>
                        <Input
                            id="amount"
                            type="number"
                            placeholder="0"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                            min="1"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="reason">Motivo</Label>
                        <Input
                            id="reason"
                            placeholder="Ej: Pago de proveedores, Retiro de efectivo..."
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            required
                        />
                    </div>

                    <DialogFooter>
                        <Button type="submit" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Registrar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

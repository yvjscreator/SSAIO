import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import api from "@/lib/api"
import { toast } from "sonner"

interface OpenShiftDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onShiftOpened: (shift: any) => void
}

export default function OpenShiftDialog({ open, onOpenChange, onShiftOpened }: OpenShiftDialogProps) {
    const [openingCash, setOpeningCash] = useState("")
    const [branchId, setBranchId] = useState<string>("")
    const [branches, setBranches] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    const [showBranchSelector, setShowBranchSelector] = useState(true)

    useEffect(() => {
        if (open) {
            fetchData()
        }
    }, [open])

    const fetchData = async () => {
        try {
            // 1. Try to get assignments from /users/me/
            const meRes = await api.get('/users/me/')
            const assignments = meRes.data.branch_assignments || []

            if (assignments.length > 0) {
                const assignedBranches = assignments.map((a: any) => ({
                    id: a.branch,
                    name: a.branch_name,
                    is_default: a.is_default
                }))
                setBranches(assignedBranches)

                if (assignedBranches.length === 1) {
                    setBranchId(assignedBranches[0].id.toString())
                    setShowBranchSelector(false)
                } else {
                    setShowBranchSelector(true)
                    const def = assignedBranches.find((b: any) => b.is_default)
                    if (def) setBranchId(def.id.toString())
                    else setBranchId(assignedBranches[0].id.toString())
                }
            } else {
                // 2. Fallback: Fetch all branches (for admins or unassigned users)
                const res = await api.get('/inventory/branches/')
                const list = res.data.results || res.data
                setBranches(list)
                setShowBranchSelector(true)
                if (list.length > 0) {
                    setBranchId(list[0].id.toString())
                }
            }
        } catch (error) {
            console.error(error)
            // Fallback if /users/me/ fails (e.g. not implemented or permission)
            try {
                const res = await api.get('/inventory/branches/')
                const list = res.data.results || res.data
                setBranches(list)
                setShowBranchSelector(true)
                if (list.length > 0) {
                    setBranchId(list[0].id.toString())
                }
            } catch (e) {
                console.error(e)
            }
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            const res = await api.post('/sales/shifts/', {
                opening_cash: parseFloat(openingCash),
                branch_id: branchId,
                status: 'OPEN'
            })
            toast.success("Turno abierto exitosamente")
            onShiftOpened(res.data)
            onOpenChange(false)
        } catch (error) {
            console.error(error)
            toast.error("Error al abrir turno")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Abrir Turno de Caja</DialogTitle>
                    <DialogDescription>
                        Selecciona la sucursal e ingresa el monto inicial.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                        {showBranchSelector && (
                            <div className="grid gap-2">
                                <Label htmlFor="branch">Sucursal</Label>
                                <Select value={branchId} onValueChange={setBranchId}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Seleccionar sucursal" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {branches.map(branch => (
                                            <SelectItem key={branch.id} value={branch.id.toString()}>
                                                {branch.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                        <div className="grid gap-2">
                            <Label htmlFor="opening_cash">Monto Inicial</Label>
                            <Input
                                id="opening_cash"
                                type="number"
                                placeholder="0"
                                value={openingCash}
                                onChange={(e) => setOpeningCash(e.target.value)}
                                required
                                min="0"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Abrir Turno
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

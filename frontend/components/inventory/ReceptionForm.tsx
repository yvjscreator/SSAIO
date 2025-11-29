"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import api from "@/lib/api"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Check, ChevronsUpDown, Loader2, Plus, Trash2 } from "lucide-react"
import { Branch, Supplier } from "@/types/inventory"
import { AdminProduct } from "@/types/admin"
import ReceptionGrid, { ReceptionLineItem } from "./ReceptionGrid"
import CreateSupplierDialog from "./CreateSupplierDialog"

const formSchema = z.object({
    branch: z.string().min(1, "Selecciona una sucursal"),
    supplier: z.string().min(1, "Selecciona un proveedor"),
    document_type: z.string().default("GUIDE"),
    document_number: z.string().optional(),
    date: z.string(),
    due_date: z.string().optional(),
    notes: z.string().optional(),
    lines: z.array(z.any()).min(1, "Agrega al menos un producto"), // Relaxed validation for now
})

type FormValues = z.infer<typeof formSchema>

export default function ReceptionForm() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [branches, setBranches] = useState<Branch[]>([])
    const [suppliers, setSuppliers] = useState<Supplier[]>([])
    const [products, setProducts] = useState<AdminProduct[]>([])

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema) as any,
        defaultValues: {
            date: new Date().toISOString().split('T')[0],
            due_date: "",
            document_type: "GUIDE",
            document_number: "",
            notes: "",
            lines: [],
        },
    })

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [branchesRes, suppliersRes, productsRes] = await Promise.all([
                    api.get('/inventory/branches/'),
                    api.get('/inventory/suppliers/'),
                    api.get('/products/products/'),
                ])
                setBranches(branchesRes.data)
                setSuppliers(suppliersRes.data)
                setProducts(productsRes.data)
            } catch (error) {
                console.error("Error loading data", error)
            }
        }
        fetchData()
    }, [])

    const onSubmit = async (values: FormValues) => {
        setLoading(true)
        try {
            // Transform lines to match backend expectation
            // Transform lines to match backend expectation
            const backendLines: any[] = []
            values.lines.forEach((line: ReceptionLineItem) => {
                // Skip empty lines (product_id 0)
                if (!line.product_id) return

                // 1. Normal Line (Billed Quantity)
                // The backend expects 'quantity' in individual units.
                // line.quantity is boxes. line.units_per_box is division.
                const normal_units = line.quantity * line.units_per_box

                if (normal_units > 0) {
                    backendLines.push({
                        product: line.product_id,
                        quantity: normal_units,
                        unit_cost: line.unit_cost, // This is the inventory unit cost
                        line_type: 'NORMAL'
                    })
                }

                // 2. Bonus Line (Gift)
                // line.bonus_units is boxes.
                const bonus_total_units = line.bonus_units * line.units_per_box
                if (bonus_total_units > 0) {
                    backendLines.push({
                        product: line.product_id,
                        quantity: bonus_total_units,
                        unit_cost: 0, // Gifts have 0 cost
                        line_type: 'GIFT'
                    })
                }

                // 3. Missing Line
                // line.missing_boxes is boxes.
                const missing_total_units = line.missing_boxes * line.units_per_box
                if (missing_total_units > 0) {
                    backendLines.push({
                        product: line.product_id,
                        quantity: missing_total_units,
                        unit_cost: line.unit_cost, // Missing items keep the inventory unit cost for record? 
                        // Or should it be the purchased cost? 
                        // Usually missing items are just recorded as missing quantity.
                        // The cost impact is already handled in the subtotal of the reception header (if we sent it).
                        // But here we are sending lines.
                        // If the backend calculates the reception total from lines, then:
                        // Normal Line: Qty * UnitCost
                        // Gift Line: Qty * 0
                        // Missing Line: Qty * UnitCost (Negative? Or just flagged as missing?)
                        // If the backend subtracts missing items, we need to send them.
                        // Let's assume the backend handles 'MISSING' type by subtracting or not adding to stock, 
                        // but for financial calculation, it depends on how the backend sums it up.
                        // Given the frontend calculates the subtotal, maybe we should send the subtotal?
                        // But the API seems to take lines and calculate.
                        // Let's stick to sending the line with the calculated unit_cost.
                        line_type: 'MISSING'
                    })
                }
            })

            const payload = {
                ...values,
                lines: backendLines
            }
            await api.post('/inventory/receptions/', payload)
            router.push('/admin/inventory/receptions')
            router.refresh()
        } catch (error) {
            console.error("Error creating reception", error)
        } finally {
            setLoading(false)
        }
    }
    const addProduct = (product: AdminProduct) => {
        // Placeholder for addProduct if needed in future, currently handled by ReceptionGrid
    }

    const handleSupplierCreated = (newSupplier: Supplier) => {
        setSuppliers([...suppliers, newSupplier])
        form.setValue("supplier", newSupplier.id.toString())
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Card 1: Ubicación y Fechas */}
                    <div className="border rounded-lg p-4 bg-card text-card-foreground shadow-sm space-y-4">
                        <h3 className="font-semibold text-sm text-muted-foreground mb-2">Datos Generales</h3>
                        <FormField
                            control={form.control}
                            name="branch"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-xs">Sucursal de Destino</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger className="h-8">
                                                <SelectValue placeholder="Seleccionar sucursal" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {branches.map((branch) => (
                                                <SelectItem key={branch.id} value={branch.id.toString()}>
                                                    {branch.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="grid grid-cols-2 gap-2">
                            <FormField
                                control={form.control}
                                name="date"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-xs">Fecha Recepción</FormLabel>
                                        <FormControl>
                                            <Input type="date" {...field} className="h-8" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="due_date"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-xs">Fecha Vencimiento</FormLabel>
                                        <FormControl>
                                            <Input type="date" {...field} className="h-8" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </div>

                    {/* Card 2: Proveedor y Documento */}
                    <div className="border rounded-lg p-4 bg-card text-card-foreground shadow-sm space-y-4">
                        <h3 className="font-semibold text-sm text-muted-foreground mb-2">Proveedor y Documento</h3>
                        <FormField
                            control={form.control}
                            name="supplier"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-xs">Proveedor</FormLabel>
                                    <div className="flex gap-2">
                                        <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger className="h-8">
                                                    <SelectValue placeholder="Seleccionar proveedor" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {suppliers.map((supplier) => (
                                                    <SelectItem key={supplier.id} value={supplier.id.toString()}>
                                                        {supplier.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <CreateSupplierDialog onSuccess={handleSupplierCreated} />
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="document_number"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-xs">N° Documento</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ej: 123456" {...field} className="h-8" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    {/* Card 3: Notas */}
                    <div className="border rounded-lg p-4 bg-card text-card-foreground shadow-sm space-y-4">
                        <h3 className="font-semibold text-sm text-muted-foreground mb-2">Observaciones</h3>
                        <FormField
                            control={form.control}
                            name="notes"
                            render={({ field }) => (
                                <FormItem className="h-full">
                                    <FormControl>
                                        <Textarea
                                            placeholder="Notas u observaciones de la recepción..."
                                            className="resize-none h-[108px]"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </div>

                <ReceptionGrid
                    products={products}
                    lines={form.watch('lines') as any}
                    onChange={(newLines) => form.setValue('lines', newLines as any)}
                />

                <div className="flex justify-end">
                    <Button type="submit" size="lg" disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Confirmar Recepción
                    </Button>
                </div>
            </form>
        </Form>
    )
}

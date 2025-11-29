"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Check, Trash2, Plus, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { AdminProduct } from "@/types/admin"

export interface ReceptionLineItem {
    product_id: number
    product_name: string
    sku: string
    quantity: number // Boxes/Packages (Billed)
    units_per_box: number // Division
    cost_input: number // The value entered by user
    is_unit_cost: boolean // Checkbox state: false = Total, true = Unit
    discount1: number // %
    discount2: number // %
    bonus_units: number // Bonus Boxes
    missing_boxes: number // Missing Boxes (Renamed from missing_units for clarity)
    // Calculated fields
    total_units: number // (quantity + bonus - missing) * units_per_box (Stock Qty)
    unit_cost: number // Calculated final unit cost (Inventory Value)
    subtotal: number // Final line total (Payable)
    line_type: 'NORMAL'
}

interface ReceptionGridProps {
    products: AdminProduct[]
    lines: ReceptionLineItem[]
    onChange: (lines: ReceptionLineItem[]) => void
}

export default function ReceptionGrid({ products, lines, onChange }: ReceptionGridProps) {
    const gridRef = useRef<HTMLDivElement>(null)

    const addEmptyLine = () => {
        const newLine: ReceptionLineItem = {
            product_id: 0, // 0 indicates empty/new line
            product_name: "",
            sku: "",
            quantity: 1,
            units_per_box: 1,
            cost_input: 0,
            is_unit_cost: false,
            discount1: 0,
            discount2: 0,
            bonus_units: 0,
            missing_boxes: 0,
            total_units: 0,
            unit_cost: 0,
            subtotal: 0,
            line_type: 'NORMAL'
        }
        onChange([...lines, newLine])
    }

    const handleProductSelect = (index: number, product: AdminProduct) => {
        const newLines = [...lines]
        const cost = Number(product.cost_last_purchase) || 0

        // Initialize line with product data
        newLines[index] = {
            ...newLines[index],
            product_id: product.id,
            product_name: product.name,
            sku: product.sku,
            units_per_box: product.units_per_box || 1,
            cost_input: cost, // Default to total cost = unit cost * 1
            quantity: 1,
            total_units: product.units_per_box || 1,
            unit_cost: cost,
            subtotal: cost
        }

        // Recalculate immediately
        recalculateLine(newLines[index])
        onChange(newLines)

        // Focus next cell (Quantity)
        setTimeout(() => {
            const nextInput = document.getElementById(`cell-${index}-1`)
            if (nextInput) (nextInput as HTMLInputElement).focus()
        }, 50)
    }

    const recalculateLine = (line: ReceptionLineItem) => {
        // 1. Calculate Gross Total (Base Cost of PURCHASED quantity)
        let gross_total = 0
        if (line.is_unit_cost) {
            gross_total = line.cost_input * line.quantity
        } else {
            gross_total = line.cost_input
        }

        // 2. Apply Discounts
        const d1 = line.discount1 || 0
        const d2 = line.discount2 || 0
        const after_d1 = gross_total * (1 - d1 / 100)
        const net_total = after_d1 * (1 - d2 / 100)

        // 3. Calculate Stock Quantity (Total Units entering inventory)
        // (Quantity + Bonus - Missing Boxes) * Division
        // Note: Missing boxes are deducted from physical stock
        const physical_boxes = Math.max(0, line.quantity + line.bonus_units - line.missing_boxes)
        line.total_units = physical_boxes * line.units_per_box

        // 4. Calculate Final Unit Cost (Inventory Value)
        // Net Total / Total Units (if we have units)
        // If missing boxes are deducted from payment, they shouldn't be part of cost dilution?
        // User said: "si falta 1 caja... se descuenta... a pagar".
        // The cost of the remaining items is the (Net Total - Deduction) / Remaining Units.

        // Let's calculate Payable Subtotal first
        // Purchased Box Cost (Undiluted) = Net Total / Quantity
        const purchased_box_cost = line.quantity > 0 ? net_total / line.quantity : 0
        const missing_deduction = line.missing_boxes * purchased_box_cost

        line.subtotal = Math.max(0, net_total - missing_deduction)

        // Now Unit Cost for Inventory
        // It should be Subtotal (Paid Amount) / Total Units (Received Amount)
        line.unit_cost = line.total_units > 0 ? line.subtotal / line.total_units : 0
    }

    const updateLine = (index: number, field: keyof ReceptionLineItem, value: any) => {
        const newLines = [...lines]
        const line = { ...newLines[index] }

        if (field === 'quantity') line.quantity = Number(value)
        else if (field === 'units_per_box') line.units_per_box = Number(value)
        else if (field === 'cost_input') line.cost_input = Number(value)
        else if (field === 'is_unit_cost') line.is_unit_cost = Boolean(value)
        else if (field === 'discount1') line.discount1 = Number(value)
        else if (field === 'discount2') line.discount2 = Number(value)
        else if (field === 'bonus_units') line.bonus_units = Number(value)
        else if (field === 'missing_boxes') line.missing_boxes = Number(value)

        recalculateLine(line)
        newLines[index] = line
        onChange(newLines)
    }

    const removeLine = (index: number) => {
        const newLines = [...lines]
        newLines.splice(index, 1)
        onChange(newLines)
    }

    // Navigation Logic
    const handleKeyDown = (e: React.KeyboardEvent, rowIndex: number, colIndex: number) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault()

            let nextRow = rowIndex
            let nextCol = colIndex

            if (e.key === 'ArrowUp') nextRow--
            if (e.key === 'ArrowDown') nextRow++
            if (e.key === 'ArrowLeft') nextCol--
            if (e.key === 'ArrowRight') nextCol++

            const nextInput = document.getElementById(`cell-${nextRow}-${nextCol}`)
            if (nextInput) {
                (nextInput as HTMLInputElement).focus()
            }
        }
    }

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
        e.target.select()
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Detalle de Recepción</h3>
                <Button onClick={addEmptyLine} variant="outline">
                    <Plus className="mr-2 h-4 w-4" /> Agregar Producto
                </Button>
            </div>

            <div className="border rounded-md" ref={gridRef}>
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50">
                            <TableHead className="w-[250px]">Producto</TableHead>
                            <TableHead className="w-[70px] text-center">Cant.</TableHead>
                            <TableHead className="w-[100px] text-right">Costo</TableHead>
                            <TableHead className="w-[50px] text-center">¿Unit?</TableHead>
                            <TableHead className="w-[60px] text-center">Desc 1</TableHead>
                            <TableHead className="w-[60px] text-center">Desc 2</TableHead>
                            <TableHead className="w-[60px] text-center">Div.</TableHead>
                            <TableHead className="w-[60px] text-center">Bonif.</TableHead>
                            <TableHead className="w-[60px] text-center">Falt.</TableHead>
                            <TableHead className="w-[120px] text-right">Costo Unit. (Stock)</TableHead>
                            <TableHead className="w-[110px] text-right">Subtotal</TableHead>
                            <TableHead className="w-[40px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {lines.map((line, index) => (
                            <TableRow key={index} className="hover:bg-muted/50">
                                <TableCell className="py-1 p-1">
                                    {line.product_id === 0 ? (
                                        <ProductCombobox
                                            products={products}
                                            onSelect={(p) => handleProductSelect(index, p)}
                                            id={`cell-${index}-0`}
                                        />
                                    ) : (
                                        <div className="flex flex-col px-2">
                                            <span className="font-medium text-sm truncate max-w-[230px]" title={line.product_name}>{line.product_name}</span>
                                            <span className="text-xs text-muted-foreground">{line.sku}</span>
                                        </div>
                                    )}
                                </TableCell>
                                <TableCell className="py-1 p-1">
                                    <Input
                                        id={`cell-${index}-1`}
                                        type="number"
                                        min="0"
                                        className="h-8 text-center px-1"
                                        value={line.quantity}
                                        onChange={(e) => updateLine(index, 'quantity', e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(e, index, 1)}
                                        onFocus={handleFocus}
                                    />
                                </TableCell>
                                <TableCell className="py-1 p-1">
                                    <Input
                                        id={`cell-${index}-2`}
                                        type="number"
                                        min="0"
                                        className="h-8 text-right px-1"
                                        value={line.cost_input}
                                        onChange={(e) => updateLine(index, 'cost_input', e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(e, index, 2)}
                                        onFocus={handleFocus}
                                    />
                                </TableCell>
                                <TableCell className="py-1 p-1 text-center">
                                    <div className="flex justify-center">
                                        <Checkbox
                                            id={`cell-${index}-3`}
                                            checked={line.is_unit_cost}
                                            onCheckedChange={(checked) => updateLine(index, 'is_unit_cost', checked)}
                                            onKeyDown={(e) => handleKeyDown(e, index, 3)}
                                        />
                                    </div>
                                </TableCell>
                                <TableCell className="py-1 p-1">
                                    <Input
                                        id={`cell-${index}-4`}
                                        type="number"
                                        min="0"
                                        max="100"
                                        className="h-8 text-center px-1"
                                        value={line.discount1}
                                        onChange={(e) => updateLine(index, 'discount1', e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(e, index, 4)}
                                        onFocus={handleFocus}
                                    />
                                </TableCell>
                                <TableCell className="py-1 p-1">
                                    <Input
                                        id={`cell-${index}-5`}
                                        type="number"
                                        min="0"
                                        max="100"
                                        className="h-8 text-center px-1"
                                        value={line.discount2}
                                        onChange={(e) => updateLine(index, 'discount2', e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(e, index, 5)}
                                        onFocus={handleFocus}
                                    />
                                </TableCell>
                                <TableCell className="py-1 p-1">
                                    <Input
                                        id={`cell-${index}-6`}
                                        type="number"
                                        min="1"
                                        className="h-8 text-center px-1"
                                        value={line.units_per_box}
                                        onChange={(e) => updateLine(index, 'units_per_box', e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(e, index, 6)}
                                        onFocus={handleFocus}
                                    />
                                </TableCell>
                                <TableCell className="py-1 p-1">
                                    <Input
                                        id={`cell-${index}-7`}
                                        type="number"
                                        min="0"
                                        className="h-8 text-center px-1"
                                        value={line.bonus_units}
                                        onChange={(e) => updateLine(index, 'bonus_units', e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(e, index, 7)}
                                        onFocus={handleFocus}
                                    />
                                </TableCell>
                                <TableCell className="py-1 p-1">
                                    <Input
                                        id={`cell-${index}-8`}
                                        type="number"
                                        min="0"
                                        className="h-8 text-center px-1"
                                        value={line.missing_boxes}
                                        onChange={(e) => updateLine(index, 'missing_boxes', e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(e, index, 8)}
                                        onFocus={handleFocus}
                                    />
                                </TableCell>
                                <TableCell className="py-1 p-1 text-right text-xs text-muted-foreground">
                                    <div className="flex flex-col items-end">
                                        <span>${line.unit_cost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                                        <span className="text-[10px]">({line.total_units} un.)</span>
                                    </div>
                                </TableCell>
                                <TableCell className="py-1 p-1 text-right font-medium text-sm">
                                    ${line.subtotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                </TableCell>
                                <TableCell className="py-1 p-1">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-destructive hover:text-destructive"
                                        onClick={() => removeLine(index)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {lines.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={12} className="text-center py-8 text-muted-foreground">
                                    Agrega un producto para comenzar.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="flex justify-end gap-8 text-lg font-bold border-t pt-4">
                <div>Total Neto:</div>
                <div>
                    {new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(
                        lines.reduce((acc, line) => acc + (Number(line.subtotal) || 0), 0)
                    )}
                </div>
            </div>
        </div>
    )
}

function ProductCombobox({ products, onSelect, id }: { products: AdminProduct[], onSelect: (p: AdminProduct) => void, id: string }) {
    const [open, setOpen] = useState(false)
    const [value, setValue] = useState("")

    // Filter locally for speed
    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(value.toLowerCase()) ||
        p.sku.toLowerCase().includes(value.toLowerCase())
    ).slice(0, 20) // Limit results

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    id={id}
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between h-8 text-xs px-2"
                >
                    {value ? value : "Buscar producto..."}
                    <Search className="ml-2 h-3 w-3 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[300px] p-0" align="start">
                <Command shouldFilter={false}>
                    <CommandInput
                        placeholder="Nombre o SKU..."
                        value={value}
                        onValueChange={setValue}
                    />
                    <CommandList>
                        <CommandEmpty>No encontrado.</CommandEmpty>
                        <CommandGroup>
                            {filtered.map((product) => (
                                <CommandItem
                                    key={product.id}
                                    value={`${product.name} ${product.sku}`}
                                    onSelect={() => {
                                        onSelect(product)
                                        setOpen(false)
                                    }}
                                    className="cursor-pointer data-[disabled]:pointer-events-auto data-[disabled]:opacity-100"
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            "opacity-0"
                                        )}
                                    />
                                    <div className="flex flex-col">
                                        <span>{product.name}</span>
                                        <span className="text-xs text-muted-foreground">{product.sku}</span>
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    )
}

"use client"

import { ColumnDef } from "@tanstack/react-table"
import { StockMovement } from "@/types/inventory"
import { Badge } from "@/components/ui/badge"

export const columns: ColumnDef<StockMovement>[] = [
    {
        accessorKey: "created_at",
        header: "Fecha",
        cell: ({ row }) => {
            return new Date(row.getValue("created_at")).toLocaleString()
        }
    },
    {
        accessorKey: "product_name",
        header: "Producto",
    },
    {
        accessorKey: "branch_name",
        header: "Sucursal",
    },
    {
        accessorKey: "movement_type",
        header: "Tipo",
        cell: ({ row }) => {
            const type = row.getValue("movement_type") as string
            let label = type
            let variant: "default" | "secondary" | "destructive" | "outline" = "outline"

            switch (type) {
                case 'IN_RECEPTION':
                    label = 'Recepción'
                    variant = 'default'
                    break
                case 'OUT_SALE':
                    label = 'Venta'
                    variant = 'secondary'
                    break
                case 'IN_TRANSFER':
                    label = 'Entrada Traslado'
                    break
                case 'OUT_TRANSFER':
                    label = 'Salida Traslado'
                    break
                case 'OUT_LOSS':
                    label = 'Merma'
                    variant = 'destructive'
                    break
                case 'ADJUSTMENT':
                    label = 'Ajuste'
                    break
            }

            return <Badge variant={variant}>{label}</Badge>
        }
    },
    {
        accessorKey: "quantity",
        header: ({ column }) => <div className="text-right">Cantidad</div>,
        cell: ({ row }) => {
            const qty = row.getValue("quantity") as number
            return (
                <div className={`text-right font-bold ${qty > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {qty > 0 ? '+' : ''}{qty}
                </div>
            )
        }
    },
    {
        accessorKey: "new_stock",
        header: ({ column }) => <div className="text-right">Stock Final</div>,
        cell: ({ row }) => <div className="text-right">{row.getValue("new_stock")}</div>
    },
    {
        accessorKey: "created_by_email",
        header: "Usuario",
    },
]

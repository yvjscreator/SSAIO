"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"

export type LowStockProduct = {
    id: number
    name: string
    sku: string
    current_stock: number
    low_stock_threshold: number
}

export const columns: ColumnDef<LowStockProduct>[] = [
    {
        accessorKey: "sku",
        header: "SKU",
    },
    {
        accessorKey: "name",
        header: "Producto",
    },
    {
        accessorKey: "current_stock",
        header: ({ column }) => <div className="text-right">Stock Actual</div>,
        cell: ({ row }) => {
            const stock = row.getValue("current_stock") as number
            return <div className="text-right font-bold text-red-600">{stock}</div>
        }
    },
    {
        accessorKey: "low_stock_threshold",
        header: ({ column }) => <div className="text-right">Mínimo</div>,
        cell: ({ row }) => <div className="text-right">{row.getValue("low_stock_threshold")}</div>
    },
    {
        id: "status",
        header: "Estado",
        cell: ({ row }) => {
            const stock = row.original.current_stock
            const threshold = row.original.low_stock_threshold

            if (stock === 0) {
                return <Badge variant="destructive">Sin Stock</Badge>
            }
            return <Badge variant="secondary">Bajo Stock</Badge>
        }
    }
]

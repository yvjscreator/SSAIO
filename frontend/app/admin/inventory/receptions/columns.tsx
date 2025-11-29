"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Reception } from "@/types/inventory"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, Eye } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"

export const columns: ColumnDef<Reception>[] = [
    {
        accessorKey: "reception_number",
        header: "N° Recepción",
    },
    {
        accessorKey: "date",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Fecha
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            )
        },
        cell: ({ row }) => {
            return new Date(row.getValue("date")).toLocaleDateString()
        }
    },
    {
        accessorKey: "supplier_name",
        header: "Proveedor",
    },
    {
        accessorKey: "branch_name",
        header: "Sucursal",
    },
    {
        accessorKey: "total_cost",
        header: "Total Neto",
        cell: ({ row }) => {
            const amount = parseFloat(row.getValue("total_cost"))
            const formatted = new Intl.NumberFormat("es-CL", {
                style: "currency",
                currency: "CLP",
            }).format(amount)
            return <div className="font-medium">{formatted}</div>
        }
    },
    {
        accessorKey: "status",
        header: "Estado",
        cell: ({ row }) => {
            const status = row.getValue("status") as string
            return (
                <Badge variant={status === 'CONFIRMED' ? 'default' : status === 'CANCELLED' ? 'destructive' : 'secondary'}>
                    {status === 'CONFIRMED' ? 'Confirmada' : status === 'CANCELLED' ? 'Anulada' : 'Borrador'}
                </Badge>
            )
        }
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const reception = row.original

            return (
                <Button variant="ghost" size="sm" asChild>
                    <Link href={`/admin/inventory/receptions/${reception.id}`}>
                        <Eye className="mr-2 h-4 w-4" /> Ver
                    </Link>
                </Button>
            )
        },
    },
]

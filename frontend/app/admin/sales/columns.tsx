"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Sale } from "@/types/sales"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, Eye } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"

export const columns: ColumnDef<Sale>[] = [
    {
        accessorKey: "sale_number",
        header: "N° Venta",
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
        accessorKey: "customer_name",
        header: "Cliente",
    },
    {
        accessorKey: "branch_name",
        header: "Sucursal",
    },
    {
        accessorKey: "total",
        header: "Total",
        cell: ({ row }) => {
            const amount = parseFloat(row.getValue("total"))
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
            let variant: "default" | "secondary" | "destructive" | "outline" = "outline"

            switch (status) {
                case 'COMPLETED': variant = 'default'; break;
                case 'PENDING': variant = 'secondary'; break;
                case 'CANCELLED': variant = 'destructive'; break;
            }

            return (
                <Badge variant={variant}>
                    {status === 'COMPLETED' ? 'Completada' : status === 'CANCELLED' ? 'Anulada' : 'Pendiente'}
                </Badge>
            )
        }
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const sale = row.original

            return (
                <Button variant="ghost" size="sm" asChild>
                    <Link href={`/admin/sales/${sale.id}`}>
                        <Eye className="mr-2 h-4 w-4" /> Ver Detalle
                    </Link>
                </Button>
            )
        },
    },
]

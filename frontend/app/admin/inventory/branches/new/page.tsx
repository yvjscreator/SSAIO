"use client"

import BranchForm from "@/components/inventory/BranchForm"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function NewBranchPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Nueva Sucursal</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Detalles de la Sucursal</CardTitle>
                </CardHeader>
                <CardContent>
                    <BranchForm />
                </CardContent>
            </Card>
        </div>
    )
}

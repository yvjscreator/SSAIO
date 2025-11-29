"use client"

import ReceptionForm from "@/components/inventory/ReceptionForm"

export default function NewReceptionPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight">Nueva Recepción de Mercadería</h2>
            </div>

            <ReceptionForm />
        </div>
    )
}

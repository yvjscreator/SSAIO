"use client"

import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { CheckCircle2 } from "lucide-react"
import { Suspense } from "react"

function SuccessContent() {
    const searchParams = useSearchParams()
    const orderNumber = searchParams.get("order_number")
    const total = searchParams.get("total")
    const whatsappLink = searchParams.get("whatsapp_link")

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center space-y-6">
                <div className="flex justify-center">
                    <CheckCircle2 className="h-16 w-16 text-green-500" />
                </div>

                <h1 className="text-2xl font-bold text-gray-900">¡Pedido Recibido!</h1>

                <p className="text-gray-600">
                    Gracias por tu compra. Tu pedido ha sido registrado exitosamente.
                </p>

                <div className="bg-gray-50 p-4 rounded-md space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-500">N° Pedido:</span>
                        <span className="font-medium">{orderNumber}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Total a Pagar:</span>
                        <span className="font-medium font-bold text-lg">${parseInt(total || "0").toLocaleString()}</span>
                    </div>
                </div>

                <div className="space-y-4">
                    <p className="text-sm text-gray-500">
                        Para completar tu compra, por favor envía el detalle de tu pedido por WhatsApp:
                    </p>

                    {whatsappLink && (
                        <Button className="w-full bg-green-600 hover:bg-green-700" asChild>
                            <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                                Confirmar por WhatsApp
                            </a>
                        </Button>
                    )}

                    <Button variant="outline" className="w-full" asChild>
                        <Link href="/">
                            Volver a la Tienda
                        </Link>
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default function OrderSuccessPage() {
    return (
        <Suspense fallback={<div>Cargando...</div>}>
            <SuccessContent />
        </Suspense>
    )
}

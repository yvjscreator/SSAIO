"use client"

import StoreConfigForm from "@/components/store/StoreConfigForm"
import { Button } from "@/components/ui/button"
import { Store } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

export default function StoreConfigPage() {
    const [subdomain, setSubdomain] = useState<string | null>(null)

    useEffect(() => {
        const fetchTenant = async () => {
            try {
                const res = await api.get('/users/tenant/')
                if (res.data.subdomain) {
                    setSubdomain(res.data.subdomain)
                } else if (res.data.schema_name) {
                    setSubdomain(res.data.schema_name)
                }
            } catch (error) {
                console.error("Failed to fetch tenant info", error)
            }
        }
        fetchTenant()
    }, [])

    const storeUrl = subdomain ? `http://${subdomain}.localhost:3000` : '/'

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Configuración de la Tienda</h2>
                    <p className="text-muted-foreground">Información general, logo, colores y contacto.</p>
                </div>
                {subdomain && (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button asChild variant="outline" size="icon">
                                    <Link href={storeUrl} target="_blank">
                                        <Store className="h-5 w-5" />
                                    </Link>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Visitar Tienda</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )}
            </div>
            <StoreConfigForm />
        </div>
    )
}

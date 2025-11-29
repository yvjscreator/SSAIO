"use client"

import { Button } from "@/components/ui/button"
import { ExternalLink, Store } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import api from "@/lib/api"

export default function StoreAdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const [subdomain, setSubdomain] = useState<string | null>(null)

    useEffect(() => {
        const fetchTenant = async () => {
            try {
                const res = await api.get('/users/tenant/')
                // Assuming the API returns { domain: "demo", ... } or similar
                // Adjust based on actual API response structure
                if (res.data.domain) {
                    setSubdomain(res.data.domain)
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
            {children}
        </div>
    )
}

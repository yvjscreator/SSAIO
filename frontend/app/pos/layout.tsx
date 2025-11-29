import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"
import Link from "next/link"

export default function POSLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen bg-background font-sans antialiased flex flex-col">

            <main className="flex-1 p-4 overflow-hidden">
                {children}
            </main>
        </div>
    )
}

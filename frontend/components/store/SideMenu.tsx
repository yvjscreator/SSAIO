"use client"

import Link from "next/link"
import { useStoreTheme } from "./StoreThemeProvider"
import { ShoppingCart, User, Search, Home, Package, Layers, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"

export default function SideMenu() {
    const { config } = useStoreTheme()

    if (!config) return null

    return (
        <div className="hidden border-r bg-muted/40 md:block w-[280px] h-screen sticky top-0">
            <div className="flex h-full max-h-screen flex-col gap-2">
                <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
                    <Link href="/" className="flex items-center gap-2 font-semibold">
                        {config.logo ? (
                            <img src={config.logo} alt={config.name} className="h-8 w-auto" />
                        ) : (
                            <span className="">{config.name}</span>
                        )}
                    </Link>
                </div>
                <div className="flex-1">
                    <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
                        <Link
                            href="/"
                            className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                        >
                            <Home className="h-4 w-4" />
                            Inicio
                        </Link>
                        {config.menu && config.menu.length > 0 ? (
                            config.menu.map((item, index) => (
                                <Link
                                    key={index}
                                    href={item.url}
                                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                                >
                                    <Package className="h-4 w-4" />
                                    {item.label}
                                </Link>
                            ))
                        ) : (
                            <>
                                <Link
                                    href="/products"
                                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                                >
                                    <Package className="h-4 w-4" />
                                    Productos
                                </Link>
                                <Link
                                    href="/categories"
                                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                                >
                                    <Layers className="h-4 w-4" />
                                    Categorías
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
                <div className="mt-auto p-4">
                    <div className="relative mb-4">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Buscar..." className="pl-8" />
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" className="w-full justify-start">
                            <ShoppingCart className="mr-2 h-4 w-4" />
                            Carrito
                        </Button>
                        <Button variant="outline" className="w-full justify-start">
                            <User className="mr-2 h-4 w-4" />
                            Cuenta
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}

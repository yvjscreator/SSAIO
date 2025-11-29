"use client"

import Link from "next/link"
import { useStoreTheme } from "./StoreThemeProvider"
import { ShoppingCart, User, Search, Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"

export default function TopMenu() {
    const { config } = useStoreTheme()

    if (!config) return null

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 items-center">
                <div className="mr-4 hidden md:flex">
                    <Link href="/" className="mr-6 flex items-center space-x-2">
                        {config.logo ? (
                            <img src={config.logo} alt={config.name} className="h-8 w-auto" />
                        ) : (
                            <span className="hidden font-bold sm:inline-block text-xl">
                                {config.name}
                            </span>
                        )}
                    </Link>
                    <nav className="flex items-center space-x-6 text-sm font-medium">
                        {config.menu && config.menu.length > 0 ? (
                            config.menu.map((item, index) => (
                                <Link
                                    key={index}
                                    href={item.url}
                                    className="transition-colors hover:text-foreground/80 text-foreground/60"
                                >
                                    {item.label}
                                </Link>
                            ))
                        ) : (
                            // Fallback if no menu configured
                            <>
                                <Link href="/products" className="transition-colors hover:text-foreground/80 text-foreground/60">
                                    Productos
                                </Link>
                                <Link href="/categories" className="transition-colors hover:text-foreground/80 text-foreground/60">
                                    Categorías
                                </Link>
                            </>
                        )}
                    </nav>
                </div>

                {/* Mobile Menu */}
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="ghost" className="mr-2 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden">
                            <Menu className="h-6 w-6" />
                            <span className="sr-only">Toggle Menu</span>
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="pr-0">
                        <Link href="/" className="flex items-center">
                            <span className="font-bold">{config.name}</span>
                        </Link>
                        <div className="my-4 pb-10 pl-6">
                            <div className="flex flex-col space-y-3">
                                {config.menu && config.menu.length > 0 ? (
                                    config.menu.map((item, index) => (
                                        <Link key={index} href={item.url}>
                                            {item.label}
                                        </Link>
                                    ))
                                ) : (
                                    <>
                                        <Link href="/products">Productos</Link>
                                        <Link href="/categories">Categorías</Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </SheetContent>
                </Sheet>

                <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
                    <div className="w-full flex-1 md:w-auto md:flex-none">
                        <div className="relative">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Buscar..." className="pl-8 w-full md:w-[300px]" />
                        </div>
                    </div>
                    <nav className="flex items-center">
                        <Button variant="ghost" size="icon">
                            <ShoppingCart className="h-5 w-5" />
                            <span className="sr-only">Carrito</span>
                        </Button>
                        <Button variant="ghost" size="icon">
                            <User className="h-5 w-5" />
                            <span className="sr-only">Cuenta</span>
                        </Button>
                    </nav>
                </div>
            </div>
        </header>
    )
}

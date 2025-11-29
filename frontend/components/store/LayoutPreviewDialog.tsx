"use client"

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ShoppingBag, Menu, LayoutDashboard, Search, ShoppingCart, User } from "lucide-react"

interface LayoutPreviewDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    layoutType: "MENU" | "HOME" | "PRODUCT"
    layoutValue: string
}

export default function LayoutPreviewDialog({
    open,
    onOpenChange,
    layoutType,
    layoutValue,
}: LayoutPreviewDialogProps) {

    const currency = { symbol: "$", code: "USD", format: (n: number) => `$ ${n.toLocaleString()}` }

    const renderMenuPreview = () => {
        if (layoutValue === "SIDE") {
            return (
                <div className="flex h-[400px] border rounded-md overflow-hidden">
                    <div className="w-1/4 bg-slate-900 text-white p-4 flex flex-col gap-4">
                        <div className="font-bold text-xl">LOGO</div>
                        <div className="space-y-2 text-sm opacity-80">
                            <div>Inicio</div>
                            <div>Hombres</div>
                            <div>Mujeres</div>
                            <div>Niños</div>
                        </div>
                    </div>
                    <div className="flex-1 bg-gray-50 p-4">
                        <div className="h-full border-2 border-dashed border-gray-200 rounded flex items-center justify-center text-gray-400">
                            Contenido Principal
                        </div>
                    </div>
                </div>
            )
        }
        // TOP (Default)
        return (
            <div className="h-[400px] border rounded-md overflow-hidden flex flex-col">
                <div className="bg-white border-b p-4 flex justify-between items-center">
                    <div className="font-bold text-xl">LOGO</div>
                    <div className="flex gap-6 text-sm font-medium">
                        <div>Inicio</div>
                        <div>Hombres</div>
                        <div>Mujeres</div>
                        <div>Niños</div>
                    </div>
                    <div className="flex gap-4">
                        <Search className="w-5 h-5" />
                        <User className="w-5 h-5" />
                        <ShoppingCart className="w-5 h-5" />
                    </div>
                </div>
                <div className="flex-1 bg-gray-50 p-4">
                    <div className="h-full border-2 border-dashed border-gray-200 rounded flex items-center justify-center text-gray-400">
                        Contenido Principal
                    </div>
                </div>
            </div>
        )
    }

    const renderHomePreview = () => {
        if (layoutValue === "SLIDER_HERO") {
            return (
                <div className="h-[400px] border rounded-md overflow-hidden flex flex-col bg-white">
                    <div className="h-48 bg-slate-800 text-white flex items-center justify-center flex-col gap-2">
                        <h2 className="text-3xl font-bold">Nueva Colección</h2>
                        <Button variant="secondary" size="sm">Ver Ahora</Button>
                    </div>
                    <div className="p-4 grid grid-cols-3 gap-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="space-y-2">
                                <div className="aspect-square bg-gray-100 rounded"></div>
                                <div className="text-xs font-medium">Producto {i}</div>
                                <div className="text-xs font-bold">{currency.format(15000 * i)}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )
        }
        if (layoutValue === "MINIMAL") {
            return (
                <div className="h-[400px] border rounded-md overflow-hidden flex flex-col bg-white p-8">
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-light tracking-widest uppercase">Esenciales</h2>
                    </div>
                    <div className="grid grid-cols-2 gap-8">
                        {[1, 2].map(i => (
                            <div key={i} className="space-y-2 text-center">
                                <div className="aspect-[3/4] bg-gray-100 rounded-none"></div>
                                <div className="text-sm">Camiseta Básica {i}</div>
                                <div className="text-sm text-gray-500">{currency.format(9990)}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )
        }
        // GRID (Default)
        return (
            <div className="h-[400px] border rounded-md overflow-hidden flex flex-col bg-white p-4">
                <h3 className="font-bold mb-4">Destacados</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="space-y-2 border p-2 rounded">
                            <div className="aspect-square bg-gray-100 rounded"></div>
                            <div className="text-xs font-medium">Producto {i}</div>
                            <div className="text-xs font-bold text-primary">{currency.format(25000)}</div>
                            <Button size="sm" className="w-full h-6 text-xs">Agregar</Button>
                        </div>
                    ))}
                </div>
            </div>
        )
    }

    const renderProductPreview = () => {
        if (layoutValue === "MODERN") {
            return (
                <div className="h-[400px] border rounded-md overflow-hidden flex flex-col bg-white">
                    <div className="h-1/2 bg-gray-100 flex items-center justify-center text-gray-400">
                        Imagen Full Width
                    </div>
                    <div className="p-6">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h2 className="text-2xl font-bold">Zapatillas Urbanas</h2>
                                <p className="text-gray-500">Colección 2024</p>
                            </div>
                            <div className="text-xl font-bold text-primary">{currency.format(89990)}</div>
                        </div>
                        <Button className="w-full">Añadir al Carrito</Button>
                    </div>
                </div>
            )
        }
        if (layoutValue === "MINIMAL") {
            return (
                <div className="h-[400px] border rounded-md overflow-hidden flex bg-white p-8 gap-8 items-center">
                    <div className="w-1/2 aspect-square bg-gray-100"></div>
                    <div className="w-1/2 space-y-6">
                        <div>
                            <h2 className="text-xl font-medium">Abrigo de Lana</h2>
                            <div className="text-lg text-gray-600 mt-1">{currency.format(120000)}</div>
                        </div>
                        <p className="text-xs text-gray-500 leading-relaxed">
                            Diseño minimalista con materiales de alta calidad. Perfecto para el invierno.
                        </p>
                        <Button variant="outline" className="w-full border-black text-black hover:bg-black hover:text-white">
                            Comprar
                        </Button>
                    </div>
                </div>
            )
        }
        // CLASSIC (Default)
        return (
            <div className="h-[400px] border rounded-md overflow-hidden flex bg-white p-4 gap-4">
                <div className="w-1/2 bg-gray-100 rounded"></div>
                <div className="w-1/2 flex flex-col gap-4">
                    <h2 className="font-bold text-lg">Camisa Oxford</h2>
                    <div className="text-2xl font-bold text-primary">{currency.format(35000)}</div>
                    <div className="text-sm text-gray-600">
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                    </div>
                    <div className="mt-auto space-y-2">
                        <div className="flex gap-2">
                            <div className="w-8 h-8 rounded-full bg-blue-500 border-2 border-white shadow-sm"></div>
                            <div className="w-8 h-8 rounded-full bg-white border border-gray-300"></div>
                        </div>
                        <Button className="w-full">Agregar al Carrito</Button>
                    </div>
                </div>
            </div>
        )
    }

    const renderContent = () => {
        switch (layoutType) {
            case "MENU": return renderMenuPreview()
            case "HOME": return renderHomePreview()
            case "PRODUCT": return renderProductPreview()
            default: return <div>Selecciona un diseño</div>
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Vista Previa: {layoutValue}</DialogTitle>
                    <DialogDescription>
                        Así se vería este diseño en tu tienda.
                    </DialogDescription>
                </DialogHeader>
                <div className="mt-4">
                    {renderContent()}
                </div>
            </DialogContent>
        </Dialog>
    )
}

"use client"

import { useEffect, useState, useRef } from "react"
import api from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Search, ShoppingCart, Trash2, Plus, Minus, Lock, History, LogOut, Menu, X, ArrowLeftRight, Clock } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"

import CustomerSelector from "@/components/sales/CustomerSelector"
import { Customer } from "@/types/sales"

import OpenShiftDialog from "@/components/pos/OpenShiftDialog"
import CloseShiftDialog from "@/components/pos/CloseShiftDialog"
import ShiftHistoryDialog from "@/components/pos/ShiftHistoryDialog"
import CashMovementDialog from "@/components/pos/CashMovementDialog"
import { useRouter } from "next/navigation"

// Types (should be in types/sales.ts)
interface Product {
    id: number
    sku: string
    name: string
    price: number // Simplified for POS
    stock: number
    barcode?: string
}

interface CartItem extends Product {
    quantity: number
}

export default function NewSalePage() {
    const router = useRouter()
    const [search, setSearch] = useState("")
    const [products, setProducts] = useState<Product[]>([])
    const [cart, setCart] = useState<CartItem[]>([])
    const [loading, setLoading] = useState(false)
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)

    // Shift State
    const [currentShift, setCurrentShift] = useState<any>(null)
    const [checkingShift, setCheckingShift] = useState(true)
    const [openShiftOpen, setOpenShiftOpen] = useState(false)
    const [closeShiftOpen, setCloseShiftOpen] = useState(false)
    const [historyOpen, setHistoryOpen] = useState(false)
    const [movementOpen, setMovementOpen] = useState(false)

    const [user, setUser] = useState<any>(null)
    const searchInputRef = useRef<HTMLInputElement>(null)

    // Payment Methods
    const [paymentMethods, setPaymentMethods] = useState<any[]>([])
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('CASH')

    // Load initial products and check shift
    useEffect(() => {
        checkShift()
        searchProducts("")
        fetchUser()
        fetchPaymentMethods()

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'F2') {
                e.preventDefault()
                searchInputRef.current?.focus()
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])

    const fetchUser = async () => {
        try {
            const res = await api.get('/users/me/')
            setUser(res.data)
        } catch (e) { console.error(e) }
    }

    const fetchPaymentMethods = async () => {
        try {
            const res = await api.get('/sales/payment-methods/')
            const methods = res.data.results || res.data
            setPaymentMethods(methods)

            // Set default
            const defaultMethod = methods.find((m: any) => m.is_default)
            if (defaultMethod) {
                setSelectedPaymentMethod(defaultMethod.code)
            } else if (methods.length > 0) {
                setSelectedPaymentMethod(methods[0].code)
            }
        } catch (error) {
            console.error(error)
        }
    }

    const handleExit = () => {
        if (user?.is_staff || user?.is_superuser) {
            router.push('/admin')
        } else {
            // Logout
            localStorage.removeItem('token')
            localStorage.removeItem('refresh_token')
            router.push('/login')
        }
    }

    const checkShift = async () => {
        try {
            const res = await api.get('/sales/shifts/?status=OPEN&cashier=me')
            if (res.data.length > 0) {
                setCurrentShift(res.data[0])
            } else {
                setCurrentShift(null)
                setOpenShiftOpen(true)
            }
        } catch (error) {
            console.error(error)
            toast.error("Error al verificar turno")
        } finally {
            setCheckingShift(false)
        }
    }

    const searchProducts = async (query: string) => {
        setLoading(true)
        try {
            // If query is empty, fetch default list (e.g. top 20)
            const url = query.length > 0
                ? `/products/products/?search=${query}`
                : `/products/products/`

            const res = await api.get(url)
            // Map API response to simple product structure
            const mapped = res.data.map((p: any) => ({
                id: p.id,
                sku: p.sku,
                name: p.name,
                price: parseFloat(p.price) || 0, // Fallback
                stock: p.total_stock || 0,
                barcode: p.barcode
            }))
            setProducts(mapped)
        } catch (error) {
            console.error(error)
            toast.error("Error al cargar productos")
        } finally {
            setLoading(false)
        }
    }

    const addToCart = (product: Product) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id)
            if (existing) {
                return prev.map(item =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                )
            }
            return [...prev, { ...product, quantity: 1 }]
        })
    }

    const removeFromCart = (productId: number) => {
        setCart(prev => prev.filter(item => item.id !== productId))
    }

    const updateQuantity = (productId: number, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.id === productId) {
                const newQty = item.quantity + delta
                return newQty > 0 ? { ...item, quantity: newQty } : item
            }
            return item
        }))
    }

    const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0)

    const handleCheckout = async () => {
        if (cart.length === 0) return

        if (!selectedCustomer) {
            toast.error("Por favor selecciona un cliente")
            return
        }

        if (!currentShift) {
            toast.error("No hay turno abierto")
            setOpenShiftOpen(true)
            return
        }

        try {
            // Prepare payload
            const payload = {
                branch_id: currentShift.branch, // Use branch from shift
                customer_id: selectedCustomer.id,
                payment_method: selectedPaymentMethod,
                lines: cart.map(item => ({
                    product_id: item.id,
                    quantity: item.quantity,
                    unit_price: item.price,
                    total: item.price * item.quantity
                }))
            }

            // Create Sale
            await api.post('/sales/sales/', payload)

            toast.success("Venta realizada con éxito")
            setCart([])
            setSelectedCustomer(null)
            // Refresh products to update stock
            searchProducts(search)
        } catch (error: any) {
            console.error(error)
            const msg = error.response?.data?.error || "Error al procesar venta"
            toast.error(msg)
        }
    }

    if (checkingShift) {
        return <div className="flex h-screen items-center justify-center">Verificando turno...</div>
    }
    return (
        <div className="flex h-screen overflow-hidden bg-gray-100 flex-col">
            {/* Header */}
            <header className="bg-white border-b p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <h1 className="text-xl font-bold">Punto de Venta</h1>
                </div>

                <div className="flex items-center gap-2">
                    {currentShift && (
                        <div className="hidden md:flex gap-2 mr-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setHistoryOpen(true)}
                                title="Historial"
                            >
                                <History className="h-5 w-5 mr-2" />
                                <span className="hidden lg:inline">Historial</span>
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setMovementOpen(true)}
                                title="Movimientos"
                            >
                                <ArrowLeftRight className="h-5 w-5 mr-2" />
                                <span className="hidden lg:inline">Movimientos</span>
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setCloseShiftOpen(true)}
                                title="Información del Turno"
                            >
                                <Clock className="h-5 w-5 mr-2" />
                                <span className="hidden lg:inline">Turno</span>
                            </Button>
                            <Separator orientation="vertical" className="h-6 bg-slate-200 mx-2" />
                        </div>
                    )}

                    {/* Mobile Menu */}
                    <div className="md:hidden flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => setHistoryOpen(true)} disabled={!currentShift}>
                            <History className="h-5 w-5" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setMovementOpen(true)} disabled={!currentShift}>
                            <ArrowLeftRight className="h-5 w-5" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setCloseShiftOpen(true)} disabled={!currentShift}>
                            <Clock className="h-5 w-5" />
                        </Button>
                    </div>

                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleExit}
                        title="Salir"
                    >
                        <LogOut className="h-5 w-5 mr-2" />
                        <span className="hidden sm:inline">Salir</span>
                    </Button>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full overflow-hidden">

                <div className="flex-1 p-4 grid grid-cols-1 lg:grid-cols-3 gap-4 overflow-hidden">
                    <OpenShiftDialog
                        open={openShiftOpen}
                        onOpenChange={setOpenShiftOpen}
                        onShiftOpened={(shift) => setCurrentShift(shift)}
                    />

                    {currentShift && (
                        <CloseShiftDialog
                            open={closeShiftOpen}
                            onOpenChange={setCloseShiftOpen}
                            shiftId={currentShift.id}
                            onShiftClosed={() => {
                                setCurrentShift(null)
                                setOpenShiftOpen(true)
                            }}
                        />
                    )}

                    <ShiftHistoryDialog
                        open={historyOpen}
                        onOpenChange={setHistoryOpen}
                        shiftId={currentShift?.id}
                    />

                    {currentShift && (
                        <CashMovementDialog
                            open={movementOpen}
                            onOpenChange={setMovementOpen}
                            shiftId={currentShift.id}
                            onMovementCreated={() => {
                                // Optionally refresh shift data or history
                                checkShift()
                            }}
                        />
                    )}

                    {/* Product Search & List */}
                    <div className="lg:col-span-2 flex flex-col gap-4 h-full overflow-hidden">
                        <Card className="flex-1 flex flex-col overflow-hidden">
                            <CardHeader className="pb-4">
                                <div className="flex gap-2">
                                    <Input
                                        ref={searchInputRef}
                                        placeholder="Buscar por nombre, SKU o código de barras... (F2)"
                                        value={search}
                                        onChange={(e) => {
                                            setSearch(e.target.value)
                                            searchProducts(e.target.value)
                                        }}
                                        className="text-lg"
                                        autoFocus
                                    />
                                    <Button variant="secondary">
                                        <Search className="h-5 w-5" />
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="flex-1 overflow-y-auto p-4 pt-0">
                                {!currentShift ? (
                                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                                        <Lock className="h-12 w-12 mb-4 opacity-50" />
                                        <p>Debes abrir un turno para realizar ventas.</p>
                                        <Button className="mt-4" onClick={() => setOpenShiftOpen(true)}>Abrir Turno</Button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                                        {products.map(product => (
                                            <Card key={product.id} className="cursor-pointer hover:border-primary transition-colors group" onClick={() => addToCart(product)}>
                                                <CardContent className="p-4 flex flex-col h-full justify-between">
                                                    <div>
                                                        <div className="font-bold truncate" title={product.name}>{product.name}</div>
                                                        <div className="text-xs text-muted-foreground">{product.sku}</div>
                                                    </div>
                                                    <div className="mt-2 flex justify-between items-end">
                                                        <span className="font-bold text-lg text-primary">${product.price.toLocaleString()}</span>
                                                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                            {product.stock}
                                                        </span>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ))}
                                        {products.length === 0 && (
                                            <div className="col-span-full text-center text-muted-foreground py-10">
                                                No se encontraron productos
                                            </div>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Cart / POS Summary */}
                    <div className="flex flex-col h-full overflow-hidden">
                        <Card className="flex-1 flex flex-col h-full overflow-hidden border-l-4 border-l-primary/20">
                            <CardHeader className="bg-muted/20 pb-4">
                                <CardTitle className="flex items-center gap-2 text-xl">
                                    <ShoppingCart className="h-6 w-6 text-primary" />
                                    Venta Actual
                                </CardTitle>
                                <div className="pt-2">
                                    <CustomerSelector
                                        onSelect={setSelectedCustomer}
                                        selectedCustomerId={selectedCustomer?.id}
                                    />
                                </div>
                            </CardHeader>
                            <CardContent className="flex-1 overflow-y-auto p-0">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-[40%]">Producto</TableHead>
                                            <TableHead className="w-[30%] text-center">Cant.</TableHead>
                                            <TableHead className="text-right">Total</TableHead>
                                            <TableHead className="w-[10%]"></TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {cart.map(item => (
                                            <TableRow key={item.id}>
                                                <TableCell className="font-medium py-2">
                                                    <div className="truncate max-w-[120px]" title={item.name}>{item.name}</div>
                                                    <div className="text-xs text-muted-foreground">${item.price.toLocaleString()}</div>
                                                </TableCell>
                                                <TableCell className="py-2">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <Button variant="outline" size="icon" className="h-6 w-6 rounded-full" onClick={() => updateQuantity(item.id, -1)}>
                                                            <Minus className="h-3 w-3" />
                                                        </Button>
                                                        <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                                                        <Button variant="outline" size="icon" className="h-6 w-6 rounded-full" onClick={() => updateQuantity(item.id, 1)}>
                                                            <Plus className="h-3 w-3" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right py-2 font-bold">
                                                    ${(item.price * item.quantity).toLocaleString()}
                                                </TableCell>
                                                <TableCell className="py-2">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full" onClick={() => removeFromCart(item.id)}>
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {cart.length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                                                    El carrito está vacío
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </CardContent>
                            <Separator />
                            <CardFooter className="flex-col gap-4 p-6 mt-auto border-t">
                                <div className="w-full">
                                    <label className="text-sm font-medium mb-1 block">Método de Pago</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {paymentMethods.length > 0 ? paymentMethods.map(pm => (
                                            <Button
                                                key={pm.id}
                                                variant={selectedPaymentMethod === pm.code ? "default" : "outline"}
                                                onClick={() => setSelectedPaymentMethod(pm.code)}
                                                className="w-full"
                                            >
                                                {pm.name}
                                            </Button>
                                        )) : (
                                            // Fallback if no methods loaded
                                            <>
                                                <Button variant={selectedPaymentMethod === 'CASH' ? "default" : "outline"} onClick={() => setSelectedPaymentMethod('CASH')}>Efectivo</Button>
                                                <Button variant={selectedPaymentMethod === 'CARD' ? "default" : "outline"} onClick={() => setSelectedPaymentMethod('CARD')}>Tarjeta</Button>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <div className="flex justify-between w-full text-2xl font-bold">
                                    <span>Total</span>
                                    <span>${total.toLocaleString()}</span>
                                </div>
                                <Button
                                    className="w-full text-lg h-12"
                                    size="lg"
                                    onClick={handleCheckout}
                                    disabled={cart.length === 0 || !currentShift}
                                >
                                    Pagar
                                </Button>
                            </CardFooter>
                        </Card>
                    </div>
                </div>
            </main >
        </div >
    )
}

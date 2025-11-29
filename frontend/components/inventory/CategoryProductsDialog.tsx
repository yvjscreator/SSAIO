import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Plus, Trash2, Loader2, Package } from "lucide-react"
import api from "@/lib/api"
import { toast } from "sonner"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"

interface Category {
    id: number
    name: string
}

interface Product {
    id: number
    name: string
    sku: string
    category: number | null
}

interface CategoryProductsDialogProps {
    category: Category
    trigger?: React.ReactNode
}

export default function CategoryProductsDialog({ category, trigger }: CategoryProductsDialogProps) {
    const [open, setOpen] = useState(false)
    const [products, setProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(false)
    const [search, setSearch] = useState("")
    const [searchResults, setSearchResults] = useState<Product[]>([])
    const [searching, setSearching] = useState(false)

    useEffect(() => {
        if (open) {
            fetchCategoryProducts()
        }
    }, [open, category.id])

    const fetchCategoryProducts = async () => {
        setLoading(true)
        try {
            const res = await api.get(`/products/products/?category=${category.id}`)
            setProducts(res.data.results || res.data)
        } catch (error) {
            console.error(error)
            toast.error("Error al cargar productos")
        } finally {
            setLoading(false)
        }
    }

    const searchProducts = async (query: string) => {
        if (!query) {
            setSearchResults([])
            return
        }
        setSearching(true)
        try {
            const res = await api.get(`/products/products/?search=${query}`)
            // Filter out products already in this category
            const results = (res.data.results || res.data).filter((p: Product) => p.category !== category.id)
            setSearchResults(results)
        } catch (error) {
            console.error(error)
        } finally {
            setSearching(false)
        }
    }

    const addProductToCategory = async (product: Product) => {
        try {
            await api.patch(`/products/products/${product.id}/`, { category: category.id })
            toast.success("Producto agregado a la categoría")
            fetchCategoryProducts()
            setSearchResults(prev => prev.filter(p => p.id !== product.id))
        } catch (error) {
            console.error(error)
            toast.error("Error al agregar producto")
        }
    }

    const removeProductFromCategory = async (product: Product) => {
        if (!confirm(`¿Quitar ${product.name} de esta categoría?`)) return
        try {
            await api.patch(`/products/products/${product.id}/`, { category: null })
            toast.success("Producto quitado de la categoría")
            fetchCategoryProducts()
        } catch (error) {
            console.error(error)
            toast.error("Error al quitar producto")
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger || (
                    <Button variant="ghost" size="icon">
                        <Package className="h-4 w-4" />
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="max-w-2xl h-[80vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Productos en {category.name}</DialogTitle>
                </DialogHeader>

                <div className="flex gap-2 my-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Buscar productos para agregar..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value)
                                searchProducts(e.target.value)
                            }}
                            className="pl-8"
                        />
                    </div>
                </div>

                {/* Search Results */}
                {searchResults.length > 0 && (
                    <div className="mb-4 border rounded-md p-2 bg-muted/50">
                        <h4 className="text-sm font-medium mb-2 text-muted-foreground">Resultados de búsqueda:</h4>
                        <ScrollArea className="h-[150px]">
                            <div className="space-y-2">
                                {searchResults.map(product => (
                                    <div key={product.id} className="flex items-center justify-between p-2 bg-background rounded-md border">
                                        <div>
                                            <div className="font-medium">{product.name}</div>
                                            <div className="text-xs text-muted-foreground">{product.sku}</div>
                                        </div>
                                        <Button size="sm" onClick={() => addProductToCategory(product)}>
                                            <Plus className="h-4 w-4 mr-1" /> Agregar
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    </div>
                )}

                <div className="flex-1 overflow-hidden flex flex-col">
                    <h4 className="text-sm font-medium mb-2">Productos en esta categoría ({products.length})</h4>
                    {loading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="h-8 w-8 animate-spin" />
                        </div>
                    ) : (
                        <ScrollArea className="flex-1 border rounded-md">
                            <div className="p-4 space-y-2">
                                {products.length === 0 ? (
                                    <div className="text-center text-muted-foreground py-8">
                                        No hay productos en esta categoría.
                                    </div>
                                ) : (
                                    products.map(product => (
                                        <div key={product.id} className="flex items-center justify-between p-2 hover:bg-muted/50 rounded-md transition-colors">
                                            <div className="flex items-center gap-3">
                                                <Package className="h-4 w-4 text-muted-foreground" />
                                                <div>
                                                    <div className="font-medium">{product.name}</div>
                                                    <div className="text-xs text-muted-foreground">{product.sku}</div>
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                                onClick={() => removeProductFromCategory(product)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </ScrollArea>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}

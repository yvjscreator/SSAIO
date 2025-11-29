"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import api from "@/lib/api"

import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input, InputProps } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2 } from "lucide-react"
import { AdminProduct } from "@/types/admin"

import CategoryTreeSelect from "@/components/inventory/CategoryTreeSelect"
import CreateCategoryDialog from "@/components/inventory/CreateCategoryDialog"
import ProductGallery from "@/components/admin/ProductGallery"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const formSchema = z.object({
    name: z.string().min(2, {
        message: "El nombre debe tener al menos 2 caracteres.",
    }),
    sku: z.string().min(2, {
        message: "El SKU debe tener al menos 2 caracteres.",
    }),
    barcode: z.string().optional(),
    description: z.string().optional(),
    category: z.number().nullable().optional(),
    cost_last_purchase: z.coerce.number().min(0),
    cost_method: z.enum(["LAST", "AVERAGE"]).default("LAST"),
    tax: z.number().nullable().optional(),
    low_stock_threshold: z.coerce.number().min(0).default(10),
    price_locked: z.boolean().default(false),
    locked_reason: z.string().optional(),
    is_active: z.boolean().default(true),
    is_published: z.boolean().default(true),
})

type ProductFormValues = z.infer<typeof formSchema>

interface ProductFormProps {
    initialData?: AdminProduct | null;
}

export default function ProductForm({ initialData }: ProductFormProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [images, setImages] = useState(initialData?.images || [])
    const [taxes, setTaxes] = useState<any[]>([])

    useEffect(() => {
        const fetchTaxes = async () => {
            try {
                const res = await api.get('/pricing/taxes/')
                setTaxes(res.data.results || res.data)
            } catch (error) {
                console.error(error)
            }
        }
        fetchTaxes()
    }, [])

    const refreshImages = async () => {
        if (!initialData) return
        try {
            const res = await api.get(`/products/products/${initialData.id}/`)
            setImages(res.data.images)
        } catch (error) {
            console.error(error)
        }
    }

    const form = useForm<ProductFormValues>({
        // Cast resolver to any to avoid strict type mismatch with z.coerce.number()
        resolver: zodResolver(formSchema) as any,
        defaultValues: initialData ? {
            name: initialData.name,
            sku: initialData.sku,
            barcode: initialData.barcode || "",
            description: initialData.description || "",
            category: initialData.category,
            cost_last_purchase: initialData.cost_last_purchase,
            cost_method: initialData.cost_method as "LAST" | "AVERAGE" || "LAST",
            tax: initialData.tax || null,
            low_stock_threshold: initialData.low_stock_threshold || 10,
            price_locked: initialData.price_locked || false,
            locked_reason: initialData.locked_reason || "",
            is_active: initialData.is_active,
            is_published: initialData.is_published,
        } : {
            name: "",
            sku: "",
            barcode: "",
            description: "",
            category: null,
            cost_last_purchase: 0,
            cost_method: "LAST",
            tax: null,
            low_stock_threshold: 10,
            price_locked: false,
            locked_reason: "",
            is_active: true,
            is_published: true,
        },
    })

    const onSubmit = async (values: ProductFormValues) => {
        setLoading(true)
        try {
            if (initialData) {
                await api.patch(`/products/products/${initialData.id}/`, values)
            } else {
                await api.post('/products/products/', values)
            }
            router.push('/admin/products')
            router.refresh()
        } catch (error) {
            console.error("Algo salió mal", error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-2xl">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Nombre del Producto</FormLabel>
                            <FormControl>
                                <Input placeholder="Ej: iPhone 15 Pro" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="sku"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>SKU (Código Interno)</FormLabel>
                                <FormControl>
                                    <Input placeholder="Ej: PROD-001" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="barcode"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Código de Barras</FormLabel>
                                <FormControl>
                                    <Input placeholder="Ej: 780123456789" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="cost_last_purchase"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Costo Neto</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="0" {...field} />
                                </FormControl>
                                <FormDescription>
                                    El precio de venta se calculará automáticamente.
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="cost_method"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Método de Costo</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Seleccionar método" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="LAST">Última Compra</SelectItem>
                                        <SelectItem value="AVERAGE">Promedio Ponderado</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}

                    />
                    <FormField
                        control={form.control}
                        name="tax"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Impuesto</FormLabel>
                                <Select
                                    onValueChange={(val) => field.onChange(val ? parseInt(val) : null)}
                                    value={field.value?.toString()}
                                >
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Seleccionar impuesto" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="0">Sin Impuesto</SelectItem>
                                        {taxes.map((tax) => (
                                            <SelectItem key={tax.id} value={tax.id.toString()}>
                                                {tax.name} ({tax.percentage}%)
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="low_stock_threshold"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Alerta Stock Bajo</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="10" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <FormField
                    control={form.control}
                    name="price_locked"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                            <FormControl>
                                <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                                <FormLabel>Bloquear Precio</FormLabel>
                                <FormDescription>
                                    Evitar actualizaciones automáticas de precio al cambiar costos.
                                </FormDescription>
                            </div>
                        </FormItem>
                    )}
                />

                {form.watch("price_locked") && (
                    <FormField
                        control={form.control}
                        name="locked_reason"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Motivo de Bloqueo</FormLabel>
                                <FormControl>
                                    <Input placeholder="Ej: Oferta especial" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                )}



                {initialData && (
                    <div className="space-y-4">
                        <ProductGallery
                            productId={initialData.id}
                            images={images}
                            onImagesChange={refreshImages}
                        />
                    </div>
                )}

                <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Descripción</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Descripción detallada del producto..." {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Categoría</FormLabel>
                            <div className="flex gap-2">
                                <FormControl>
                                    <CategoryTreeSelect
                                        value={field.value || null}
                                        onChange={(val) => field.onChange(val)}
                                    />
                                </FormControl>
                                <CreateCategoryDialog
                                    onCategoryCreated={(cat) => field.onChange(cat.id)}
                                />
                            </div>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="flex gap-4">
                    <FormField
                        control={form.control}
                        name="is_active"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                <FormControl>
                                    <Checkbox
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                    <FormLabel>Activo</FormLabel>
                                    <FormDescription>
                                        Disponible para uso interno.
                                    </FormDescription>
                                </div>
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="is_published"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                <FormControl>
                                    <Checkbox
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                    <FormLabel>Publicado</FormLabel>
                                    <FormDescription>
                                        Visible en la tienda web.
                                    </FormDescription>
                                </div>
                            </FormItem>
                        )}
                    />
                </div>

                <Button type="submit" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {initialData ? 'Actualizar Producto' : 'Crear Producto'}
                </Button>
            </form>
        </Form>
    )
}

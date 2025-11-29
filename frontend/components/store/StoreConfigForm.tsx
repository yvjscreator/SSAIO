
"use client"

import { useState, useEffect } from "react"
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
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Save } from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import LayoutSelector from "./LayoutSelector"
import LayoutPreviewDialog from "./LayoutPreviewDialog"
import { LayoutDashboard, Menu, ShoppingBag, Facebook, Instagram, Phone, Globe, Info } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

const formSchema = z.object({
    // General
    name: z.string().min(1, "El nombre de la tienda es requerido"),
    description: z.string().optional(),

    email: z.string().email("Email inválido").optional().or(z.literal("")),
    phone: z.string().optional(),
    address: z.string().optional(),

    // Design
    primary_color: z.string().regex(/^#([0-9A-F]{3}){1,2}$/i, "Color inválido (Hex)").optional().or(z.literal("")),
    secondary_color: z.string().regex(/^#([0-9A-F]{3}){1,2}$/i, "Color inválido (Hex)").optional().or(z.literal("")),
    layout_menu: z.enum(["TOP", "SIDE"]),
    layout_home: z.enum(["GRID", "SLIDER_HERO", "MINIMAL"]),
    layout_product: z.enum(["CLASSIC", "MODERN", "MINIMAL", "GALLERY"]),

    // Social
    social_facebook: z.string().url("URL inválida").optional().or(z.literal("")),
    social_instagram: z.string().url("URL inválida").optional().or(z.literal("")),
    social_whatsapp: z.string().optional(), // Just number
    social_tiktok: z.string().url("URL inválida").optional().or(z.literal("")),
})

type FormValues = z.infer<typeof formSchema>

export default function StoreConfigForm() {
    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(true)

    // Preview State
    const [previewOpen, setPreviewOpen] = useState(false)
    const [previewType, setPreviewType] = useState<"MENU" | "HOME" | "PRODUCT">("MENU")
    const [previewValue, setPreviewValue] = useState("")

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            description: "",

            email: "",
            phone: "",
            address: "",
            primary_color: "#000000",
            secondary_color: "#ffffff",
            layout_menu: "TOP",
            layout_home: "GRID",
            layout_product: "CLASSIC",
            social_facebook: "",
            social_instagram: "",
            social_whatsapp: "",
            social_tiktok: "",
        } as FormValues,
    })

    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const res = await api.get('/store/config/')
                form.reset(res.data)
                setFetching(false)
            } catch (error) {
                console.error(error)
                toast.error("Error al cargar configuración")
                setFetching(false)
            }
        }
        fetchConfig()
    }, [form])

    const onSubmit = async (values: FormValues) => {
        console.log("Submitting form with values:", values)
        setLoading(true)
        try {
            await api.patch('/store/config/', values)
            toast.success("Configuración guardada exitosamente")
        } catch (error: any) {
            console.error("API Error:", error)
            if (error.response && error.response.data) {
                console.error("Validation Errors:", error.response.data)
                toast.error(`Error: ${JSON.stringify(error.response.data)}`)
            } else {
                toast.error("Error al guardar configuración")
            }
        } finally {
            setLoading(false)
        }
    }

    if (fetching) {
        return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
    }

    const handlePreview = (type: "MENU" | "HOME" | "PRODUCT", value: string) => {
        setPreviewType(type)
        setPreviewValue(value)
        setPreviewOpen(true)
    }

    const onError = (errors: any) => {
        console.log("Form errors:", errors)
        toast.error("Por favor corrige los errores en el formulario")
    }

    return (
        <Form {...form}>
            <LayoutPreviewDialog
                open={previewOpen}
                onOpenChange={setPreviewOpen}
                layoutType={previewType}
                layoutValue={previewValue}
            />
            <form onSubmit={form.handleSubmit(onSubmit, onError)} className="space-y-6">
                <Tabs defaultValue="general" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="general">General</TabsTrigger>
                        <TabsTrigger value="design">Diseño</TabsTrigger>
                        <TabsTrigger value="social">Redes Sociales</TabsTrigger>
                    </TabsList>

                    {/* GENERAL TAB */}
                    <TabsContent value="general" className="space-y-4 mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Información General</CardTitle>
                                <CardDescription>Detalles básicos de tu tienda.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nombre de la Tienda</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ej: Mi Tienda" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Descripción</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder="Breve descripción de tu negocio..." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Contacto</CardTitle>
                                <CardDescription>Información pública de contacto.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="email"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Email de Contacto</FormLabel>
                                            <FormControl>
                                                <Input placeholder="contacto@ejemplo.com" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="phone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Teléfono</FormLabel>
                                            <FormControl>
                                                <Input placeholder="+569..." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="address"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Dirección</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Calle Principal 123" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* DESIGN TAB */}
                    <TabsContent value="design" className="space-y-4 mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Identidad Visual</CardTitle>
                                <CardDescription>Personaliza los colores y el logo.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">

                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="primary_color"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Color Primario</FormLabel>
                                                <div className="flex gap-2">
                                                    <FormControl>
                                                        <Input type="color" className="w-12 h-10 p-1" {...field} />
                                                    </FormControl>
                                                    <Input {...field} placeholder="#000000" />
                                                </div>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="secondary_color"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Color Secundario</FormLabel>
                                                <div className="flex gap-2">
                                                    <FormControl>
                                                        <Input type="color" className="w-12 h-10 p-1" {...field} />
                                                    </FormControl>
                                                    <Input {...field} placeholder="#ffffff" />
                                                </div>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Diseño de Navegación</CardTitle>
                                <CardDescription>Elige cómo se ve el menú principal.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <FormField
                                    control={form.control}
                                    name="layout_menu"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <LayoutSelector
                                                    value={field.value}
                                                    onChange={field.onChange}
                                                    onPreview={(val) => handlePreview("MENU", val)}
                                                    options={[
                                                        { value: "TOP", label: "Menú Superior", icon: <Menu className="h-8 w-8" />, description: "Clásico menú en la parte superior." },
                                                        { value: "SIDE", label: "Menú Lateral", icon: <LayoutDashboard className="h-8 w-8" />, description: "Menú vertical a la izquierda." },
                                                    ]}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Página de Inicio</CardTitle>
                                <CardDescription>Elige la estructura de la portada.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <FormField
                                    control={form.control}
                                    name="layout_home"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <LayoutSelector
                                                    value={field.value}
                                                    onChange={field.onChange}
                                                    onPreview={(val) => handlePreview("HOME", val)}
                                                    options={[
                                                        { value: "GRID", label: "Grid Clásica", icon: <LayoutDashboard className="h-8 w-8" />, description: "Productos destacados en cuadrícula." },
                                                        { value: "SLIDER_HERO", label: "Hero Slider", icon: <LayoutDashboard className="h-8 w-8" />, description: "Gran slider principal + productos." },
                                                        { value: "MINIMAL", label: "Minimalista", icon: <LayoutDashboard className="h-8 w-8" />, description: "Enfoque total en productos." },
                                                    ]}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Página de Producto</CardTitle>
                                <CardDescription>Cómo se ven los detalles de un producto.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <FormField
                                    control={form.control}
                                    name="layout_product"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <LayoutSelector
                                                    value={field.value}
                                                    onChange={field.onChange}
                                                    onPreview={(val) => handlePreview("PRODUCT", val)}
                                                    options={[
                                                        { value: "CLASSIC", label: "Clásico", icon: <ShoppingBag className="h-8 w-8" />, description: "Foto izq, info derecha." },
                                                        { value: "MODERN", label: "Moderno", icon: <ShoppingBag className="h-8 w-8" />, description: "Ancho completo, inmersivo." },
                                                        { value: "GALLERY", label: "Galería", icon: <ShoppingBag className="h-8 w-8" />, description: "Enfoque en múltiples fotos." },
                                                        { value: "MINIMAL", label: "Minimal", icon: <ShoppingBag className="h-8 w-8" />, description: "Información esencial." },
                                                    ]}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* SOCIAL TAB */}
                    <TabsContent value="social" className="space-y-4 mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Redes Sociales</CardTitle>
                                <CardDescription>Conecta tus redes para que aparezcan en el pie de página.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="social_facebook"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="flex items-center gap-2"><Facebook className="h-4 w-4" /> Facebook</FormLabel>
                                            <FormControl>
                                                <Input placeholder="https://facebook.com/..." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="social_instagram"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="flex items-center gap-2"><Instagram className="h-4 w-4" /> Instagram</FormLabel>
                                            <FormControl>
                                                <Input placeholder="https://instagram.com/..." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="social_whatsapp"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="flex items-center gap-2"><Phone className="h-4 w-4" /> WhatsApp (Número)</FormLabel>
                                            <FormControl>
                                                <Input placeholder="569..." {...field} />
                                            </FormControl>
                                            <FormDescription>Solo números, sin símbolos.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="social_tiktok"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="flex items-center gap-2"><Globe className="h-4 w-4" /> TikTok / Web</FormLabel>
                                            <FormControl>
                                                <Input placeholder="https://tiktok.com/..." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

                <div className="flex justify-end sticky bottom-4 bg-background p-4 border-t shadow-lg rounded-t-lg">
                    <Button type="submit" size="lg" disabled={loading}>
                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Guardar Configuración
                    </Button>
                </div>
            </form>
        </Form>
    )
}

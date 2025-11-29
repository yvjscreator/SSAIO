"use client"

import { useState } from "react"
import { Plus, Trash2, Edit, ArrowUp, ArrowDown, Save, Image as ImageIcon, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"

interface Slide {
    id: string
    title: string
    subtitle: string
    buttonText: string
    link: string
    imageUrl: string
    isActive: boolean
    order: number
}

export default function SliderManager() {
    const [slides, setSlides] = useState<Slide[]>([
        {
            id: "1",
            title: "Nueva Colección Verano",
            subtitle: "Descubre lo último en tendencias",
            buttonText: "Ver Ahora",
            link: "/collections/summer",
            imageUrl: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop",
            isActive: true,
            order: 0
        },
        {
            id: "2",
            title: "Ofertas Especiales",
            subtitle: "Hasta 50% de descuento",
            buttonText: "Comprar",
            link: "/offers",
            imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop",
            isActive: true,
            order: 1
        }
    ])

    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingSlide, setEditingSlide] = useState<Slide | null>(null)
    const [newSlide, setNewSlide] = useState<Partial<Slide>>({
        title: "",
        subtitle: "",
        buttonText: "",
        link: "",
        imageUrl: "",
        isActive: true
    })

    const handleSaveSlide = () => {
        if (!newSlide.title || !newSlide.imageUrl) {
            toast.error("El título y la imagen son requeridos")
            return
        }

        if (editingSlide) {
            setSlides(slides.map(slide => slide.id === editingSlide.id ? { ...slide, ...newSlide } as Slide : slide))
            toast.success("Slide actualizado")
        } else {
            const newId = Math.random().toString(36).substr(2, 9)
            setSlides([...slides, { ...newSlide, id: newId, order: slides.length } as Slide])
            toast.success("Slide agregado")
        }
        setIsDialogOpen(false)
        setEditingSlide(null)
        setNewSlide({ title: "", subtitle: "", buttonText: "", link: "", imageUrl: "", isActive: true })
    }

    const handleEdit = (slide: Slide) => {
        setEditingSlide(slide)
        setNewSlide(slide)
        setIsDialogOpen(true)
    }

    const handleDelete = (id: string) => {
        setSlides(slides.filter(slide => slide.id !== id))
        toast.success("Slide eliminado")
    }

    const toggleActive = (id: string) => {
        setSlides(slides.map(slide => slide.id === id ? { ...slide, isActive: !slide.isActive } : slide))
    }

    const moveSlide = (index: number, direction: "up" | "down") => {
        const newSlides = [...slides]
        if (direction === "up" && index > 0) {
            [newSlides[index], newSlides[index - 1]] = [newSlides[index - 1], newSlides[index]]
        } else if (direction === "down" && index < newSlides.length - 1) {
            [newSlides[index], newSlides[index + 1]] = [newSlides[index + 1], newSlides[index]]
        }
        setSlides(newSlides)
    }

    const handleSaveAll = () => {
        console.log("Saving slides:", slides)
        toast.success("Cambios guardados exitosamente")
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Sliders & Banners</h2>
                    <p className="text-muted-foreground">Gestiona las imágenes del carrusel principal.</p>
                </div>
                <Button onClick={handleSaveAll}>
                    <Save className="mr-2 h-4 w-4" />
                    Guardar Cambios
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle>Slides del Home</CardTitle>
                        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline" onClick={() => { setEditingSlide(null); setNewSlide({ title: "", subtitle: "", buttonText: "", link: "", imageUrl: "", isActive: true }) }}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Agregar Slide
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                    <DialogTitle>{editingSlide ? "Editar Slide" : "Nuevo Slide"}</DialogTitle>
                                    <DialogDescription>
                                        Configura la imagen y textos del slide.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="title">Título Principal</Label>
                                            <Input
                                                id="title"
                                                value={newSlide.title}
                                                onChange={(e) => setNewSlide({ ...newSlide, title: e.target.value })}
                                                placeholder="Ej: Nueva Colección"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="subtitle">Subtítulo</Label>
                                            <Input
                                                id="subtitle"
                                                value={newSlide.subtitle}
                                                onChange={(e) => setNewSlide({ ...newSlide, subtitle: e.target.value })}
                                                placeholder="Ej: Verano 2025"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="buttonText">Texto del Botón</Label>
                                            <Input
                                                id="buttonText"
                                                value={newSlide.buttonText}
                                                onChange={(e) => setNewSlide({ ...newSlide, buttonText: e.target.value })}
                                                placeholder="Ej: Ver Ahora"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="link">Enlace (URL)</Label>
                                            <Input
                                                id="link"
                                                value={newSlide.link}
                                                onChange={(e) => setNewSlide({ ...newSlide, link: e.target.value })}
                                                placeholder="/ruta-interna"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="imageUrl">URL de la Imagen</Label>
                                        <div className="flex gap-2">
                                            <Input
                                                id="imageUrl"
                                                value={newSlide.imageUrl}
                                                onChange={(e) => setNewSlide({ ...newSlide, imageUrl: e.target.value })}
                                                placeholder="https://..."
                                            />
                                        </div>
                                        {newSlide.imageUrl && (
                                            <div className="mt-2 relative aspect-video rounded-md overflow-hidden border bg-muted">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={newSlide.imageUrl}
                                                    alt="Preview"
                                                    className="object-cover w-full h-full"
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <Switch
                                            id="isActive"
                                            checked={newSlide.isActive}
                                            onCheckedChange={(checked) => setNewSlide({ ...newSlide, isActive: checked })}
                                        />
                                        <Label htmlFor="isActive">Activo</Label>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button onClick={handleSaveSlide}>Guardar</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {slides.map((slide, index) => (
                            <div
                                key={slide.id}
                                className={`flex items-start gap-4 p-4 border rounded-lg transition-colors ${!slide.isActive ? 'opacity-60 bg-muted/50' : 'bg-card'}`}
                            >
                                <div className="flex flex-col gap-1 mt-1">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6"
                                        onClick={() => moveSlide(index, "up")}
                                        disabled={index === 0}
                                    >
                                        <ArrowUp className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6"
                                        onClick={() => moveSlide(index, "down")}
                                        disabled={index === slides.length - 1}
                                    >
                                        <ArrowDown className="h-4 w-4" />
                                    </Button>
                                </div>

                                <div className="h-24 w-40 shrink-0 rounded-md border bg-muted overflow-hidden relative">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={slide.imageUrl}
                                        alt={slide.title}
                                        className="h-full w-full object-cover"
                                    />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-semibold truncate">{slide.title}</h3>
                                        {!slide.isActive && (
                                            <span className="text-[10px] bg-muted-foreground/20 text-muted-foreground px-1.5 py-0.5 rounded uppercase font-bold">Inactivo</span>
                                        )}
                                    </div>
                                    <p className="text-sm text-muted-foreground truncate">{slide.subtitle}</p>
                                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                        <span className="flex items-center gap-1"><ImageIcon className="h-3 w-3" /> {slide.buttonText}</span>
                                        <span className="truncate max-w-[200px]">{slide.link}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => toggleActive(slide.id)}
                                        title={slide.isActive ? "Desactivar" : "Activar"}
                                    >
                                        {slide.isActive ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleEdit(slide)}>
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(slide.id)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                        {slides.length === 0 && (
                            <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                                No hay slides configurados. Agrega uno para empezar.
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

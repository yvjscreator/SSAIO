"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, Upload, X, Star, Trash2, GripVertical } from "lucide-react"
import api from "@/lib/api"
import { toast } from "sonner"
import Image from "next/image"
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    rectSortingStrategy,
    useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface ProductImage {
    id: number
    image: string
    is_primary: boolean
    order: number
}

interface ProductGalleryProps {
    productId: number
    images: ProductImage[]
    onImagesChange: () => void
}

function SortableItem({ image, onDelete, onSetPrimary }: { image: ProductImage, onDelete: (id: number) => void, onSetPrimary: (img: ProductImage) => void }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: image.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div ref={setNodeRef} style={style} className="relative group">
            <Card className={`relative overflow-hidden ${image.is_primary ? 'ring-2 ring-primary' : ''}`}>
                <CardContent className="p-0 aspect-square relative">
                    <Image
                        src={image.image}
                        alt="Product"
                        fill
                        className="object-cover"
                    />
                    {image.is_primary && (
                        <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full flex items-center z-10">
                            <Star className="w-3 h-3 mr-1 fill-current" />
                            Principal
                        </div>
                    )}

                    {/* Drag Handle */}
                    <div {...attributes} {...listeners} className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <GripVertical className="h-4 w-4" />
                    </div>

                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 z-0">
                        {!image.is_primary && (
                            <Button
                                variant="secondary"
                                size="icon"
                                onClick={() => onSetPrimary(image)}
                                title="Hacer Principal"
                            >
                                <Star className="h-4 w-4" />
                            </Button>
                        )}
                        <Button
                            variant="destructive"
                            size="icon"
                            onClick={() => onDelete(image.id)}
                            title="Eliminar"
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export default function ProductGallery({ productId, images, onImagesChange }: ProductGalleryProps) {
    const [uploading, setUploading] = useState(false)
    const [localImages, setLocalImages] = useState<ProductImage[]>(images)
    const fileInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        // Sort images by order
        const sorted = [...images].sort((a, b) => a.order - b.order)
        setLocalImages(sorted)
    }, [images])

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return
        const files = Array.from(e.target.files)
        setUploading(true)
        try {
            for (const file of files) {
                const formData = new FormData()
                formData.append('product', productId.toString())
                formData.append('image', file)
                await api.post('/products/images/', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                })
            }
            toast.success("Imágenes subidas correctamente")
            onImagesChange()
        } catch (error) {
            console.error(error)
            toast.error("Error al subir imágenes")
        } finally {
            setUploading(false)
            if (fileInputRef.current) fileInputRef.current.value = ''
        }
    }

    const handleDelete = async (imageId: number) => {
        if (!confirm("¿Eliminar imagen?")) return
        try {
            await api.delete(`/products/images/${imageId}/`)
            toast.success("Imagen eliminada")
            onImagesChange()
        } catch (error) {
            console.error(error)
            toast.error("Error al eliminar imagen")
        }
    }

    const handleSetPrimary = async (image: ProductImage) => {
        if (image.is_primary) return
        try {
            // Use custom action
            await api.post(`/products/images/${image.id}/set_primary/`)
            toast.success("Imagen principal actualizada")
            onImagesChange()
        } catch (error) {
            console.error(error)
            toast.error("Error al actualizar imagen")
        }
    }

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            setLocalImages((items) => {
                const oldIndex = items.findIndex((item) => item.id === active.id);
                const newIndex = items.findIndex((item) => item.id === over.id);
                const newItems = arrayMove(items, oldIndex, newIndex);

                // Update order in backend
                const updates = newItems.map((item: ProductImage, index: number) => ({
                    id: item.id,
                    order: index
                }));

                api.post('/products/images/reorder/', { updates })
                    .catch(err => {
                        console.error("Error reordering", err)
                        toast.error("Error al reordenar")
                    });

                return newItems;
            });
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Galería de Imágenes</h3>
                <div>
                    <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                    />
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                    >
                        {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                        Subir Imágenes
                    </Button>
                </div>
            </div>

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={localImages.map(img => img.id)}
                    strategy={rectSortingStrategy}
                >
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {localImages.map((img) => (
                            <SortableItem
                                key={img.id}
                                image={img}
                                onDelete={handleDelete}
                                onSetPrimary={handleSetPrimary}
                            />
                        ))}
                        {localImages.length === 0 && (
                            <div className="col-span-full border-2 border-dashed rounded-lg p-8 text-center text-muted-foreground">
                                No hay imágenes. Sube algunas para mostrar en la galería.
                            </div>
                        )}
                    </div>
                </SortableContext>
            </DndContext>
        </div>
    )
}

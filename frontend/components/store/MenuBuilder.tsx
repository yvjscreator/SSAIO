"use client"

import { useState } from "react"
import { Plus, Trash2, Edit, ArrowUp, ArrowDown, Save, Link as LinkIcon, Folder } from "lucide-react"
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

type MenuItemType = "CATEGORY" | "CUSTOM"

interface MenuItem {
    id: string
    label: string
    type: MenuItemType
    value: string
    order: number
}

export default function MenuBuilder() {
    const [items, setItems] = useState<MenuItem[]>([
        { id: "1", label: "Inicio", type: "CUSTOM", value: "/", order: 0 },
        { id: "2", label: "Hombres", type: "CATEGORY", value: "men", order: 1 },
        { id: "3", label: "Mujeres", type: "CATEGORY", value: "women", order: 2 },
    ])

    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
    const [newItem, setNewItem] = useState<Partial<MenuItem>>({
        label: "",
        type: "CATEGORY",
        value: "",
    })

    const handleSaveItem = () => {
        if (!newItem.label || !newItem.value) {
            toast.error("Completa todos los campos")
            return
        }

        if (editingItem) {
            setItems(items.map(item => item.id === editingItem.id ? { ...item, ...newItem } as MenuItem : item))
            toast.success("Elemento actualizado")
        } else {
            const newId = Math.random().toString(36).substr(2, 9)
            setItems([...items, { ...newItem, id: newId, order: items.length } as MenuItem])
            toast.success("Elemento agregado")
        }
        setIsDialogOpen(false)
        setEditingItem(null)
        setNewItem({ label: "", type: "CATEGORY", value: "" })
    }

    const handleEdit = (item: MenuItem) => {
        setEditingItem(item)
        setNewItem(item)
        setIsDialogOpen(true)
    }

    const handleDelete = (id: string) => {
        setItems(items.filter(item => item.id !== id))
        toast.success("Elemento eliminado")
    }

    const moveItem = (index: number, direction: "up" | "down") => {
        const newItems = [...items]
        if (direction === "up" && index > 0) {
            [newItems[index], newItems[index - 1]] = [newItems[index - 1], newItems[index]]
        } else if (direction === "down" && index < newItems.length - 1) {
            [newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]]
        }
        setItems(newItems)
    }

    const handleSaveMenu = () => {
        // Here you would send the 'items' array to your backend
        console.log("Saving menu:", items)
        toast.success("Menú guardado exitosamente")
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Constructor de Menú</h2>
                    <p className="text-muted-foreground">Define los enlaces de la navegación principal.</p>
                </div>
                <Button onClick={handleSaveMenu}>
                    <Save className="mr-2 h-4 w-4" />
                    Guardar Cambios
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle>Elementos del Menú</CardTitle>
                        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline" onClick={() => { setEditingItem(null); setNewItem({ label: "", type: "CATEGORY", value: "" }) }}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Agregar Elemento
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>{editingItem ? "Editar Elemento" : "Nuevo Elemento"}</DialogTitle>
                                    <DialogDescription>
                                        Configura el enlace del menú.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="label" className="text-right">
                                            Etiqueta
                                        </Label>
                                        <Input
                                            id="label"
                                            value={newItem.label}
                                            onChange={(e) => setNewItem({ ...newItem, label: e.target.value })}
                                            className="col-span-3"
                                            placeholder="Ej: Ofertas"
                                        />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="type" className="text-right">
                                            Tipo
                                        </Label>
                                        <Select
                                            value={newItem.type}
                                            onValueChange={(value: MenuItemType) => setNewItem({ ...newItem, type: value })}
                                        >
                                            <SelectTrigger className="col-span-3">
                                                <SelectValue placeholder="Selecciona un tipo" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="CATEGORY">Categoría de Producto</SelectItem>
                                                <SelectItem value="CUSTOM">Enlace Personalizado</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="value" className="text-right">
                                            {newItem.type === "CATEGORY" ? "ID Categoría" : "URL"}
                                        </Label>
                                        <Input
                                            id="value"
                                            value={newItem.value}
                                            onChange={(e) => setNewItem({ ...newItem, value: e.target.value })}
                                            className="col-span-3"
                                            placeholder={newItem.type === "CATEGORY" ? "slug-categoria" : "https://..."}
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button onClick={handleSaveItem}>Guardar</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        {items.map((item, index) => (
                            <div
                                key={item.id}
                                className="flex items-center justify-between p-3 border rounded-lg bg-card hover:bg-accent/50 transition-colors"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="flex flex-col gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => moveItem(index, "up")}
                                            disabled={index === 0}
                                        >
                                            <ArrowUp className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => moveItem(index, "down")}
                                            disabled={index === items.length - 1}
                                        >
                                            <ArrowDown className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <div className="p-2 bg-primary/10 rounded-md text-primary">
                                        {item.type === "CATEGORY" ? <Folder className="h-5 w-5" /> : <LinkIcon className="h-5 w-5" />}
                                    </div>
                                    <div>
                                        <div className="font-medium">{item.label}</div>
                                        <div className="text-xs text-muted-foreground flex gap-2">
                                            <span className="bg-secondary px-1.5 rounded text-[10px] font-semibold uppercase tracking-wider">
                                                {item.type === "CATEGORY" ? "Categoría" : "Link"}
                                            </span>
                                            <span className="truncate max-w-[200px]">{item.value}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}>
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(item.id)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                        {items.length === 0 && (
                            <div className="text-center py-8 text-muted-foreground">
                                No hay elementos en el menú. Agrega uno para empezar.
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

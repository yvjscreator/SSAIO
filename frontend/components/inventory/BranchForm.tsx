"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import api from "@/lib/api"
import { Branch } from "@/types/inventory"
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
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

const formSchema = z.object({
    name: z.string().min(1, "El nombre es requerido"),
    code: z.string().min(1, "El código es requerido"),
    address: z.string().min(1, "La dirección es requerida"),
    city: z.string().min(1, "La ciudad es requerida"),
    phone: z.string().optional(),
    is_warehouse: z.boolean(),
    is_active: z.boolean(),
})

type FormValues = z.infer<typeof formSchema>

interface BranchFormProps {
    initialData?: Branch
    isEditing?: boolean
}

export default function BranchForm({ initialData, isEditing = false }: BranchFormProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: initialData?.name || "",
            code: initialData?.code || "",
            address: initialData?.address || "",
            city: initialData?.city || "",
            phone: initialData?.phone || "",
            is_warehouse: initialData ? initialData.is_warehouse : false,
            is_active: initialData ? initialData.is_active : true,
        },
    })

    const onSubmit = async (values: FormValues) => {
        setLoading(true)
        try {
            if (isEditing && initialData) {
                await api.put(`/inventory/branches/${initialData.id}/`, values)
                toast.success("Sucursal actualizada")
            } else {
                await api.post('/inventory/branches/', values)
                toast.success("Sucursal creada")
            }
            router.push('/admin/inventory/branches')
            router.refresh()
        } catch (error) {
            console.error("Error saving branch", error)
            toast.error("Error al guardar la sucursal")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-2xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nombre</FormLabel>
                                <FormControl>
                                    <Input placeholder="Ej: Casa Matriz" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="code"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Código Interno</FormLabel>
                                <FormControl>
                                    <Input placeholder="Ej: SUC-01" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Ciudad / Comuna</FormLabel>
                                <FormControl>
                                    <Input placeholder="Ej: Santiago" {...field} />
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
                                    <Input placeholder="Ej: Av. Providencia 1234" {...field} />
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
                                <FormLabel>Teléfono (Opcional)</FormLabel>
                                <FormControl>
                                    <Input placeholder="+56 9 ..." {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <div className="space-y-4">
                    <FormField
                        control={form.control}
                        name="is_warehouse"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                <FormControl>
                                    <Checkbox
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                    <FormLabel>
                                        Es Bodega
                                    </FormLabel>
                                    <FormDescription>
                                        Marcar si esta ubicación es solo para almacenamiento y no venta al público.
                                    </FormDescription>
                                </div>
                            </FormItem>
                        )}
                    />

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
                                    <FormLabel>
                                        Activa
                                    </FormLabel>
                                    <FormDescription>
                                        Desmarcar para deshabilitar esta sucursal (no aparecerá en selectores).
                                    </FormDescription>
                                </div>
                            </FormItem>
                        )}
                    />
                </div>

                <div className="flex justify-end gap-4">
                    <Button variant="outline" type="button" onClick={() => router.back()}>
                        Cancelar
                    </Button>
                    <Button type="submit" disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isEditing ? "Guardar Cambios" : "Crear Sucursal"}
                    </Button>
                </div>
            </form>
        </Form>
    )
}

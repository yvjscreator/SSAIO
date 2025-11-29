import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus } from "lucide-react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import api from "@/lib/api"
import { toast } from "sonner"
import CategoryTreeSelect from "@/components/inventory/CategoryTreeSelect"

const formSchema = z.object({
    name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    parent: z.number().nullable().optional(),
})

interface CreateCategoryDialogProps {
    onCategoryCreated: (category: any) => void
    trigger?: React.ReactNode
}

export default function CreateCategoryDialog({ onCategoryCreated, trigger }: CreateCategoryDialogProps) {
    const [open, setOpen] = useState(false)

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            parent: null,
        },
    })

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            const res = await api.post("/products/categories/", values)
            toast.success("Categoría creada")
            onCategoryCreated(res.data)
            setOpen(false)
            form.reset()
        } catch (error) {
            console.error(error)
            toast.error("Error al crear categoría")
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger || (
                    <Button variant="outline" size="icon" type="button">
                        <Plus className="h-4 w-4" />
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Nueva Categoría</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nombre</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ej: Bebidas" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="parent"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Categoría Padre (Opcional)</FormLabel>
                                    <FormControl>
                                        <CategoryTreeSelect
                                            value={field.value || null}
                                            onChange={(val) => field.onChange(val)}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" className="w-full">Guardar</Button>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}

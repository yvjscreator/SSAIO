"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from 'sonner';
import api from '@/lib/api';
import LogoUploader from './LogoUploader';
import { Loader2, AlertTriangle } from 'lucide-react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const tenantSchema = z.object({
    name: z.string().min(1, "El nombre es obligatorio"),
    legal_name: z.string().optional(),
    fantasy_name: z.string().optional(),
    tax_id: z.string().optional(),
    country: z.string(),
    currency: z.string(),
    timezone: z.string(),
});

type TenantFormValues = z.infer<typeof tenantSchema>;

export default function TenantForm() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [logo, setLogo] = useState<string | null>(null);
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [showCountryWarning, setShowCountryWarning] = useState(false);
    const [pendingCountry, setPendingCountry] = useState<string | null>(null);

    const form = useForm<TenantFormValues>({
        resolver: zodResolver(tenantSchema),
        defaultValues: {
            name: '',
            legal_name: '',
            fantasy_name: '',
            tax_id: '',
            country: 'CL',
            currency: 'CLP',
            timezone: 'America/Santiago',
        }
    });

    useEffect(() => {
        fetchTenant();
    }, []);

    const fetchTenant = async () => {
        try {
            const res = await api.get('/users/tenant/');
            const data = res.data;
            form.reset({
                name: data.name,
                legal_name: data.legal_name || '',
                fantasy_name: data.fantasy_name || '',
                tax_id: data.tax_id || '',
                country: data.country,
                currency: data.currency,
                timezone: data.timezone,
            });
            setLogo(data.logo);
            setLoading(false);
        } catch (error) {
            console.error(error);
            toast.error("Error al cargar configuración");
        }
    };

    const onSubmit = async (data: TenantFormValues) => {
        setSaving(true);
        try {
            const formData = new FormData();
            Object.entries(data).forEach(([key, value]) => {
                if (value) formData.append(key, value);
            });

            if (logoFile) {
                formData.append('logo', logoFile);
            }

            await api.patch('/users/tenant/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            toast.success("Configuración guardada exitosamente");
            // Reload to reflect changes (e.g. logo in navbar)
            window.location.reload();
        } catch (error) {
            console.error(error);
            toast.error("Error al guardar cambios");
        } finally {
            setSaving(false);
        }
    };

    const handleCountryChange = (value: string) => {
        if (value !== form.getValues('country')) {
            setPendingCountry(value);
            setShowCountryWarning(true);
        }
    };

    const confirmCountryChange = () => {
        if (pendingCountry) {
            form.setValue('country', pendingCountry);
            // Auto-set currency based on country
            if (pendingCountry === 'CL') form.setValue('currency', 'CLP');
            if (pendingCountry === 'CO') form.setValue('currency', 'COP');
            if (pendingCountry === 'VE') form.setValue('currency', 'VES');
            setPendingCountry(null);
        }
        setShowCountryWarning(false);
    };

    if (loading) return <div>Cargando...</div>;

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Identidad del Negocio</CardTitle>
                    <CardDescription>Configura los datos principales de tu empresa.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div className="grid gap-2">
                                    <Label>Logo</Label>
                                    <LogoUploader
                                        value={logo}
                                        onChange={(file, preview) => {
                                            setLogoFile(file);
                                            setLogo(preview);
                                        }}
                                        onColorExtract={async (colors) => {
                                            if (colors.length >= 2) {
                                                const [primary, secondary] = colors;
                                                console.log("Extracted colors:", primary, secondary);
                                                try {
                                                    await api.patch('/store/config/', {
                                                        primary_color: primary,
                                                        secondary_color: secondary
                                                    });
                                                    toast.success("Colores del tema actualizados desde el logo");
                                                } catch (error) {
                                                    console.error("Error updating colors:", error);
                                                    toast.error("Error al actualizar colores del tema");
                                                }
                                            }
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Nombre del Negocio</Label>
                                    <Input {...form.register("name")} />
                                    {form.formState.errors.name && (
                                        <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
                                    )}
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="fantasy_name">Nombre de Fantasía</Label>
                                    <Input {...form.register("fantasy_name")} placeholder="Ej: Mi Tienda" />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="legal_name">Razón Social</Label>
                                <Input {...form.register("legal_name")} placeholder="Ej: Inversiones SPA" />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="tax_id">RUT / NIT / RIF</Label>
                                <Input {...form.register("tax_id")} placeholder="Ej: 76.123.456-7" />
                            </div>
                        </div>

                        <div className="border-t pt-6 mt-6">
                            <h3 className="text-lg font-medium mb-4">Localización y Moneda</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="grid gap-2">
                                    <Label>País</Label>
                                    <Select
                                        value={form.watch('country')}
                                        onValueChange={handleCountryChange}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="CL">Chile 🇨🇱</SelectItem>
                                            <SelectItem value="CO">Colombia 🇨🇴</SelectItem>
                                            <SelectItem value="VE">Venezuela 🇻🇪</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid gap-2">
                                    <Label>Moneda Base</Label>
                                    <Select
                                        value={form.watch('currency')}
                                        onValueChange={(val) => form.setValue('currency', val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="CLP">Peso Chileno (CLP)</SelectItem>
                                            <SelectItem value="COP">Peso Colombiano (COP)</SelectItem>
                                            <SelectItem value="VES">Bolívar (VES)</SelectItem>
                                            <SelectItem value="USD">Dólar (USD)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid gap-2">
                                    <Label>Zona Horaria</Label>
                                    <Select
                                        value={form.watch('timezone')}
                                        onValueChange={(val) => form.setValue('timezone', val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="America/Santiago">Santiago (GMT-4)</SelectItem>
                                            <SelectItem value="America/Bogota">Bogotá (GMT-5)</SelectItem>
                                            <SelectItem value="America/Caracas">Caracas (GMT-4)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <Button type="submit" disabled={saving}>
                                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Guardar Cambios
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            <AlertDialog open={showCountryWarning} onOpenChange={setShowCountryWarning}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 text-destructive">
                            <AlertTriangle className="h-5 w-5" />
                            Advertencia: Cambio de País
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Cambiar el país afectará la moneda base y las reglas de impuestos del sistema.
                            Asegúrate de que esto es lo que deseas hacer.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setPendingCountry(null)}>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmCountryChange} className="bg-destructive hover:bg-destructive/90">
                            Confirmar Cambio
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

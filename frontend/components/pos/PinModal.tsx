"use client";

import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

interface PinModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    title?: string;
    description?: string;
    requiredPermission?: string;
}

export default function PinModal({
    isOpen,
    onClose,
    onSuccess,
    title = "Autorización Requerida",
    description = "Ingrese PIN de supervisor para continuar.",
    requiredPermission
}: PinModalProps) {
    const [pin, setPin] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (pin.length < 4) {
            toast.error("El PIN debe tener al menos 4 dígitos");
            return;
        }

        setLoading(true);
        try {
            // Verify PIN against backend
            // Note: We need an endpoint to verify PIN and permission
            // For MVP, we might just verify PIN matches a supervisor user
            const res = await api.post('/users/verify-pin/', {
                pin,
                permission: requiredPermission
            });

            if (res.data.valid) {
                toast.success("Autorizado");
                onSuccess();
                onClose();
                setPin('');
            } else {
                toast.error("PIN inválido o permisos insuficientes");
            }
        } catch (error) {
            console.error(error);
            toast.error("Error al verificar PIN");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Lock className="h-5 w-5 text-destructive" />
                        {title}
                    </DialogTitle>
                    <DialogDescription>
                        {description}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-2">
                        <Label htmlFor="pin">PIN de Seguridad</Label>
                        <Input
                            id="pin"
                            type="password"
                            placeholder="****"
                            value={pin}
                            onChange={(e) => setPin(e.target.value)}
                            className="text-center text-2xl tracking-widest"
                            maxLength={6}
                            autoFocus
                        />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Verificar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

import TenantForm from "@/components/admin/settings/TenantForm";
import { Separator } from "@/components/ui/separator";

export default function GeneralSettingsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Configuración General</h3>
                <p className="text-sm text-muted-foreground">
                    Administra la identidad de tu negocio, localización y preferencias regionales.
                </p>
            </div>
            <Separator />
            <TenantForm />
        </div>
    );
}

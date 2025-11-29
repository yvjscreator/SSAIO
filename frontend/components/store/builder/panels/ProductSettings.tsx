"use client"

import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useStoreBuilder } from "../StoreBuilderContext";
import { LayoutProduct } from "@/types/store";

export default function ProductSettings() {
    const { config, updateConfig } = useStoreBuilder();

    if (!config) return null;

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label>Estilo de Galería</Label>
                <Select
                    value={config.layout_product}
                    onValueChange={(val) => updateConfig({ layout_product: val as LayoutProduct })}
                >
                    <SelectTrigger>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="CLASSIC">Clásico</SelectItem>
                        <SelectItem value="MODERN">Moderno</SelectItem>
                        <SelectItem value="GALLERY">Galería Grid</SelectItem>
                        <SelectItem value="MINIMAL">Minimalista</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Placeholder for toggles if they exist in config or need to be added */}
            <div className="flex items-center justify-between">
                <Label>Mostrar SKU</Label>
                <Switch disabled checked={true} />
            </div>
            <div className="flex items-center justify-between">
                <Label>Mostrar Stock</Label>
                <Switch disabled checked={true} />
            </div>
        </div>
    );
}

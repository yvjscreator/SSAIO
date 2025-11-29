"use client"

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useStoreBuilder } from "../StoreBuilderContext";

export default function GeneralSettings() {
    const { config, updateConfig } = useStoreBuilder();

    if (!config) return null;

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label>Descripción</Label>
                <Textarea
                    value={config.description || ''}
                    onChange={(e) => updateConfig({ description: e.target.value })}
                    placeholder="Descripción de la tienda..."
                />
            </div>

            <div className="space-y-2">
                <Label>Color Primario</Label>
                <div className="flex gap-2">
                    <Input
                        type="color"
                        className="w-12 h-10 p-1"
                        value={config.primary_color || '#000000'}
                        onChange={(e) => updateConfig({ primary_color: e.target.value })}
                    />
                    <Input
                        value={config.primary_color || ''}
                        onChange={(e) => updateConfig({ primary_color: e.target.value })}
                        placeholder="#000000"
                    />
                </div>
            </div>

            <div className="space-y-2">
                <Label>Color Secundario</Label>
                <div className="flex gap-2">
                    <Input
                        type="color"
                        className="w-12 h-10 p-1"
                        value={config.secondary_color || '#ffffff'}
                        onChange={(e) => updateConfig({ secondary_color: e.target.value })}
                    />
                    <Input
                        value={config.secondary_color || ''}
                        onChange={(e) => updateConfig({ secondary_color: e.target.value })}
                        placeholder="#ffffff"
                    />
                </div>
            </div>
        </div>
    );
}

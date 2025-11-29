"use client"

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useStoreBuilder } from "../StoreBuilderContext";

export default function HeaderSettings() {
    const { config, updateConfig } = useStoreBuilder();

    if (!config) return null;

    const headerSettings = config.header_settings || {
        top_bar_enabled: false,
        top_bar_text: '',
        top_bar_color: '#ffffff',
        top_bar_bg: '#000000'
    };

    const updateHeader = (updates: Partial<typeof headerSettings>) => {
        updateConfig({
            header_settings: { ...headerSettings, ...updates }
        });
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <Label>Barra Superior (Top Bar)</Label>
                <Switch
                    checked={headerSettings.top_bar_enabled}
                    onCheckedChange={(checked) => updateHeader({ top_bar_enabled: checked })}
                />
            </div>

            {headerSettings.top_bar_enabled && (
                <>
                    <div className="space-y-2">
                        <Label>Texto del Anuncio</Label>
                        <Input
                            value={headerSettings.top_bar_text}
                            onChange={(e) => updateHeader({ top_bar_text: e.target.value })}
                            placeholder="Ej: Envío gratis en compras sobre $50.000"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Color Texto</Label>
                            <div className="flex gap-2">
                                <Input
                                    type="color"
                                    className="w-8 h-8 p-0 border-0"
                                    value={headerSettings.top_bar_color}
                                    onChange={(e) => updateHeader({ top_bar_color: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Color Fondo</Label>
                            <div className="flex gap-2">
                                <Input
                                    type="color"
                                    className="w-8 h-8 p-0 border-0"
                                    value={headerSettings.top_bar_bg}
                                    onChange={(e) => updateHeader({ top_bar_bg: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

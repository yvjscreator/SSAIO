"use client"

import { useStoreBuilder } from "./StoreBuilderContext";
import { StoreThemeProvider } from "@/components/store/StoreThemeProvider";
import { StoreLayoutContent } from "@/app/(store)/layout";
import StorePage from "@/app/(store)/page";
import { Card } from "@/components/ui/card";

export default function PreviewCanvas() {
    const { config } = useStoreBuilder();

    if (!config) return null;

    return (
        <Card className="flex-1 overflow-hidden border-0 shadow-xl bg-background h-full relative">
            <div className="absolute inset-0 overflow-y-auto">
                {/* We wrap the store components in the ThemeProvider with our local config */}
                <StoreThemeProvider initialConfig={config}>
                    <StoreLayoutContent>
                        <StorePage />
                    </StoreLayoutContent>
                </StoreThemeProvider>
            </div>
        </Card>
    );
}

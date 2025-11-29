"use client"

import { useStoreBuilder } from "./StoreBuilderContext";
import { Loader2 } from "lucide-react";
import StoreSidebar from "./StoreSidebar";
import PreviewCanvas from "./PreviewCanvas";

export default function StoreBuilder() {
    const { loading } = useStoreBuilder();

    if (loading) {
        return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
    }

    return (
        <div className="flex h-[calc(100vh-100px)] overflow-hidden border rounded-lg bg-background shadow-sm">
            {/* Sidebar Tools */}
            <div className="w-80 border-r bg-muted/10 flex flex-col">
                <StoreSidebar />
            </div>

            {/* Main Canvas */}
            <div className="flex-1 bg-muted/30 p-8 overflow-hidden flex flex-col">
                <PreviewCanvas />
            </div>
        </div>
    );
}

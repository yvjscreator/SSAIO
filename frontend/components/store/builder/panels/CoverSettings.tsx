"use client"

import { Button } from "@/components/ui/button";
import { useStoreBuilder } from "../StoreBuilderContext";
import { Plus } from "lucide-react";
import SectionList from "../SectionList";

export default function CoverSettings() {
    const { addSection } = useStoreBuilder();

    return (
        <div className="space-y-4">
            <SectionList />

            <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" onClick={() => addSection('MOSAIC')}>
                    <Plus className="mr-2 h-4 w-4" /> Mosaico
                </Button>
                <Button variant="outline" size="sm" onClick={() => addSection('TESTIMONIALS')}>
                    <Plus className="mr-2 h-4 w-4" /> Testimonios
                </Button>
                <Button variant="outline" size="sm" onClick={() => addSection('BRANDS')}>
                    <Plus className="mr-2 h-4 w-4" /> Marcas
                </Button>
                <Button variant="outline" size="sm" onClick={() => addSection('PRODUCT_GRID')}>
                    <Plus className="mr-2 h-4 w-4" /> Productos
                </Button>
            </div>
        </div>
    );
}

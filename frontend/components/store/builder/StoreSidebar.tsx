"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Save, Monitor, Smartphone } from "lucide-react";
import { useStoreBuilder } from "./StoreBuilderContext";
import GeneralSettings from "./panels/GeneralSettings";
import HeaderSettings from "./panels/HeaderSettings";
import CoverSettings from "./panels/CoverSettings";
import ProductSettings from "./panels/ProductSettings";
import FooterSettings from "./panels/FooterSettings";

export default function StoreSidebar() {
    const { saveConfig, saving } = useStoreBuilder();

    return (
        <div className="flex flex-col h-full">
            <div className="p-4 border-b flex items-center justify-between bg-background">
                <h2 className="font-semibold">Editor de Tienda</h2>
                <Button size="sm" onClick={saveConfig} disabled={saving}>
                    {saving ? <span className="animate-spin mr-2">⏳</span> : <Save className="h-4 w-4 mr-2" />}
                    Guardar
                </Button>
            </div>

            <ScrollArea className="flex-1">
                <div className="p-4">
                    <Accordion type="single" collapsible defaultValue="cover" className="w-full">

                        <AccordionItem value="general">
                            <AccordionTrigger>Configuración General</AccordionTrigger>
                            <AccordionContent>
                                <GeneralSettings />
                            </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="header">
                            <AccordionTrigger>Cabecera</AccordionTrigger>
                            <AccordionContent>
                                <HeaderSettings />
                            </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="cover">
                            <AccordionTrigger>Portada (Home)</AccordionTrigger>
                            <AccordionContent>
                                <CoverSettings />
                            </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="product">
                            <AccordionTrigger>Ficha de Producto</AccordionTrigger>
                            <AccordionContent>
                                <ProductSettings />
                            </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="footer">
                            <AccordionTrigger>Pie de Página</AccordionTrigger>
                            <AccordionContent>
                                <FooterSettings />
                            </AccordionContent>
                        </AccordionItem>

                    </Accordion>
                </div>
            </ScrollArea>
        </div>
    );
}

"use client"

import { StoreThemeProvider, useStoreTheme } from "@/components/store/StoreThemeProvider"
import TopMenu from "@/components/store/TopMenu"
import SideMenu from "@/components/store/SideMenu"
import { Loader2 } from "lucide-react"

export function StoreLayoutContent({ children }: { children: React.ReactNode }) {
    const { config, loading } = useStoreTheme()

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        )
    }

    if (!config) {
        return <div>Error loading store configuration</div>
    }

    return (
        <div className="min-h-screen bg-background flex flex-col md:flex-row">
            {config.layout_menu === 'SIDE' ? (
                <SideMenu />
            ) : (
                <TopMenu />
            )}

            <div className="flex-1 flex flex-col">
                {config.layout_menu === 'SIDE' && (
                    <div className="md:hidden">
                        <TopMenu />
                    </div>
                )}
                <main className="flex-1">
                    {children}
                </main>
                <footer className="py-6 md:px-8 md:py-0 border-t">
                    <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
                        <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
                            © {new Date().getFullYear()} {config.name}. All rights reserved.
                        </p>
                    </div>
                </footer>
            </div>
        </div>
    )
}

export default function StoreLayout({ children }: { children: React.ReactNode }) {
    return (
        <StoreThemeProvider>
            <StoreLayoutContent>
                {children}
            </StoreLayoutContent>
        </StoreThemeProvider>
    )
}

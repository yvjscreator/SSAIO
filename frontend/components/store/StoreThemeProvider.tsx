"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { StoreConfig } from "@/types/store"
import api from "@/lib/api"
import { Loader2 } from "lucide-react"

interface StoreThemeContextType {
    config: StoreConfig | null
    loading: boolean
}

const StoreThemeContext = createContext<StoreThemeContextType>({
    config: null,
    loading: true
})

export const useStoreTheme = () => useContext(StoreThemeContext)

export function StoreThemeProvider({ children, initialConfig }: { children: React.ReactNode, initialConfig?: StoreConfig | null }) {
    const [config, setConfig] = useState<StoreConfig | null>(initialConfig || null)
    const [loading, setLoading] = useState(!initialConfig)

    useEffect(() => {
        if (!initialConfig) {
            fetchConfig()
        } else {
            setConfig(initialConfig)
            setLoading(false)
            // Apply colors immediately for preview
            if (initialConfig.primary_color) {
                document.documentElement.style.setProperty('--primary', hexToHsl(initialConfig.primary_color))
            }
        }
    }, [initialConfig])

    const fetchConfig = async () => {
        try {
            // Public endpoint, no auth needed usually, but api instance might have interceptors
            // Ensure we handle public access correctly.
            const res = await api.get('/store/config/')
            setConfig(res.data)

            // Apply CSS Variables for colors
            if (res.data.primary_color) {
                document.documentElement.style.setProperty('--primary', hexToHsl(res.data.primary_color))
            }
            // We might want to set secondary or other colors too

        } catch (error) {
            console.error("Failed to load store config", error)
        } finally {
            setLoading(false)
        }
    }

    // Helper to convert Hex to HSL for Tailwind (if using HSL variables)
    // Assuming Tailwind config uses <alpha-value> with HSL variables
    const hexToHsl = (hex: string) => {
        let c = hex.substring(1).split('');
        if (c.length == 3) {
            c = [c[0], c[0], c[1], c[1], c[2], c[2]];
        }
        let r = parseInt(c[0] + c[1], 16);
        let g = parseInt(c[2] + c[3], 16);
        let b = parseInt(c[4] + c[5], 16);

        r /= 255;
        g /= 255;
        b /= 255;

        let cmin = Math.min(r, g, b),
            cmax = Math.max(r, g, b),
            delta = cmax - cmin,
            h = 0,
            s = 0,
            l = 0;

        if (delta == 0)
            h = 0;
        else if (cmax == r)
            h = ((g - b) / delta) % 6;
        else if (cmax == g)
            h = (b - r) / delta + 2;
        else
            h = (r - g) / delta + 4;

        h = Math.round(h * 60);

        if (h < 0) h += 360;

        l = (cmax + cmin) / 2;

        s = delta == 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));

        s = +(s * 100).toFixed(1);
        l = +(l * 100).toFixed(1);

        return `${h} ${s}% ${l}%`;
    }

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <StoreThemeContext.Provider value={{ config, loading }}>
            {children}
        </StoreThemeContext.Provider>
    )
}

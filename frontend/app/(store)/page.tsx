"use client"

import { useStoreTheme } from "@/components/store/StoreThemeProvider"
import HomeGrid from "@/components/store/HomeGrid"
import HomeSlider from "@/components/store/HomeSlider"

export default function StorePage() {
    const { config } = useStoreTheme()

    if (!config) return null

    return (
        <div className="flex flex-col gap-8 pb-8">
            {config.layout_home === 'SLIDER' && <HomeSlider />}

            {config.sections && config.sections.length > 0 ? (
                config.sections.map((section, index) => (
                    <div key={index} className="container">
                        <h2 className="text-2xl font-bold mb-4">{section.title}</h2>
                        {/* Pass params to HomeGrid to filter by category/collection if needed */}
                        <HomeGrid />
                    </div>
                ))
            ) : (
                <HomeGrid />
            )}
        </div>
    )
}

"use client"

import { useStoreTheme } from "./StoreThemeProvider"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import HomeGrid from "./HomeGrid"

export default function HomeSlider() {
    const { config } = useStoreTheme()

    return (
        <div className="flex flex-col gap-8">
            {/* Hero Slider */}
            {config?.banners && config.banners.length > 0 ? (
                <div className="w-full bg-muted">
                    <Carousel className="w-full max-w-screen-2xl mx-auto">
                        <CarouselContent>
                            {config.banners.map((banner, index) => (
                                <CarouselItem key={index}>
                                    <div className="relative aspect-[21/9] w-full overflow-hidden">
                                        <img
                                            src={banner}
                                            alt={`Banner ${index + 1}`}
                                            className="object-cover w-full h-full"
                                        />
                                    </div>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        <CarouselPrevious className="left-4" />
                        <CarouselNext className="right-4" />
                    </Carousel>
                </div>
            ) : (
                <div className="w-full py-20 bg-primary/10 text-center">
                    <h1 className="text-4xl font-bold text-primary">Bienvenido a {config?.name}</h1>
                    <p className="mt-4 text-lg text-muted-foreground">Descubre nuestros productos</p>
                </div>
            )}

            {/* Products Grid below slider */}
            <HomeGrid />
        </div>
    )
}

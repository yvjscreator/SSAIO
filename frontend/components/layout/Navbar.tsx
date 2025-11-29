"use client"

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/store/cart';
import { Sheet, SheetTrigger, SheetContent } from '@/components/ui/sheet';
import CartSheet from '@/components/cart/CartSheet';

import { useConfigStore } from '@/store/config';
import Image from 'next/image';

export default function Navbar() {
    const items = useCart((state) => state.items);
    const config = useConfigStore((state) => state.config);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);

    return (
        <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                <Link href="/" className="flex items-center gap-2 text-2xl font-bold tracking-tight">
                    {config?.logo ? (
                        <div className="relative h-8 w-8 overflow-hidden rounded-md">
                            <Image
                                src={config.logo}
                                alt={config.name || 'Store Logo'}
                                fill
                                className="object-cover"
                            />
                        </div>
                    ) : null}
                    {config?.name || 'SSAIO Store'}
                </Link>

                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="outline" size="icon" className="relative">
                            <ShoppingCart className="h-5 w-5" />
                            {isMounted && itemCount > 0 && (
                                <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-primary text-xs text-primary-foreground flex items-center justify-center animate-in zoom-in">
                                    {itemCount}
                                </span>
                            )}
                        </Button>
                    </SheetTrigger>
                    <SheetContent>
                        <CartSheet />
                    </SheetContent>
                </Sheet>
            </div>
        </nav>
    );
}

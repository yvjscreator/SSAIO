"use client"

import { useCart } from '@/store/cart';
import { Button } from '@/components/ui/button';
import { Trash2, ShoppingCart } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SheetClose } from '@/components/ui/sheet';

export default function CartSheet() {
    const { items, removeItem, total } = useCart();

    return (
        <div className="flex flex-col h-full">
            <h2 className="text-lg font-semibold mb-4">Your Cart</h2>

            <div className="flex-1 overflow-y-auto -mx-6 px-6">
                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                        <ShoppingCart className="h-12 w-12 mb-4 opacity-20" />
                        <p>Your cart is empty</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {items.map((item) => (
                            <div key={item.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                                <div className="space-y-1">
                                    <p className="font-medium leading-none">{item.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {item.quantity} x ${item.price.toLocaleString()}
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => removeItem(item.id)}
                                    className="text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="border-t pt-4 mt-4 space-y-4">
                <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>${total().toLocaleString()}</span>
                </div>
                <SheetClose asChild>
                    <Button className="w-full" size="lg" disabled={items.length === 0} asChild>
                        <a href="/checkout">Proceed to Checkout</a>
                    </Button>
                </SheetClose>
            </div>
        </div>
    );
}

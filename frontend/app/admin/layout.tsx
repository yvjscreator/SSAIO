"use client"

import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
    LayoutDashboard,
    ShoppingCart,
    PlusCircle,
    History,
    Users,
    Warehouse,
    Package,
    Truck,
    Receipt,
    FileText,
    Settings,
    LogOut,
    Menu,
    ChevronDown,
    ChevronRight,
    Store,
    Contact,
    Monitor,
    FolderTree
} from "lucide-react";
import { useAuth } from '@/store/auth';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

type SidebarItem = {
    name: string;
    href?: string;
    icon: any;
    submenu?: { name: string; href: string; icon?: any }[];
};

const sidebarItems: SidebarItem[] = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Punto de Venta (POS)', href: '/pos', icon: Monitor },
    {
        name: 'Inventario',
        icon: Warehouse,
        submenu: [
            { name: 'Existencias', href: '/admin/inventory', icon: Package },
            { name: 'Productos', href: '/admin/inventory/products', icon: Package },
            { name: 'Categorías', href: '/admin/inventory/categories', icon: FolderTree },
            { name: 'Recepciones', href: '/admin/inventory/receptions', icon: Truck },
            { name: 'Movimientos', href: '/admin/inventory/movements', icon: History },
        ]
    },
    {
        name: 'Relaciones',
        icon: Users,
        submenu: [
            { name: 'Clientes', href: '/admin/relationships/customers', icon: Users },
            { name: 'Proveedores', href: '/admin/relationships/suppliers', icon: Contact },
        ]
    },
    {
        name: 'Tienda Online',
        icon: Store,
        submenu: [
            { name: 'Configuración', href: '/admin/store/config', icon: Settings },
            { name: 'Sliders', href: '/admin/store/sliders', icon: LayoutDashboard },
            { name: 'Menú', href: '/admin/store/navigation', icon: Menu },
            { name: 'Páginas', href: '/admin/store/pages', icon: FileText },
        ]
    },
    {
        name: 'Facturación',
        icon: Receipt,
        submenu: [
            { name: 'Documentos DTE', href: '/admin/sii/documents', icon: FileText },
            { name: 'Certificado Digital', href: '/admin/sii/certificate', icon: Settings },
        ]
    },
    {
        name: 'Configuración',
        icon: Settings,
        submenu: [
            { name: 'Usuarios', href: '/admin/settings/users', icon: Users },
            { name: 'General', href: '/admin/settings/general', icon: Settings },
        ]
    },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, logout } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [isMounted, setIsMounted] = useState(false);
    // State to track open submenus. Initialize based on current path could be added.
    const [openMenus, setOpenMenus] = useState<string[]>([]);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (isMounted && !isAuthenticated) {
            router.push('/auth/login');
        }
    }, [isMounted, isAuthenticated, router]);

    // Auto-expand menu based on current path
    useEffect(() => {
        if (isMounted) {
            const activeParent = sidebarItems.find(item =>
                item.submenu?.some(sub => sub.href === pathname)
            );
            if (activeParent && !openMenus.includes(activeParent.name)) {
                setOpenMenus(prev => [...prev, activeParent.name]);
            }
        }
    }, [pathname, isMounted]);

    const toggleMenu = (name: string) => {
        setOpenMenus(prev =>
            prev.includes(name)
                ? prev.filter(item => item !== name)
                : [...prev, name]
        );
    };

    if (!isMounted || !isAuthenticated) {
        return null;
    }

    const SidebarContent = () => (
        <div className="flex flex-col h-full bg-slate-900 text-white">
            <div className="p-6">
                <h1 className="text-xl font-bold">SSAIO Suite</h1>
                <p className="text-xs text-slate-400">Admin Console</p>
            </div>
            <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
                {sidebarItems.map((item) => {
                    const Icon = item.icon;

                    if (item.submenu) {
                        const isOpen = openMenus.includes(item.name);
                        const isActiveParent = item.submenu.some(sub => sub.href === pathname);

                        return (
                            <Collapsible
                                key={item.name}
                                open={isOpen}
                                onOpenChange={() => toggleMenu(item.name)}
                                className="space-y-1"
                            >
                                <CollapsibleTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        className={cn(
                                            "w-full justify-between px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800",
                                            isActiveParent && "text-white bg-slate-800"
                                        )}
                                    >
                                        <div className="flex items-center gap-3">
                                            <Icon className="h-5 w-5" />
                                            <span>{item.name}</span>
                                        </div>
                                        {isOpen ? (
                                            <ChevronDown className="h-4 w-4" />
                                        ) : (
                                            <ChevronRight className="h-4 w-4" />
                                        )}
                                    </Button>
                                </CollapsibleTrigger>
                                <CollapsibleContent className="pl-10 space-y-1">
                                    {item.submenu.map((subItem) => {
                                        const SubIcon = subItem.icon;
                                        const isSubActive = pathname === subItem.href;
                                        return (
                                            <Link
                                                key={subItem.href}
                                                href={subItem.href}
                                                className={cn(
                                                    "flex items-center gap-3 px-4 py-2 rounded-md text-sm transition-colors",
                                                    isSubActive
                                                        ? "bg-primary text-primary-foreground"
                                                        : "text-slate-400 hover:text-white hover:bg-slate-800"
                                                )}
                                            >
                                                {SubIcon && <SubIcon className="h-4 w-4" />}
                                                {subItem.name}
                                            </Link>
                                        );
                                    })}
                                </CollapsibleContent>
                            </Collapsible>
                        );
                    }

                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href!}
                            href={item.href!}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                                isActive
                                    ? "bg-primary text-primary-foreground"
                                    : "hover:bg-slate-800 text-slate-300"
                            )}
                        >
                            <Icon className="h-5 w-5" />
                            {item.name}
                        </Link>
                    );
                })}
            </nav >
            <div className="p-4 border-t border-slate-800">
                <Button
                    variant="ghost"
                    className="w-full justify-start text-slate-300 hover:text-white hover:bg-slate-800"
                    onClick={() => {
                        logout();
                        router.push('/auth/login');
                    }}
                >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                </Button>
            </div>
        </div >
    );

    return (
        <div className="min-h-screen flex bg-gray-100 dark:bg-gray-900">
            {/* Desktop Sidebar */}
            <aside className="hidden md:block w-64 flex-shrink-0">
                <SidebarContent />
            </aside>

            {/* Mobile Header & Content */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="md:hidden bg-white dark:bg-slate-950 border-b p-4 flex items-center">
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <Menu className="h-6 w-6" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="p-0 w-64 border-r-0">
                            <SidebarContent />
                        </SheetContent>
                    </Sheet>
                    <span className="ml-4 font-bold">SSAIO Suite</span>
                </header>

                <main className="flex-1 p-6 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}

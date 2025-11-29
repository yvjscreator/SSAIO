export type LayoutHome = 'GRID' | 'SLIDER_HERO' | 'MINIMAL';
export type LayoutMenu = 'TOP' | 'SIDE';
export type LayoutProduct = 'CLASSIC' | 'MODERN' | 'MINIMAL' | 'GALLERY';

export interface StoreConfig {
    id?: number;
    tenant?: number;
    name?: string;

    // Layout
    layout_home: LayoutHome;
    layout_menu: LayoutMenu;
    layout_product: LayoutProduct;

    // Contact
    description: string;
    email: string;
    phone: string;
    address: string;

    // Social
    social_facebook: string;
    social_instagram: string;
    social_whatsapp: string;
    social_tiktok: string;

    // Branding
    primary_color: string;
    secondary_color: string;

    // Content (JSON Fields)
    banners: any[];
    sections: StoreSection[];
    menu: any[];

    header_settings?: {
        top_bar_enabled: boolean;
        top_bar_text: string;
        top_bar_color: string;
        top_bar_bg: string;
    };
}

export interface StoreSection {
    id: string;
    type: 'SLIDER' | 'FEATURED' | 'MOSAIC' | 'TESTIMONIALS' | 'BRANDS' | 'PRODUCT_GRID';
    title?: string;
    enabled: boolean;
    data?: any;
}

import { Product } from './index';

export interface AdminProduct extends Product {
    cost_last_purchase: number;
    cost_average: number;
    is_active: boolean;
    is_published: boolean;
    sku: string;
    low_stock_threshold: number;
    units_per_box: number;
    category: number | null;
    cost_method: string;
    price_locked: boolean;
    locked_reason: string;
    barcode?: string;
    tax?: number | null;
}

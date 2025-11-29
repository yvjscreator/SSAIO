export interface Branch {
    id: number;
    name: string;
    code: string;
    address: string;
    city: string;
    phone: string;
    is_main: boolean;
    is_warehouse: boolean;
    is_active: boolean;
}

export interface Supplier {
    id: number;
    rut: string;
    name: string;
    contact_name: string;
    email: string;
    phone: string;
    is_active: boolean;
    payment_terms_days: number;
}

export interface Stock {
    id: number;
    product: number; // ID
    product_name: string;
    product_sku: string;
    branch: number; // ID
    branch_name: string;
    quantity: number;
    last_updated: string;
}

export interface ReceptionLine {
    id: number;
    product: number;
    product_name: string;
    quantity: number;
    unit_cost: number;
    total: number;
}

export interface Reception {
    id: number;
    reception_number: string;
    branch: number;
    branch_name: string;
    supplier: number;
    supplier_name: string;
    status: 'DRAFT' | 'CONFIRMED' | 'CANCELLED';
    date: string;
    delivery_guide: string;
    supplier_invoice: string;
    notes: string;
    total_cost: number;
    lines: ReceptionLine[];
}

export interface StockMovement {
    id: number;
    created_at: string;
    product: number;
    product_name: string;
    product_sku: string;
    branch: number;
    branch_name: string;
    movement_type: 'IN_RECEPTION' | 'OUT_SALE' | 'IN_TRANSFER' | 'OUT_TRANSFER' | 'OUT_LOSS' | 'ADJUSTMENT';
    quantity: number;
    previous_stock: number;
    new_stock: number;
    reference_type: string;
    reference_id: number;
    notes: string;
    created_by_email: string;
}

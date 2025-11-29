export interface SaleLine {
    id: number;
    product_id: number;
    product_name: string;
    quantity: number;
    unit_price: number;
    total: number;
}

export interface Sale {
    id: number;
    sale_number: string;
    date: string;
    customer: number;
    customer_name: string;
    branch: number;
    branch_name: string;
    status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
    subtotal: number;
    tax_amount: number;
    total: number;
    payment_method: string;
    notes: string;
    created_by_name: string;
    lines: SaleLine[];
}

export interface Customer {
    id: number
    name: string
    tax_id: string
    email: string
    phone: string
    address: string
    city: string
    is_active: boolean
}

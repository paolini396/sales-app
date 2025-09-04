export interface Product {
    id: string
    name: string
    description?: string | null
    price: number
    stock: number
    category: string
    barcode?: string | null
    createdAt: Date
    updatedAt: Date
}

export interface Customer {
    id: string
    name: string
    email?: string
    phone?: string
    address?: string
    cpf?: string
    createdAt: Date
    updatedAt: Date
}

export interface Sale {
    id: string
    total: number
    discount: number
    finalTotal: number
    paymentMethod: string
    status: string
    createdAt: Date
    updatedAt: Date
    customerId?: string
    customer?: Customer
    items: SaleItem[]
}

export interface SaleItem {
    id: string
    quantity: number
    unitPrice: number
    subtotal: number
    saleId: string
    productId: string
    product: Product
}

export interface CreateSaleRequest {
    customerId?: string
    items: {
        productId: string
        quantity: number
    }[]
    discount?: number
    paymentMethod: string
}
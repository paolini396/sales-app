import { Product } from "@/types";

export interface IProductRepository {
    list(): Promise<Product[]>
    create(data: Omit<Product, | 'id' | 'createdAt' | 'updatedAt'>): Promise<Product>
}


import { Product } from '@prisma/client';
import { prisma, } from '@/lib/prisma';
import { BaseRepository } from '@/app/api/repositories/prisma/base/base-repository';

export class ProductRepository extends BaseRepository<
    Product
> {
    constructor() {
        super(prisma, prisma.product);
    }

    async list(): Promise<Product[]> {
        return this.findMany({
            orderBy: { createdAt: 'desc' }
        });
    }

    async create(data: Omit<Product, | 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
        return await this.create(data);
    }
}

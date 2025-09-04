import { Product } from "@/types";
import { ProductRepository } from "@/app/api/repositories/products/product-repository";
import { IProductService } from "./product-service.types";
import { ResponseDataDto } from "../../DTOs/response-data.dto";

export class ProductService implements IProductService {

    private readonly productRepository: ProductRepository

    constructor() {
        this.productRepository = new ProductRepository()
    }

    async list(page: number, limit: number): Promise<ResponseDataDto<Product>> {

        const products: Product[] = await this.productRepository.list()
        const parsedProducts: ResponseDataDto<Product> = this.productRepository.handleParsedData(products, page, limit)

        return parsedProducts
    }

    async create(data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {

        const parsedData = {
            ...data,
            description: data.description ?? null,
            barcode: data.barcode ?? null
        }

        return await this.productRepository.create(parsedData)
    }

}
import { Product } from "@/types";
import { ResponseDataDto } from "../../DTOs/response-data.dto";

export interface IProductService {
    list(page: number, limit: number): Promise<ResponseDataDto<Product>>
    create(data: Product): Promise<Product>
}


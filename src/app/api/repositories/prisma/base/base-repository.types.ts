import { ResponseDataDto } from "@/app/api/DTOs/response-data.dto";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface IBaseRepository<T> {
    findById(id: string): Promise<T | null>;
    findMany(options?: FindManyOptions): Promise<T[]>;
    create(data: T): Promise<T>;
    update(id: string, data: T): Promise<T>;
    delete(id: string): Promise<T>;
    count(where?: any): Promise<number>;
    handleParsedData(data: T[], page: number, limit: number): ResponseDataDto<T>;
}

export interface FindManyOptions {
    where?: any;
    orderBy?: any;
    skip?: number;
    take?: number;
    include?: any;
    select?: any;
}
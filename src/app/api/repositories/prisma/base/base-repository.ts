/* eslint-disable @typescript-eslint/no-explicit-any */
import { PrismaClient } from '@prisma/client';
import { IBaseRepository, FindManyOptions } from '@/app/api/repositories/prisma/base/base-repository.types';
import { ResponseDataDto } from '@/app/api/DTOs/response-data.dto';

export abstract class BaseRepository<T>
    implements IBaseRepository<T> {

    protected prisma: PrismaClient;
    protected model: any;

    constructor(prisma: PrismaClient, model: any) {
        this.prisma = prisma;
        this.model = model;
    }

    async findById(id: string): Promise<T | null> {
        try {
            return await this.model.findUnique({
                where: { id }
            });
        } catch (error) {
            throw new Error(`Erro ao buscar registro por ID: ${error}`);
        }
    }

    async findMany(options: FindManyOptions = {}): Promise<T[]> {
        try {

            return await this.model.findMany({ ...options });

        } catch (error) {
            throw new Error(`Erro ao buscar registros: ${error}`);
        }
    }

    async create(data: T): Promise<T> {
        try {
            return await this.model.create({
                data
            });
        } catch (error) {
            throw new Error(`Erro ao criar registro: ${error}`);
        }
    }

    async update(id: string, data: T): Promise<T> {
        try {
            return await this.model.update({
                where: { id },
                data
            });
        } catch (error) {
            throw new Error(`Erro ao atualizar registro: ${error}`);
        }
    }

    async delete(id: string): Promise<T> {
        try {
            return await this.model.delete({
                where: { id }
            });
        } catch (error) {
            throw new Error(`Erro ao deletar registro: ${error}`);
        }
    }

    async count(where?: any): Promise<number> {
        try {
            return await this.model.count({
                where
            });
        } catch (error) {
            throw new Error(`Erro ao contar registros: ${error}`);
        }
    }

    // Método para busca com paginação
    async findManyWithPagination(
        page: number = 1,
        limit: number = 10,
        options: Omit<FindManyOptions, 'skip' | 'take'> = {}
    ) {
        try {
            const skip = (page - 1) * limit;
            const [data, total] = await Promise.all([
                this.findMany({ ...options, skip, take: limit }),
                this.count(options.where)
            ]);

            return {
                data,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit)
                }
            };
        } catch (error) {
            throw new Error(`Erro na paginação: ${error}`);
        }
    }

    // Método para busca por múltiplos IDs
    async findByIds(ids: string[]): Promise<T[]> {
        try {
            return await this.model.findMany({
                where: {
                    id: {
                        in: ids
                    }
                }
            });
        } catch (error) {
            throw new Error(`Erro ao buscar por IDs: ${error}`);
        }
    }

    // Método para verificar se existe
    async exists(id: string): Promise<boolean> {
        try {
            const count = await this.model.count({
                where: { id }
            });
            return count > 0;
        } catch (error) {
            throw new Error(`Erro ao verificar existência: ${error}`);
        }
    }

    handleParsedData<T>(data: T[], page: number, limit: number): ResponseDataDto<T> {
        try {
            const offset = (page - 1) * limit;
            const totalItems = data.length;
            const totalPages = Math.ceil(totalItems / limit);
            const paginatedData = data.slice(offset, offset + limit);

            return {
                data: paginatedData,
                pagination: {
                    currentPage: page,
                    totalPages,
                    totalItems,
                    itemsPerPage: limit,
                    hasNextPage: page < totalPages,
                    hasPreviousPage: page > 1
                }
            }

        } catch (error) {
            throw new Error(`Erro ao montar dados para retornar: ${error}`);
        }
    }
}
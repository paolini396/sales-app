import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { ResponseDataDto } from '../DTOs/response-data.dto'

import { ProductService } from '@/app/api/services/products/product-service'
import { Product } from '@/types'

const productService = new ProductService()

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const page = searchParams.get('page')
        const limit = searchParams.get('limit')

        const parsedPage = page ? Number(page) : 1
        const parsedLimit = limit ? Number(limit) : 5

        const responseData: ResponseDataDto<Product> = await productService.list(parsedPage, parsedLimit)

        return NextResponse.json(responseData)

    } catch (error) {
        return NextResponse.json(
            { error: 'Erro ao buscar produtos' },
            { status: 500 }
        )
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()


        /* const product = await prisma.product.create({
            data: {
                name: body.name,
                description: body.description,
                price: parseFloat(body.price),
                stock: parseInt(body.stock),
                category: body.category,
                barcode: body.barcode,
            }
        }) */


        const product = await productService.create({
            name: body.name,
            description: body.description,
            price: parseFloat(body.price),
            stock: parseInt(body.stock),
            category: body.category,
            barcode: body.barcode,
        })
        return NextResponse.json(product)
    } catch (error) {
        return NextResponse.json(
            { error: 'Erro ao criar produto' },
            { status: 500 }
        )
    }
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json()
        const product = await prisma.product.update({
            where: { id: body.id },
            data: {
                name: body.name,
                description: body.description,
                price: parseFloat(body.price),
                stock: parseInt(body.stock),
                category: body.category,
                barcode: body.barcode,
            }
        })
        return NextResponse.json(product)
    } catch (error) {
        return NextResponse.json(
            { error: 'Erro ao atualizar produto' },
            { status: 500 }
        )
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id')

        if (!id) {
            return NextResponse.json(
                { error: 'ID do produto é obrigatório' },
                { status: 400 }
            )
        }

        await prisma.product.delete({
            where: { id }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        return NextResponse.json(
            { error: 'Erro ao deletar produto' },
            { status: 500 }
        )
    }
}
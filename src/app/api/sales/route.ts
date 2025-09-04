import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { CreateSaleRequest } from '@/types'

export async function GET() {
    try {
        const sales = await prisma.sale.findMany({
            include: {
                customer: true,
                items: {
                    include: {
                        product: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        })
        return NextResponse.json(sales)
    } catch (error) {
        return NextResponse.json(
            { error: 'Erro ao buscar vendas' },
            { status: 500 }
        )
    }
}

export async function POST(request: NextRequest) {
    try {
        const body: CreateSaleRequest = await request.json()

        // Buscar produtos para calcular preços
        const productIds = body.items.map(item => item.productId)
        const products = await prisma.product.findMany({
            where: { id: { in: productIds } }
        })

        // Calcular totais
        let total = 0
        const saleItems = body.items.map(item => {
            const product = products.find(p => p.id === item.productId)
            if (!product) {
                throw new Error(`Produto não encontrado: ${item.productId}`)
            }

            const subtotal = product.price * item.quantity
            total += subtotal

            return {
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: product.price,
                subtotal
            }
        })

        const discount = body.discount || 0
        const finalTotal = total - discount

        // Criar venda com itens
        const sale = await prisma.sale.create({
            data: {
                total,
                discount,
                finalTotal,
                paymentMethod: body.paymentMethod,
                customerId: body.customerId,
                items: {
                    create: saleItems
                }
            },
            include: {
                customer: true,
                items: {
                    include: {
                        product: true
                    }
                }
            }
        })

        // Atualizar estoque
        for (const item of body.items) {
            await prisma.product.update({
                where: { id: item.productId },
                data: {
                    stock: {
                        decrement: item.quantity
                    }
                }
            })
        }

        return NextResponse.json(sale)
    } catch (error) {
        console.error('Erro ao criar venda:', error)
        return NextResponse.json(
            { error: 'Erro ao criar venda' },
            { status: 500 }
        )
    }
}
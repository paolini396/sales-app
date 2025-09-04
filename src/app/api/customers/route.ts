import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
    try {
        const customers = await prisma.customer.findMany({
            orderBy: { createdAt: 'desc' }
        })
        return NextResponse.json(customers)
    } catch (error) {
        return NextResponse.json(
            { error: 'Erro ao buscar clientes' },
            { status: 500 }
        )
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const customer = await prisma.customer.create({
            data: {
                name: body.name,
                email: body.email,
                phone: body.phone,
                address: body.address,
                cpf: body.cpf,
            }
        })
        return NextResponse.json(customer)
    } catch (error) {
        return NextResponse.json(
            { error: 'Erro ao criar cliente' },
            { status: 500 }
        )
    }
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json()
        const customer = await prisma.customer.update({
            where: { id: body.id },
            data: {
                name: body.name,
                email: body.email,
                phone: body.phone,
                address: body.address,
                cpf: body.cpf,
            }
        })
        return NextResponse.json(customer)
    } catch (error) {
        return NextResponse.json(
            { error: 'Erro ao atualizar cliente' },
            { status: 500 }
        )
    }
}
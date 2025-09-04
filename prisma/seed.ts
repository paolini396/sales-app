import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('🌱 Iniciando seed do banco de dados...')

    // Criar produtos de exemplo
    const products = await Promise.all([
        prisma.product.create({
            data: {
                name: 'Arroz Branco 5kg',
                description: 'Arroz branco tipo 1, pacote de 5kg',
                price: 25.90,
                stock: 50,
                category: 'Cereais',
                barcode: '7891234567890'
            }
        }),
        prisma.product.create({
            data: {
                name: 'Feijão Carioca 1kg',
                description: 'Feijão carioca tipo 1, pacote de 1kg',
                price: 8.50,
                stock: 30,
                category: 'Cereais',
                barcode: '7891234567891'
            }
        }),
        prisma.product.create({
            data: {
                name: 'Leite Integral 1L',
                description: 'Leite integral UHT 1 litro',
                price: 4.99,
                stock: 25,
                category: 'Laticínios',
                barcode: '7891234567892'
            }
        }),
        prisma.product.create({
            data: {
                name: 'Pão de Açúcar 500g',
                description: 'Pão de açúcar tradicional 500g',
                price: 3.50,
                stock: 20,
                category: 'Padaria',
                barcode: '7891234567893'
            }
        }),
        prisma.product.create({
            data: {
                name: 'Refrigerante Cola 2L',
                description: 'Refrigerante sabor cola 2 litros',
                price: 7.99,
                stock: 15,
                category: 'Bebidas',
                barcode: '7891234567894'
            }
        }),
        prisma.product.create({
            data: {
                name: 'Banana Nanica kg',
                description: 'Banana nanica fresca por kg',
                price: 5.99,
                stock: 40,
                category: 'Frutas',
                barcode: '7891234567895'
            }
        }),
        prisma.product.create({
            data: {
                name: 'Detergente Líquido 500ml',
                description: 'Detergente líquido neutro 500ml',
                price: 2.99,
                stock: 35,
                category: 'Limpeza',
                barcode: '7891234567896'
            }
        }),
        prisma.product.create({
            data: {
                name: 'Sabonete 90g',
                description: 'Sabonete hidratante 90g',
                price: 1.99,
                stock: 60,
                category: 'Higiene',
                barcode: '7891234567897'
            }
        })
    ])

    // Criar clientes de exemplo
    const customers = await Promise.all([
        prisma.customer.create({
            data: {
                name: 'João Silva',
                email: 'joao@email.com',
                phone: '(11) 99999-1234',
                address: 'Rua das Flores, 123 - Centro',
                cpf: '123.456.789-10'
            }
        }),
        prisma.customer.create({
            data: {
                name: 'Maria Santos',
                email: 'maria@email.com',
                phone: '(11) 99999-5678',
                address: 'Av. Principal, 456 - Jardim América',
                cpf: '987.654.321-00'
            }
        }),
        prisma.customer.create({
            data: {
                name: 'Pedro Oliveira',
                email: 'pedro@email.com',
                phone: '(11) 99999-9012',
                address: 'Rua Nova, 789 - Vila Nova',
                cpf: '456.789.123-45'
            }
        })
    ])

    // Criar algumas vendas de exemplo
    const sale1 = await prisma.sale.create({
        data: {
            total: 39.38,
            discount: 0,
            finalTotal: 39.38,
            paymentMethod: 'dinheiro',
            customerId: customers[0].id,
            items: {
                create: [
                    {
                        productId: products[0].id, // Arroz
                        quantity: 1,
                        unitPrice: 25.90,
                        subtotal: 25.90
                    },
                    {
                        productId: products[1].id, // Feijão
                        quantity: 1,
                        unitPrice: 8.50,
                        subtotal: 8.50
                    },
                    {
                        productId: products[2].id, // Leite
                        quantity: 1,
                        unitPrice: 4.99,
                        subtotal: 4.99
                    }
                ]
            }
        }
    })

    const sale2 = await prisma.sale.create({
        data: {
            total: 15.97,
            discount: 1.00,
            finalTotal: 14.97,
            paymentMethod: 'cartao_credito',
            customerId: customers[1].id,
            items: {
                create: [
                    {
                        productId: products[4].id, // Refrigerante
                        quantity: 2,
                        unitPrice: 7.99,
                        subtotal: 15.98
                    }
                ]
            }
        }
    })

    console.log('✅ Seed concluído com sucesso!')
    console.log(`📦 Criados ${products.length} produtos`)
    console.log(`👥 Criados ${customers.length} clientes`)
    console.log(`🛒 Criadas 2 vendas de exemplo`)
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error('❌ Erro durante o seed:', e)
        await prisma.$disconnect()
        process.exit(1)
    })
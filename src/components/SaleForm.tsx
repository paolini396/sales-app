'use client'
import { useState, useEffect } from 'react'
import { Product, Customer } from '@/types'
import { Plus, Trash2 } from 'lucide-react'

interface SaleFormProps {
    onSave: (sale: any) => void
    onCancel: () => void
}

interface SaleItem {
    productId: string
    product?: Product
    quantity: number
}

export default function SaleForm({ onSave, onCancel }: SaleFormProps) {
    const [products, setProducts] = useState<Product[]>([])
    const [customers, setCustomers] = useState<Customer[]>([])
    const [items, setItems] = useState<SaleItem[]>([{ productId: '', quantity: 1 }])
    const [customerId, setCustomerId] = useState('')
    const [discount, setDiscount] = useState(0)
    const [paymentMethod, setPaymentMethod] = useState('dinheiro')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            const [productsRes, customersRes] = await Promise.all([
                fetch('/api/products'),
                fetch('/api/customers')
            ])

            const [productsData, customersData] = await Promise.all([
                productsRes.json(),
                customersRes.json()
            ])

            setProducts(productsData)
            setCustomers(customersData)
        } catch (error) {
            console.error('Erro ao carregar dados:', error)
        } finally {
            setLoading(false)
        }
    }

    const addItem = () => {
        setItems([...items, { productId: '', quantity: 1 }])
    }

    const removeItem = (index: number) => {
        if (items.length > 1) {
            setItems(items.filter((_, i) => i !== index))
        }
    }

    const updateItem = (index: number, field: keyof SaleItem, value: any) => {
        const newItems = [...items]
        newItems[index] = { ...newItems[index], [field]: value }

        if (field === 'productId') {
            const product = products.find(p => p.id === value)
            newItems[index].product = product
        }

        setItems(newItems)
    }

    const calculateTotal = () => {
        const subtotal = items.reduce((sum, item) => {
            const product = products.find(p => p.id === item.productId)
            return sum + (product ? product.price * item.quantity : 0)
        }, 0)

        return {
            subtotal,
            discount,
            total: subtotal - discount
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        const validItems = items.filter(item => item.productId && item.quantity > 0)

        if (validItems.length === 0) {
            alert('Adicione pelo menos um item à venda')
            return
        }

        const saleData = {
            customerId: customerId || undefined,
            items: validItems.map(item => ({
                productId: item.productId,
                quantity: item.quantity
            })),
            discount,
            paymentMethod
        }

        onSave(saleData)
    }

    const totals = calculateTotal()

    if (loading) {
        return <div className="p-6">Carregando...</div>
    }

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                    <h2 className="text-lg font-semibold mb-4">Nova Venda</h2>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Cliente */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Cliente
                            </label>
                            <select
                                value={customerId}
                                onChange={(e) => setCustomerId(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Cliente Avulso</option>
                                {customers.map((customer) => (
                                    <option key={customer.id} value={customer.id}>
                                        {customer.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Items */}
                        <div>
                            <div className="flex justify-between items-center mb-3">
                                <label className="block text-sm font-medium text-gray-700">
                                    Itens da Venda
                                </label>
                                <button
                                    type="button"
                                    onClick={addItem}
                                    className="flex items-center gap-2 px-3 py-1 text-sm bg-green-600 text-white rounded-md hover:bg-green-700"
                                >
                                    <Plus className="w-4 h-4" />
                                    Adicionar Item
                                </button>
                            </div>

                            <div className="space-y-3">
                                {items.map((item, index) => (
                                    <div key={index} className="flex gap-3 items-end">
                                        <div className="flex-1">
                                            <label className="block text-xs text-gray-500 mb-1">
                                                Produto
                                            </label>
                                            <select
                                                required
                                                value={item.productId}
                                                onChange={(e) => updateItem(index, 'productId', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Selecione um produto</option>
                                                {products.filter(p => p.stock > 0).map((product) => (
                                                    <option key={product.id} value={product.id}>
                                                        {product.name} - R$ {product.price.toFixed(2)} (Estoque: {product.stock})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="w-24">
                                            <label className="block text-xs text-gray-500 mb-1">
                                                Qtd
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                max={item.product?.stock || 999}
                                                required
                                                value={item.quantity}
                                                onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>

                                        <div className="w-24">
                                            <label className="block text-xs text-gray-500 mb-1">
                                                Subtotal
                                            </label>
                                            <div className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-right">
                                                R$ {item.product ? (item.product.price * item.quantity).toFixed(2) : '0.00'}
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => removeItem(index)}
                                            disabled={items.length === 1}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Desconto e Método de Pagamento */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Desconto (R$)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max={totals.subtotal}
                                    value={discount}
                                    onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Método de Pagamento
                                </label>
                                <select
                                    required
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="dinheiro">Dinheiro</option>
                                    <option value="cartao_credito">Cartão de Crédito</option>
                                    <option value="cartao_debito">Cartão de Débito</option>
                                    <option value="pix">PIX</option>
                                    <option value="cheque">Cheque</option>
                                </select>
                            </div>
                        </div>

                        {/* Resumo */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h3 className="font-medium mb-2">Resumo da Venda</h3>
                            <div className="space-y-1 text-sm">
                                <div className="flex justify-between">
                                    <span>Subtotal:</span>
                                    <span>R$ {totals.subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Desconto:</span>
                                    <span>- R$ {totals.discount.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between font-semibold text-lg border-t pt-1">
                                    <span>Total:</span>
                                    <span>R$ {totals.total.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Ações */}
                        <div className="flex justify-end gap-3 pt-4">
                            <button
                                type="button"
                                onClick={onCancel}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                            >
                                Finalizar Venda
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}
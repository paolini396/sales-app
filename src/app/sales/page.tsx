'use client'
import { useState, useEffect } from 'react'
import { Sale } from '@/types'
import SaleForm from '@/components/SaleForm'
import { ShoppingCart, Plus, Eye, Calendar, CreditCard, User, DollarSign } from 'lucide-react'

export default function SalesPage() {
    const [sales, setSales] = useState<Sale[]>([])
    const [filteredSales, setFilteredSales] = useState<Sale[]>([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [selectedSale, setSelectedSale] = useState<Sale | null>(null)
    const [filterDate, setFilterDate] = useState('')
    const [filterPayment, setFilterPayment] = useState('')

    useEffect(() => {
        fetchSales()
    }, [])

    useEffect(() => {
        filterSales()
    }, [sales, filterDate, filterPayment])

    const fetchSales = async () => {
        try {
            const response = await fetch('/api/sales')
            const data = await response.json()
            setSales(data)
        } catch (error) {
            console.error('Erro ao carregar vendas:', error)
        } finally {
            setLoading(false)
        }
    }

    const filterSales = () => {
        let filtered = sales

        if (filterDate) {
            filtered = filtered.filter(sale => {
                const saleDate = new Date(sale.createdAt).toISOString().split('T')[0]
                return saleDate === filterDate
            })
        }

        if (filterPayment) {
            filtered = filtered.filter(sale => sale.paymentMethod === filterPayment)
        }

        setFilteredSales(filtered)
    }

    const handleSave = async (saleData: any) => {
        try {
            const response = await fetch('/api/sales', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(saleData),
            })

            if (response.ok) {
                fetchSales()
                setShowForm(false)
            } else {
                const error = await response.json()
                alert(`Erro: ${error.error}`)
            }
        } catch (error) {
            console.error('Erro ao criar venda:', error)
            alert('Erro ao criar venda')
        }
    }

    const paymentMethods = [
        { value: 'dinheiro', label: 'Dinheiro' },
        { value: 'cartao_credito', label: 'Cartão de Crédito' },
        { value: 'cartao_debito', label: 'Cartão de Débito' },
        { value: 'pix', label: 'PIX' },
        { value: 'cheque', label: 'Cheque' }
    ]

    const getPaymentMethodLabel = (method: string) => {
        return paymentMethods.find(pm => pm.value === method)?.label || method
    }

    if (loading) {
        return <div className="p-6">Carregando...</div>
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Vendas</h1>
                <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                    <Plus className="w-4 h-4" />
                    Nova Venda
                </button>
            </div>

            {/* Filtros */}
            <div className="bg-white p-4 rounded-lg shadow mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Data
                        </label>
                        <input
                            type="date"
                            value={filterDate}
                            onChange={(e) => setFilterDate(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Método de Pagamento
                        </label>
                        <select
                            value={filterPayment}
                            onChange={(e) => setFilterPayment(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Todos os métodos</option>
                            {paymentMethods.map((method) => (
                                <option key={method.value} value={method.value}>
                                    {method.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Resumo */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-lg shadow p-4">
                    <div className="flex items-center">
                        <ShoppingCart className="h-8 w-8 text-blue-600" />
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500">Total de Vendas</p>
                            <p className="text-2xl font-semibold text-gray-900">
                                {filteredSales.length}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-4">
                    <div className="flex items-center">
                        <DollarSign className="h-8 w-8 text-green-600" />
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500">Receita Total</p>
                            <p className="text-2xl font-semibold text-gray-900">
                                R$ {filteredSales.reduce((sum, sale) => sum + sale.finalTotal, 0).toFixed(2)}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-4">
                    <div className="flex items-center">
                        <Calendar className="h-8 w-8 text-purple-600" />
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500">Ticket Médio</p>
                            <p className="text-2xl font-semibold text-gray-900">
                                R$ {filteredSales.length > 0
                                    ? (filteredSales.reduce((sum, sale) => sum + sale.finalTotal, 0) / filteredSales.length).toFixed(2)
                                    : '0.00'
                                }
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Lista de Vendas */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                {filteredSales.length === 0 ? (
                    <div className="p-8 text-center">
                        <ShoppingCart className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900">
                            Nenhuma venda encontrada
                        </h3>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Data/Hora
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Cliente
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Itens
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Total
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Pagamento
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Ações
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredSales.map((sale) => (
                                    <tr key={sale.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {new Date(sale.createdAt).toLocaleDateString('pt-BR')}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {new Date(sale.createdAt).toLocaleTimeString('pt-BR', {
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <User className="w-4 h-4 text-gray-400 mr-2" />
                                                <span className="text-sm text-gray-900">
                                                    {sale.customer?.name || 'Cliente Avulso'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {sale.items.length} {sale.items.length === 1 ? 'item' : 'itens'}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {sale.items.reduce((sum, item) => sum + item.quantity, 0)} unidades
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                R$ {sale.finalTotal.toFixed(2)}
                                            </div>
                                            {sale.discount > 0 && (
                                                <div className="text-sm text-gray-500">
                                                    Desc: R$ {sale.discount.toFixed(2)}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <CreditCard className="w-4 h-4 text-gray-400 mr-2" />
                                                <span className="text-sm text-gray-900">
                                                    {getPaymentMethodLabel(sale.paymentMethod)}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                {sale.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => setSelectedSale(sale)}
                                                className="text-blue-600 hover:text-blue-900"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Form Modal */}
            {showForm && (
                <SaleForm
                    onSave={handleSave}
                    onCancel={() => setShowForm(false)}
                />
            )}

            {/* Sale Details Modal */}
            {selectedSale && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-lg font-semibold">Detalhes da Venda</h2>
                                <button
                                    onClick={() => setSelectedSale(null)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    ✕
                                </button>
                            </div>

                            {/* Sale Info */}
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div>
                                    <p className="text-sm text-gray-500">Data</p>
                                    <p className="font-medium">
                                        {new Date(selectedSale.createdAt).toLocaleString('pt-BR')}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Cliente</p>
                                    <p className="font-medium">
                                        {selectedSale.customer?.name || 'Cliente Avulso'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Método de Pagamento</p>
                                    <p className="font-medium">
                                        {getPaymentMethodLabel(selectedSale.paymentMethod)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Status</p>
                                    <p className="font-medium">{selectedSale.status}</p>
                                </div>
                            </div>

                            {/* Items */}
                            <div className="mb-6">
                                <h3 className="text-md font-medium mb-3">Itens</h3>
                                <div className="space-y-2">
                                    {selectedSale.items.map((item, index) => (
                                        <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                                            <div>
                                                <p className="font-medium">{item.product.name}</p>
                                                <p className="text-sm text-gray-500">
                                                    {item.quantity} × R$ {item.unitPrice.toFixed(2)}
                                                </p>
                                            </div>
                                            <p className="font-medium">
                                                R$ {item.subtotal.toFixed(2)}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Totals */}
                            <div className="border-t pt-4">
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span>Subtotal:</span>
                                        <span>R$ {selectedSale.total.toFixed(2)}</span>
                                    </div>
                                    {selectedSale.discount > 0 && (
                                        <div className="flex justify-between text-red-600">
                                            <span>Desconto:</span>
                                            <span>- R$ {selectedSale.discount.toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between font-semibold text-lg border-t pt-2">
                                        <span>Total:</span>
                                        <span>R$ {selectedSale.finalTotal.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
'use client'
import { useState, useEffect } from 'react'
import { Customer } from '@/types'
import CustomerForm from '@/components/CustomerForm'
import { Users, Plus, Edit2, Search, Mail, Phone, MapPin } from 'lucide-react'

export default function CustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>([])
    const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        fetchCustomers()
    }, [])

    useEffect(() => {
        filterCustomers()
    }, [customers, searchTerm])

    const fetchCustomers = async () => {
        try {
            const response = await fetch('/api/customers')
            const data = await response.json()
            setCustomers(data)
        } catch (error) {
            console.error('Erro ao carregar clientes:', error)
        } finally {
            setLoading(false)
        }
    }

    const filterCustomers = () => {
        if (!searchTerm) {
            setFilteredCustomers(customers)
            return
        }

        const filtered = customers.filter(customer =>
            customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customer.phone?.includes(searchTerm) ||
            customer.cpf?.includes(searchTerm)
        )

        setFilteredCustomers(filtered)
    }

    const handleSave = async (customerData: any) => {
        try {
            const url = '/api/customers'
            const method = customerData.id ? 'PUT' : 'POST'

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(customerData),
            })

            if (response.ok) {
                fetchCustomers()
                setShowForm(false)
                setEditingCustomer(null)
            }
        } catch (error) {
            console.error('Erro ao salvar cliente:', error)
        }
    }

    if (loading) {
        return <div className="p-6">Carregando...</div>
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
                <button
                    onClick={() => {
                        setEditingCustomer(null)
                        setShowForm(true)
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                    <Plus className="w-4 h-4" />
                    Novo Cliente
                </button>
            </div>

            {/* Busca */}
            <div className="bg-white p-4 rounded-lg shadow mb-6">
                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                        type="text"
                        placeholder="Buscar clientes..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </div>

            {/* Lista de Clientes */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                {filteredCustomers.length === 0 ? (
                    <div className="p-8 text-center">
                        <Users className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900">
                            Nenhum cliente encontrado
                        </h3>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                        {filteredCustomers.map((customer) => (
                            <div key={customer.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start mb-3">
                                    <h3 className="text-lg font-medium text-gray-900">
                                        {customer.name}
                                    </h3>
                                    <button
                                        onClick={() => {
                                            setEditingCustomer(customer)
                                            setShowForm(true)
                                        }}
                                        className="text-blue-600 hover:text-blue-900"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                </div>

                                <div className="space-y-2">
                                    {customer.email && (
                                        <div className="flex items-center text-sm text-gray-600">
                                            <Mail className="w-4 h-4 mr-2" />
                                            {customer.email}
                                        </div>
                                    )}

                                    {customer.phone && (
                                        <div className="flex items-center text-sm text-gray-600">
                                            <Phone className="w-4 h-4 mr-2" />
                                            {customer.phone}
                                        </div>
                                    )}

                                    {customer.address && (
                                        <div className="flex items-center text-sm text-gray-600">
                                            <MapPin className="w-4 h-4 mr-2" />
                                            {customer.address}
                                        </div>
                                    )}

                                    {customer.cpf && (
                                        <div className="text-sm text-gray-600">
                                            CPF: {customer.cpf}
                                        </div>
                                    )}
                                </div>

                                <div className="mt-3 pt-3 border-t border-gray-100">
                                    <p className="text-xs text-gray-500">
                                        Cliente desde: {new Date(customer.createdAt).toLocaleDateString('pt-BR')}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Form Modal */}
            {showForm && (
                <CustomerForm
                    customer={editingCustomer}
                    onSave={handleSave}
                    onCancel={() => {
                        setShowForm(false)
                        setEditingCustomer(null)
                    }}
                />
            )}
        </div>
    )
}
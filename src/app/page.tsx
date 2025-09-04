'use client'
import { useState, useEffect } from 'react'
import { Package, Users, ShoppingCart, DollarSign } from 'lucide-react'
import { Product, Sale } from '@/types'

interface DashboardStats {
  totalProducts: number
  totalCustomers: number
  totalSales: number
  totalRevenue: number
  recentSales: Sale[]
  lowStockProducts: Product[]
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // Buscar produtos
      const productsRes = await fetch('/api/products')
      const products = await productsRes.json()

      // Buscar clientes
      const customersRes = await fetch('/api/customers')
      const customers = await customersRes.json()

      // Buscar vendas
      const salesRes = await fetch('/api/sales')
      const sales = await salesRes.json()

      const totalRevenue = sales.reduce((sum: number, sale: Sale) => sum + sale.finalTotal, 0)
      const lowStockProducts = products.filter((p: Product) => p.stock <= 10)
      const recentSales = sales.slice(0, 5)

      setStats({
        totalProducts: products.length,
        totalCustomers: customers.length,
        totalSales: sales.length,
        totalRevenue,
        recentSales,
        lowStockProducts
      })
    } catch (error) {
      console.error('Erro ao carregar dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="p-6">Carregando...</div>
  }

  if (!stats) {
    return <div className="p-6">Erro ao carregar dados</div>
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Package className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Produtos</p>
              <p className="text-2xl font-semibold text-gray-900">
                {stats.totalProducts}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Clientes</p>
              <p className="text-2xl font-semibold text-gray-900">
                {stats.totalCustomers}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <ShoppingCart className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Vendas</p>
              <p className="text-2xl font-semibold text-gray-900">
                {stats.totalSales}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <DollarSign className="h-8 w-8 text-yellow-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Receita</p>
              <p className="text-2xl font-semibold text-gray-900">
                R$ {stats.totalRevenue.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Sales */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold text-gray-900">
              Vendas Recentes
            </h2>
          </div>
          <div className="p-6">
            {stats.recentSales.length === 0 ? (
              <p className="text-gray-700">Nenhuma venda encontrada</p>
            ) : (
              <div className="space-y-4">
                {stats.recentSales.map((sale: Sale) => (
                  <div key={sale.id} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium  text-gray-900">
                        {sale.customer?.name || 'Cliente Avulso'}
                      </p>
                      <p className="text-sm text-gray-700">
                        {new Date(sale.createdAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <span className="font-semibold text-green-600">
                      R$ {sale.finalTotal.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Low Stock Products */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold text-gray-900">
              Estoque Baixo
            </h2>
          </div>
          <div className="p-6">
            {stats.lowStockProducts.length === 0 ? (
              <p className="text-gray-500">Todos os produtos com estoque adequado</p>
            ) : (
              <div className="space-y-4">
                {stats.lowStockProducts.map((product: Product) => (
                  <div key={product.id} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-gray-500">{product.category}</p>
                    </div>
                    <span className="px-2 py-1 text-xs font-semibold text-red-800 bg-red-100 rounded-full">
                      {product.stock} unidades
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
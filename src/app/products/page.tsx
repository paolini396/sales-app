'use client'
import { useState, useEffect, ChangeEvent } from 'react'
import { Product } from '@/types'
import ProductForm from '@/components/ProductForm'
import { Plus, Edit2, Trash2, Search } from 'lucide-react'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { InputAdornment } from '@mui/material'
import FormControl from '@mui/material/FormControl'
import Select from '@mui/material/Select'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import IconButton from '@mui/material/IconButton'
import Skeleton from '@mui/material/Skeleton'
import Pagination from '@mui/material/Pagination'
import Stack from '@mui/material/Stack'
import { ResponseDataDto } from '../api/DTOs/response-data.dto'


export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([])
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [editingProduct, setEditingProduct] = useState<Product | null>(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('')
    const [page, setPage] = useState(1)
    const [totalPage, setTotalPage] = useState(1)
    const limitPage = 5

    const ArrayBase = Array.from({ length: 5 }, (_, i) => (i + 1).toString())

    useEffect(() => {
        fetchProducts(page, limitPage)
    }, [])

    useEffect(() => {
        filterProducts()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [products, searchTerm, selectedCategory])

    const fetchProducts = async (page: number, limit: number) => {
        try {

            console.log({ page })
            const queryParams = new URLSearchParams({
                page: page.toString(),
                limit: limit.toString()
            })

            const response = await fetch(`/api/products?${queryParams.toString()}`, {
                method: "GET",
            })
            const responseData: ResponseDataDto<Product> = await response.json()

            console.log({ responseData })

            setProducts([...responseData.data])
            setPage(responseData.pagination.currentPage)
            setTotalPage(responseData?.pagination?.totalPages)

        } catch (error) {
            console.error('Erro ao carregar produtos:', error)
        } finally {
            setLoading(false)
        }
    }

    const filterProducts = () => {
        let filtered = products

        if (searchTerm) {
            filtered = filtered.filter(product =>
                product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.barcode?.includes(searchTerm)
            )
        }

        if (selectedCategory) {
            filtered = filtered.filter(product => product.category === selectedCategory)
        }

        setFilteredProducts(filtered)
    }

    const handleSave = async (productData: Product) => {
        try {
            const url = '/api/products'
            const method = productData.id ? 'PUT' : 'POST'

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(productData),
            })

            if (response.ok) {
                fetchProducts(page, limitPage)
                setShowForm(false)
                setEditingProduct(null)
            }
        } catch (error) {
            console.error('Erro ao salvar produto:', error)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este produto?')) {
            return
        }

        try {
            const response = await fetch(`/api/products?id=${id}`, {
                method: 'DELETE',
            })

            if (response.ok) {
                fetchProducts(page, limitPage)
            }
        } catch (error) {
            console.error('Erro ao deletar produto:', error)
        }
    }

    const handleChangePage = (_event: ChangeEvent<unknown>, value: number) => {
        setLoading(true)
        setPage(value)
        fetchProducts(value, limitPage)

    }

    const categories = [...new Set(products.map(p => p.category))].sort()

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
                <Button
                    onClick={() => {
                        setEditingProduct(null)
                        setShowForm(true)
                    }}
                    variant="contained"
                    className="flex items-center gap-2 px-4 py-2 rounded-md"
                >
                    <Plus className="w-4 h-4" />
                    Novo Produto
                </Button>
            </div>

            {/* Filtros */}
            <div className="bg-white p-4 rounded-lg shadow mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {loading ? (
                        <Skeleton animation="wave" height={50} />
                    ) : (
                        <div>
                            <TextField
                                label={!showForm ? "Buscar produtos..." : ""}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                sx={{ m: 1, width: '100%' }}
                                size="small"
                                slotProps={{
                                    input: {
                                        startAdornment: <InputAdornment position="start"> <Search className=" text-gray-400 w-4 h-4" /> </InputAdornment>,
                                    },
                                }}
                            />
                        </div>
                    )}

                    {loading ? (
                        <Skeleton animation="wave" height={50} />
                    ) : (
                        <FormControl fullWidth>
                            <InputLabel id="demo-simple-select-label" className='text-gray-400'>{!showForm ? "Todas as categorias" : ""}</InputLabel>
                            <Select
                                labelId="demo-simple-select-label"
                                id="demo-simple-select"
                                value={selectedCategory}
                                label={!showForm ? "Todas as categorias" : ""}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                size="small"
                                sx={{ m: 1, width: '100%' }}
                            >
                                {categories.map((category) => (
                                    <MenuItem key={category} value={category}>
                                        {category}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    )}

                </div>
            </div>

            {/* Lista de Produtos */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Produto
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Categoria
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Preço
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Estoque
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Código
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Ações
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {
                                loading ?
                                    (
                                        <>
                                            {ArrayBase.map(item => (
                                                <tr key={item} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className='flex-col'>
                                                            <div>
                                                                <Skeleton animation="wave" />
                                                                <Skeleton animation="wave" />
                                                            </div>

                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className='flex-col'>
                                                            <div>
                                                                <Skeleton animation="wave" />
                                                            </div>

                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className='flex-col'>
                                                            <div>
                                                                <Skeleton animation="wave" />
                                                            </div>

                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className='flex-col'>
                                                            <div>
                                                                <Skeleton animation="wave" />
                                                            </div>

                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className='flex-col'>
                                                            <div>
                                                                <Skeleton animation="wave" />
                                                            </div>

                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className='flex-col'>
                                                            <div>
                                                                <Skeleton animation="wave" />
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}

                                        </>
                                    ) : (
                                        <>
                                            {filteredProducts.map((product) => (
                                                <tr key={product.id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {product.name}
                                                            </div>
                                                            {product.description && (
                                                                <div className="text-sm text-gray-500">
                                                                    {product.description}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                            {product.category}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        R$ {product.price.toFixed(2)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${product.stock <= 10
                                                            ? 'bg-red-100 text-red-800'
                                                            : 'bg-green-100 text-green-800'
                                                            }`}>
                                                            {product.stock} unidades
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {product.barcode || '-'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                        <IconButton
                                                            color="primary"
                                                            onClick={() => {
                                                                setEditingProduct(product)
                                                                setShowForm(true)
                                                            }
                                                            }
                                                        >
                                                            <Edit2 className="w-4 h-4" />
                                                        </IconButton>
                                                        <IconButton
                                                            aria-label="delete"
                                                            color="error"
                                                            onClick={() => handleDelete(product.id)}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </IconButton>
                                                    </td>
                                                </tr>
                                            ))}
                                        </>
                                    )
                            }
                        </tbody>
                    </table>
                    <div className="flex items-center justify-center w-ful p-5 space-x-10">
                        <Stack spacing={1}>
                            <Pagination
                                count={totalPage}
                                page={page}
                                onChange={handleChangePage}
                                shape="rounded"
                            />
                        </Stack>
                    </div>
                </div>
            </div>

            {/* Form Modal */}
            {showForm && (
                <ProductForm
                    product={editingProduct}
                    onSave={handleSave}
                    onCancel={() => {
                        setShowForm(false)
                        setEditingProduct(null)
                    }}
                />
            )}
        </div>
    )
}   
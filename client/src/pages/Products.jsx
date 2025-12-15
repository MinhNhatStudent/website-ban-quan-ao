import { useEffect, useState } from 'react';
import { Filter, X, Grid, List } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { requestFilterProducts } from '../config/ProductRequest';
import { requestGetAllCategory } from '../config/CategoryRequest';
import ProductCard from '../components/CardBody';
import { Pagination } from 'antd'; // ✅ import Pagination của Antd

function Product() {
    const [filters, setFilters] = useState({
        category: null, // ❌ trước là [], giờ sửa thành string hoặc null
        price: null,
        discount: null,
        sort: null,
    });

    const [productsData, setProductsData] = useState([]);
    const [categories, setCategories] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 8;

    useEffect(() => {
        const fetchDataCategory = async () => {
            const res = await requestGetAllCategory();
            setCategories(res.metadata);
        };
        fetchDataCategory();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            const res = await requestFilterProducts(filters.category, filters.price, filters.discount, filters.sort);
            setCurrentPage(1); // reset về trang đầu khi đổi filter
            setProductsData(res.metadata || []);
        };
        fetchData();
    }, [filters]);

    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [viewMode, setViewMode] = useState('grid');

    const priceRanges = [
        { label: '0 - 100k', value: '0-100' },
        { label: '100k - 500k', value: '100-500' },
        { label: '500k - 1 triệu', value: '500-1000' },
        { label: 'Giá cao → thấp', value: 'high-low' },
    ];

    const discountRanges = [
        { label: '0% - 10%', value: '0-10' },
        { label: '10% - 50%', value: '10-50' },
        { label: '50% - 80%', value: '50-80' },
    ];

    const clearAllFilters = () => {
        setFilters({
            category: null,
            price: null,
            discount: null,
            sort: null,
        });
    };

    const getActiveFilterCount = () => {
        let count = 0;
        if (filters.category) count++;
        if (filters.price) count++;
        if (filters.discount) count++;
        if (filters.sort) count++;
        return count;
    };

    const paginatedProducts = productsData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    const FilterSidebar = () => (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-100">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <Filter className="w-5 h-5 text-blue-600" />
                        <h2 className="text-xl font-bold text-gray-800">Bộ lọc</h2>
                        {getActiveFilterCount() > 0 && (
                            <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                                {getActiveFilterCount()}
                            </span>
                        )}
                    </div>
                    {getActiveFilterCount() > 0 && (
                        <button
                            onClick={clearAllFilters}
                            className="text-sm text-red-500 hover:text-red-700 font-medium transition-colors"
                        >
                            Xóa tất cả
                        </button>
                    )}
                </div>
            </div>

            <div className="p-6 space-y-8">
                {/* Danh mục */}
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Danh mục</h3>
                    <div className="space-y-3">
                        {categories.map((c) => (
                            <label key={c.id} className="flex items-center space-x-3 cursor-pointer group">
                                <input
                                    type="radio"
                                    name="category"
                                    value={c.id}
                                    checked={filters.category === c.id}
                                    onChange={() =>
                                        setFilters((prev) => ({
                                            ...prev,
                                            category: c.id,
                                        }))
                                    }
                                    className="w-5 h-5 text-blue-600 border-2 border-gray-300 focus:ring-2 focus:ring-blue-500 transition-all"
                                />
                                <span className="text-gray-700 group-hover:text-blue-600 transition-colors font-medium">
                                    {c.nameCategory}
                                </span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Giá */}
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Khoảng giá</h3>
                    <div className="space-y-3">
                        {priceRanges.map((p) => (
                            <label key={p.value} className="flex items-center space-x-3 cursor-pointer group">
                                <input
                                    type="radio"
                                    name="price"
                                    value={p.value}
                                    checked={filters.price === p.value}
                                    onChange={() => setFilters((prev) => ({ ...prev, price: p.value }))}
                                    className="w-5 h-5 text-blue-600 border-2 border-gray-300 focus:ring-2 focus:ring-blue-500 transition-all"
                                />
                                <span className="text-gray-700 group-hover:text-blue-600 transition-colors font-medium">
                                    {p.label}
                                </span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Giảm giá */}
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Mức giảm giá</h3>
                    <div className="space-y-3">
                        {discountRanges.map((d) => (
                            <label key={d.value} className="flex items-center space-x-3 cursor-pointer group">
                                <input
                                    type="radio"
                                    name="discount"
                                    value={d.value}
                                    checked={filters.discount === d.value}
                                    onChange={() => setFilters((prev) => ({ ...prev, discount: d.value }))}
                                    className="w-5 h-5 text-blue-600 border-2 border-gray-300 focus:ring-2 focus:ring-blue-500 transition-all"
                                />
                                <span className="text-gray-700 group-hover:text-blue-600 transition-colors font-medium">
                                    {d.label}
                                </span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div>
            <Header />
            <div className="bg-gradient-to-br from-gray-50 to-blue-50 min-h-screen">
                {/* Mobile Filter Toggle */}
                <div className="md:hidden fixed top-20 left-4 z-50">
                    <button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className="bg-white shadow-lg p-3 rounded-full border border-gray-200"
                    >
                        <Filter className="w-5 h-5 text-gray-600" />
                    </button>
                </div>

                {/* Mobile Filter Overlay */}
                {isFilterOpen && (
                    <div className="md:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setIsFilterOpen(false)}>
                        <div
                            className="absolute left-0 top-0 h-full w-80 bg-white shadow-xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between p-4 border-b">
                                <h2 className="text-lg font-semibold">Bộ lọc</h2>
                                <button onClick={() => setIsFilterOpen(false)}>
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="overflow-y-auto h-full pb-20">
                                <FilterSidebar />
                            </div>
                        </div>
                    </div>
                )}

                <main className="container mx-auto px-4 py-8">
                    {/* Header */}
                    <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
                        <p className="text-gray-600">Tìm thấy {productsData.length} sản phẩm</p>
                        <div className="flex items-center space-x-4">
                            <select
                                className="bg-white border border-gray-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                onChange={(e) =>
                                    setFilters((prev) => ({
                                        ...prev,
                                        sort: e.target.value || null,
                                    }))
                                }
                            >
                                <option value="">Sắp xếp theo</option>
                                <option value="low-high">Giá: Thấp → Cao</option>
                                <option value="high-low">Giá: Cao → Thấp</option>
                                <option value="newest">Mới nhất</option>
                                <option value="bestseller">Bán chạy</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-8">
                        {/* Desktop Sidebar */}
                        <aside className="hidden md:block col-span-3">
                            <FilterSidebar />
                        </aside>

                        {/* Product Grid */}
                        <section className="col-span-12 md:col-span-9">
                            <div
                                className={`grid gap-6 ${
                                    viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-1'
                                }`}
                            >
                                {paginatedProducts.map((p) => (
                                    <ProductCard key={p.id} data={p} />
                                ))}
                            </div>
                            <div className="flex justify-center mt-8">
                                <Pagination
                                    current={currentPage}
                                    pageSize={pageSize}
                                    total={productsData.length}
                                    onChange={(page) => setCurrentPage(page)}
                                    showSizeChanger={false}
                                />
                            </div>
                        </section>
                    </div>
                </main>
            </div>
            <Footer />
        </div>
    );
}

export default Product;

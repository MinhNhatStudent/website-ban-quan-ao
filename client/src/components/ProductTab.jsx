import { requestGetAllProducts } from '../config/ProductRequest';
import ProductCard from './CardBody';
import { useEffect, useState } from 'react';

function ProductTab() {
    const [activeTab, setActiveTab] = useState('banchay');
    const [dataProduct, setDataProduct] = useState([]); // dữ liệu gốc
    const [displayData, setDisplayData] = useState([]); // dữ liệu hiển thị

    const filterData = (data, tab) => {
        if (tab === 'banchay') {
            return [...data].sort((a, b) => (b.totalBuyProduct || 0) - (a.totalBuyProduct || 0));
        }
        if (tab === 'giamgia') {
            return [...data].sort((a, b) => (b.discount || 0) - (a.discount || 0));
        }
        return data;
    };

    useEffect(() => {
        const fetchData = async () => {
            const res = await requestGetAllProducts();
            const products = res.metadata || [];
            setDataProduct(products);
            setDisplayData(filterData(products, activeTab));
        };
        fetchData();
    }, []);

    // mỗi khi đổi tab thì filter lại
    useEffect(() => {
        setDisplayData(filterData(dataProduct, activeTab));
    }, [activeTab, dataProduct]);

    return (
        <div className="w-full">
            {/* Tabs */}
            <div className="flex justify-center mb-6">
                <div className="inline-flex rounded-lg border border-gray-200 bg-white shadow-sm">
                    <button
                        onClick={() => setActiveTab('banchay')}
                        className={`px-4 py-2 text-sm font-medium rounded-l-lg transition-all duration-200
                        ${
                            activeTab === 'banchay'
                                ? 'bg-red-500 text-white'
                                : 'bg-white text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                        Bán chạy nhất
                    </button>
                    <button
                        onClick={() => setActiveTab('giamgia')}
                        className={`px-4 py-2 text-sm font-medium rounded-r-lg transition-all duration-200
                        ${
                            activeTab === 'giamgia'
                                ? 'bg-red-500 text-white'
                                : 'bg-white text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                        Giảm giá nhiều nhất
                    </button>
                </div>
            </div>

            {/* Grid sản phẩm */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {displayData.map((item) => (
                    <ProductCard key={item.id} data={item} />
                ))}
            </div>

            <div className="mt-5">
                <img
                    src="https://1557691689.e.cdneverest.net/fast/2826x0/filters:format(webp)/static.5sfashion.vn/storage/home/collect/horPjsrBS9C6BMqDITdrRRSaMfIpXH3s.jpg"
                    alt="test"
                    className="w-full h-auto rounded-lg"
                />
            </div>
        </div>
    );
}

export default ProductTab;
// ảnh banner 2 ở đây

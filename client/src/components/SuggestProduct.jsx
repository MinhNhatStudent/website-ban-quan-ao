import { useEffect, useState } from 'react';
import { requestGetWatchProducts } from '../config/UserRequest';
import CardBody from '../components/CardBody';
import { useStore } from '../hooks/useStore';

function SuggestProduct() {
    const [data, setData] = useState([]);

    const { dataUser } = useStore();

    useEffect(() => {
        if (!dataUser?.id) return;
        const fetchWatchProducts = async () => {
            const res = await requestGetWatchProducts();
            setData(res.metadata);
        };
        fetchWatchProducts();
    }, []);

    return (
        <section className="my-8 px-4">
            {/* Tiêu đề */}
            <h2 className="mb-6 text-lg font-semibold text-gray-800 border-l-4 border-red-500 pl-3">Gợi ý cho bạn</h2>

            {/* Grid sản phẩm */}
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {data.map((item) => (
                    <CardBody key={item.id} data={item.product} />
                ))}
            </div>
        </section>
    );
}

export default SuggestProduct;

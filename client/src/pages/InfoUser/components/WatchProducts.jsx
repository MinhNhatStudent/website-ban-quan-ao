import { useState, useEffect } from 'react';

import CardBody from '../../../components/Cardbody';
import { requestGetWatchProducts } from '../../../config/UserRequest';

import { useStore } from '../../../hooks/useStore';

function WatchProducts() {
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
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {data.map((item) => (
                <CardBody key={item.id} data={item.product} />
            ))}
        </div>
    );
}

export default WatchProducts;

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { requestGetProductById } from '../config/ProductRequest';
import { Card, Button, Radio, InputNumber, Tag, Rate, Typography, Image } from 'antd';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { requestCreateCart } from '../config/CartRequest';

import { toast } from 'react-toastify';
import { useStore } from '../hooks/useStore';

const { Title } = Typography;

function DetailProduct() {
    const [dataProduct, setDataProduct] = useState({});
    const [activeImage, setActiveImage] = useState('');
    const [activeColor, setActiveColor] = useState('');
    const [activeSize, setActiveSize] = useState('');
    const [selectStock, setSelectStock] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [showFullDesc, setShowFullDesc] = useState(false);

    const { fetchCartUser } = useStore();

    const { id } = useParams();

    const fetchData = async () => {
        const res = await requestGetProductById(id);
        setDataProduct(res.metadata);

        if (res.metadata.variants?.length > 0) {
            setActiveImage(res.metadata.variants[0].images);
            setActiveColor(res.metadata.variants[0].color);
            setSelectStock(res.metadata.variants[0].sizes?.[0]?.stock || res.metadata.variants[0].stock);
            setActiveSize(res.metadata.variants[0].sizes?.[0]?.size || '');
        }

        document.title = `MuseStudio - ${res.metadata.nameProduct}`;
    };

    useEffect(() => {
        fetchData();
    }, [id]);

    const priceAfterDiscount =
        dataProduct.priceProduct - (dataProduct.priceProduct * (dataProduct.discount || 0)) / 100;

    const handleAddToCart = async () => {
        if (dataProduct.variants && dataProduct.variants.length > 0 && !activeColor) {
            alert('Vui lòng chọn màu sắc!');
            return;
        }
        if (!activeSize) {
            alert('Vui lòng chọn kích thước!');
            return;
        }
        try {
            const data = {
                productId: dataProduct.id,
                idVariants: dataProduct.variants?.find((v) => v.color === activeColor)?.id || null,
                quantity,
                size: activeSize,
                color: activeColor,
            };
            await requestCreateCart(data);
            fetchData();
            fetchCartUser();
            toast.success('Thêm vào giỏ hàng thành công!');
        } catch (error) {
            console.error('Lỗi khi thêm vào giỏ hàng:', error);
        }
    };

    const navigate = useNavigate();

    const handleBuyNow = async () => {
        const data = {
            productId: dataProduct.id,
            idVariants: dataProduct.variants?.find((v) => v.color === activeColor)?.id || null,
            quantity: 1,
            size: activeSize,
            color: activeColor,
        };
        try {
            await requestCreateCart(data);
            fetchCartUser();
            navigate('/cart');
        } catch (error) {
            toast.error('Lỗi khi thêm vào giỏ hàng!');
        }
    };

    return (
        <div className="bg-gray-50">
            <Header />

            <main className="container mx-auto p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-6">
                    {/* Left: image gallery */}
                    <div className="flex gap-4">
                        <div className="flex flex-col gap-3">
                            {dataProduct.variants?.map((variant, idx) => (
                                <div
                                    key={idx}
                                    className={`w-16 h-16 rounded-lg cursor-pointer overflow-hidden border-2 transition-all duration-300 ${
                                        activeImage === variant.images
                                            ? 'border-red-500 shadow-md'
                                            : 'border-gray-200 hover:border-gray-400'
                                    }`}
                                    onClick={() => {
                                        setActiveImage(variant.images);
                                        setActiveColor(variant.color);
                                        setActiveSize(variant.sizes?.[0]?.size || '');
                                        setSelectStock(variant.sizes?.[0]?.stock || variant.stock);
                                    }}
                                >
                                    <img
                                        src={`${import.meta.env.VITE_URL_IMAGE}/uploads/products/${variant.images}`}
                                        alt={variant.color}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="flex-1 bg-white rounded-xl shadow-md p-4">
                            <Image
                                src={`${import.meta.env.VITE_URL_IMAGE}/uploads/products/${activeImage}`}
                                alt="main"
                                className="rounded-lg"
                                preview={true}
                            />
                        </div>
                    </div>

                    {/* Right: product info */}
                    <Card className="shadow-lg rounded-2xl p-6">
                        <Title level={3} className="!mb-2">
                            {dataProduct.nameProduct}
                        </Title>

                        <div className="flex items-center gap-3 mb-4">
                            <Rate disabled value={Number(dataProduct.avgRating)} className="text-lg text-red-500" />
                            <span className="text-gray-600 text-sm ml-2">
                                ({dataProduct.previewProducts?.length || 0} đánh giá)
                            </span>
                            <span className="text-gray-600 text-sm">
                                Đã bán: {dataProduct.totalBuyProduct} sản phẩm
                            </span>
                        </div>

                        <div className="flex items-center gap-3 mb-6">
                            <span className="text-red-600 text-3xl font-bold">
                                {priceAfterDiscount?.toLocaleString('vi-VN')}₫
                            </span>
                            {dataProduct.discount > 0 && (
                                <>
                                    <span className="line-through text-gray-400 text-lg">
                                        {dataProduct.priceProduct?.toLocaleString('vi-VN')}₫
                                    </span>
                                    <Tag color="red" className="ml-2 text-sm px-2 py-1 rounded-full">
                                        -{dataProduct.discount}%
                                    </Tag>
                                </>
                            )}
                        </div>

                        {/* Color selection */}
                        <div className="mb-6">
                            <p className="font-medium mb-2">Màu sắc:</p>
                            <div className="flex gap-4 flex-wrap">
                                {dataProduct.variants?.map((variant) => (
                                    <div
                                        key={variant.id}
                                        className="flex flex-col items-center cursor-pointer"
                                        onClick={() => {
                                            setActiveImage(variant.images);
                                            setActiveColor(variant.color);
                                            setActiveSize(variant.sizes?.[0]?.size || '');
                                            setSelectStock(variant.sizes?.[0]?.stock || variant.stock);
                                        }}
                                    >
                                        <div
                                            className={`w-12 h-12 rounded-full border-2 overflow-hidden transition-transform duration-300 ${
                                                activeColor === variant.color
                                                    ? 'border-red-500 scale-110'
                                                    : 'border-gray-300 hover:border-gray-400'
                                            }`}
                                        >
                                            <img
                                                src={`${import.meta.env.VITE_URL_IMAGE}/uploads/products/${
                                                    variant.images
                                                }`}
                                                alt={variant.color}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <span
                                            className={`mt-2 text-xs font-medium ${
                                                activeColor === variant.color ? 'text-red-500' : 'text-gray-600'
                                            }`}
                                        >
                                            {variant.color}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Size selection */}
                        <div className="mb-6">
                            <p className="font-medium mb-2">Kích thước:</p>
                            <div className="flex gap-3 flex-wrap">
                                {dataProduct.variants
                                    ?.find((v) => v.color === activeColor)
                                    ?.sizes?.map((s) => (
                                        <button
                                            key={s.id}
                                            onClick={() => {
                                                setActiveSize(s.size);
                                                setSelectStock(s.stock);
                                            }}
                                            className={`w-12 h-10 flex items-center justify-center rounded-md border text-sm font-medium transition
                                                ${
                                                    activeSize === s.size
                                                        ? 'bg-red-600 text-white border-red-600'
                                                        : 'bg-white text-gray-700 border-gray-300 hover:border-red-400'
                                                }`}
                                        >
                                            {s.size}
                                        </button>
                                    ))}
                            </div>
                        </div>

                        {/* Stock & quantity */}
                        <div className="mb-6 flex items-center gap-3">
                            <p className="font-medium">Số lượng còn lại:</p>
                            <span className={`font-bold ${selectStock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {selectStock} sản phẩm
                            </span>
                        </div>

                        <div className="mb-8 flex items-center gap-3">
                            <p className="font-medium">Số lượng mua:</p>
                            <InputNumber min={1} max={selectStock} value={quantity} onChange={setQuantity} />
                        </div>

                        <div className="flex gap-4 mb-6">
                            <button
                                onClick={handleAddToCart}
                                className="flex-1 py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-md shadow-md transition"
                            >
                                Thêm vào giỏ hàng
                            </button>
                            <button
                                onClick={handleBuyNow}
                                className="flex-1 py-3 px-4 border border-red-600 text-red-600 font-semibold rounded-md hover:bg-red-50 transition"
                            >
                                MUA NGAY
                            </button>
                        </div>

                        {/* Policies */}
                        <div className="grid grid-cols-3 gap-6 text-center text-sm font-medium">
                            <div className="flex flex-col items-center">
                                <img
                                    src="https://1557691689.e.cdneverest.net/fast/0x0/filters:format(webp)/static.5sfashion.vn/storage/utilities/rJXtrpOJwRC1CxLRNpU3D82EknKTyA1a.png"
                                    alt=""
                                />
                                Miễn phí vận chuyển
                                <p>Freeship mọi đơn hàng từ hóa đơn 400K</p>
                            </div>
                            <div className="flex flex-col items-center">
                                <img
                                    src="https://1557691689.e.cdneverest.net/fast/0x0/filters:format(webp)/static.5sfashion.vn/storage/utilities/C6fVoBmzWh5Vc9HgcUJXunPyhMiiYVUw.png"
                                    alt=""
                                />
                                Đổi trả linh hoạt
                                <p>Trong 15 ngày kể từ ngày nhận hàng (Trừ quần lót và tất)</p>
                            </div>
                            <div className="flex flex-col items-center">
                                <img
                                    src="https://1557691689.e.cdneverest.net/fast/0x0/filters:format(webp)/static.5sfashion.vn/storage/utilities/5XBzd01sJ8pRh9SE4RItp076JZiBPi4k.png"
                                    alt=""
                                />
                                Giao hàng nhanh
                                <p>Chỉ từ 2-5 ngày</p>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Description */}
                <div className="mt-8 bg-white rounded-t-lg shadow-md p-6">
                    <h4 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4 text-center">
                        Mô tả sản phẩm
                    </h4>
                    <div
                        className={`prose prose-sm max-w-none text-gray-700 leading-relaxed transition-all duration-300
                        [&>p]:mb-3 [&>ul]:list-disc [&>ul]:pl-6 [&>ol]:list-decimal [&>ol]:pl-6
                        ${showFullDesc ? 'max-h-none' : 'max-h-40 overflow-hidden'}`}
                        dangerouslySetInnerHTML={{ __html: dataProduct.description }}
                    />
                    <div className="mt-4 text-center">
                        <button
                            onClick={() => setShowFullDesc(!showFullDesc)}
                            className="flex-1 py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-md shadow-md transition"
                        >
                            {showFullDesc ? 'Thu gọn ▲' : 'Xem thêm ▼'}
                        </button>
                    </div>
                </div>
                {/* Reviews */}
                <div className="mt-8 bg-white rounded-lg shadow-md p-6">
                    <h4 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4 text-center">
                        Đánh giá sản phẩm ({dataProduct.previewProducts?.length || 0})
                    </h4>

                    {dataProduct.previewProducts?.length > 0 ? (
                        <div className="space-y-4">
                            {dataProduct.previewProducts.map((review) => (
                                <div key={review.id} className="border-b pb-3">
                                    {/* User info */}
                                    <div className="flex items-center gap-3 mb-2">
                                        <img
                                            src={
                                                review.user?.avatar
                                                    ? `${import.meta.env.VITE_URL_IMAGE}/uploads/avatars/${
                                                          review.user.avatar
                                                      }`
                                                    : 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?fm=jpg&q=60&w=3000&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8YXZhdGFyfGVufDB8fDB8fHww'
                                            }
                                            alt={review.user?.fullName || 'Người dùng'}
                                            className="w-10 h-10 rounded-full object-cover"
                                        />
                                        <div>
                                            <p className="font-medium text-gray-800">
                                                {review.user?.fullName || 'Người dùng'}
                                            </p>
                                            <span className="text-sm text-gray-500">
                                                {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Rating */}
                                    <div className="flex items-center gap-2 mb-2">
                                        <Rate disabled value={review.rating} className="text-red-500" />
                                        <span className="text-sm text-gray-600">{review.rating}/5</span>
                                    </div>

                                    {/* Content */}
                                    <p className="text-gray-700">{review.content}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center">Chưa có đánh giá nào cho sản phẩm này.</p>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}

export default DetailProduct;

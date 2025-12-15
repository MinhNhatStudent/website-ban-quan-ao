import React, { useState } from 'react';
import { Link } from 'react-router-dom';

function ProductCard({ data }) {
    const [selectedVariant, setSelectedVariant] = useState(data?.variants?.[0]);

    const priceDiscount = () => {
        return data?.priceProduct - (data?.priceProduct * data.discount) / 100;
    };

    return (
        <div className="w-full bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group">
            {/* Container ảnh */}
            <div className="relative bg-gray-100 p-4">
                {/* Badge giảm giá */}
                <div className="absolute top-3 right-3 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full z-10">
                    -{data?.discount}%
                </div>

                {/* Ảnh sản phẩm */}
                <Link to={`/product/${data?.id}`}>
                    <div className="aspect-square bg-gray-50 rounded-lg overflow-hidden">
                        <img
                            src={`${import.meta.env.VITE_URL_IMAGE}/uploads/products/${selectedVariant?.images}`}
                            alt={data?.nameProduct}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                    </div>
                </Link>
            </div>

            {/* Nội dung card */}
            <div className="p-4">
                {/* Màu sản phẩm */}
                <div className="flex gap-3 mb-4">
                    {data?.variants.map((item, index) => (
                        <div
                            key={index}
                            onClick={() => setSelectedVariant(item)} // khi bấm thì đổi ảnh chính
                            className={`w-8 h-8 rounded-full border-2 cursor-pointer shadow-sm overflow-hidden hover:scale-110 transition-transform duration-200 ${
                                selectedVariant?.color === item.color ? 'border-blue-500' : 'border-gray-200'
                            }`}
                        >
                            <img
                                src={`${import.meta.env.VITE_URL_IMAGE}/uploads/products/${item.images}`}
                                alt={item.color}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    ))}
                </div>

                {/* Rating */}
                <div className="flex items-center gap-1 mb-2">
                    <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <svg
                                key={star}
                                className={`w-3 h-3 text-yellow-400 fill-current ${
                                    data?.avgRating >= star ? 'fill-current' : 'fill-gray-300'
                                }`}
                                viewBox="0 0 20 20"
                            >
                                <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                            </svg>
                        ))}
                    </div>
                    {data?.avgRating ? (
                        <span className="text-xs text-gray-600 ml-1">{data?.avgRating}</span>
                    ) : (
                        <span className="text-xs text-gray-600 ml-1">Chưa có đánh giá</span>
                    )}
                </div>

                {/* Tên sản phẩm */}
                <h3 className="text-sm font-medium text-gray-800 line-clamp-2 mb-3 leading-5">{data?.nameProduct}</h3>

                {/* Giá */}
                <div className="flex items-center gap-2 mb-2">
                    <span className="text-red-600 font-bold text-base">{priceDiscount().toLocaleString()} VNĐ</span>
                    <span className="text-gray-400 line-through text-xs">
                        {data?.priceProduct.toLocaleString()} VNĐ
                    </span>
                </div>

                {/* Đã bán */}
                <p className="text-xs text-gray-500">{data?.totalBuyProduct} sản phẩm đã bán</p>
            </div>
        </div>
    );
}

export default ProductCard;

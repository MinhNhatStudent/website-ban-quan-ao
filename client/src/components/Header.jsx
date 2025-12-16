import React, { useEffect, useState } from 'react';
import { Search, ShoppingCart, User, Menu, X, LogOut, List, Eye } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../hooks/useStore';
import { requestLogout } from '../config/UserRequest';
import { toast } from 'react-toastify';
import useDebounce from '../hooks/useDebounce';
import { requestSearchProduct } from '../config/ProductRequest';
import logo from '../assets/img/logo.png';

const menuItems = [
    { name: 'Sản phẩm', path: '/products' },
    { name: 'Giới thiệu', path: '/about' },
    { name: 'Tin tức', path: '/blog' },
];

function Header() {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const { dataUser, cartUser } = useStore(); // dataUser.id => đã login

    const [search, setSearch] = useState('');
    const [products, setProducts] = useState([]);

    const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);

    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await requestLogout();
            setTimeout(() => {
                window.location.reload();
            }, 1000);
            navigate('/');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Đăng xuất thất bại. Vui lòng thử lại.');
        }
    };

    const debounceSearch = useDebounce(search, 500);

    useEffect(() => {
        if (!debounceSearch) return;
        const fetchData = async () => {
            const res = await requestSearchProduct(debounceSearch);
            setProducts(res.metadata || []);
        };
        fetchData();
    }, [debounceSearch]);
    // ảnh logo
    return (
        <header className="w-full shadow-lg bg-white/95 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100">
            <div className="container mx-auto px-6 py-4 flex items-center justify-between">
                {/* Logo */}
                <Link to={'/'}>
                    <div className="flex items-center gap-3 group cursor-pointer">
                        <img src={logo} alt="MuseStudio Logo" />
                    </div>
                </Link>

                {/* Search */}
                {/* Search */}
                <div className="flex-1 mx-6 max-w-md hidden lg:block">
                    <div className="relative group">
                        <Search
                            className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-hover:text-red-500 transition-colors duration-200"
                            size={18}
                        />
                        <input
                            type="text"
                            placeholder="Tìm kiếm sản phẩm..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-12 pr-6 py-3 rounded-2xl border-2 border-gray-200 focus:border-red-300 focus:outline-none focus:ring-4 focus:ring-red-100 transition-all duration-300 bg-gray-50 focus:bg-white text-gray-700 placeholder-gray-400"
                        />
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-red-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>

                        {/* ✅ Kết quả search */}
                        {products.length > 0 && search && (
                            <div className="absolute top-full left-0 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg max-h-96 overflow-y-auto z-50 animate-fadeIn">
                                {products.map((item) => (
                                    <Link
                                        key={item.id}
                                        to={`/product/${item.id}`}
                                        className="flex items-center gap-3 px-4 py-3 hover:bg-red-50 transition-all duration-200"
                                    >
                                        {console.log(item)}
                                        <img
                                            src={`${import.meta.env.VITE_URL_IMAGE}/uploads/products/${
                                                item.variants?.[0]?.images
                                            }`}
                                            alt={item.nameProduct}
                                            className="w-12 h-12 rounded-lg object-cover border"
                                        />
                                        <div className="flex-1">
                                            <h4 className="text-sm font-medium text-gray-800 line-clamp-1">
                                                {item.nameProduct}
                                            </h4>
                                            <p className="text-red-500 font-semibold">
                                                {item.priceProduct?.toLocaleString()}₫
                                            </p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Navigation - Desktop */}
                <nav className="hidden lg:flex gap-8 font-medium">
                    {menuItems.map((item, index) => (
                        <Link
                            key={index}
                            to={item.path}
                            className="relative text-gray-700 hover:text-red-500 transition-all duration-300 py-2 px-1 group"
                        >
                            {item.name}
                            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-red-500 to-pink-500 group-hover:w-full transition-all duration-300"></span>
                        </Link>
                    ))}
                </nav>

                {/* Actions */}
                <div className="flex items-center gap-3 ml-6">
                    {dataUser?.id ? (
                        <>
                            {/* Cart Button */}
                            <Link to="/cart">
                                <button className="relative p-3 rounded-2xl bg-gray-50 hover:bg-red-50 transition-all duration-300 group hover:shadow-lg">
                                    <ShoppingCart
                                        size={20}
                                        className="text-gray-600 group-hover:text-red-500 transition-colors duration-300"
                                    />
                                    {cartUser.length > 0 && (
                                        <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-semibold shadow-lg animate-pulse">
                                            {cartUser.length}
                                        </span>
                                    )}
                                </button>
                            </Link>

                            {/* User Dropdown */}
                            <div className="relative">
                                <button
                                    onClick={toggleDropdown}
                                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition-all"
                                >
                                    <User size={18} />
                                    {dataUser.fullName || 'Người dùng'}
                                </button>

                                {isDropdownOpen && (
                                    <div className="absolute right-0 mt-2 w-52 bg-white border border-gray-200 rounded-xl shadow-lg z-50">
                                        <Link
                                            to="/profile"
                                            className="flex items-center gap-2 px-4 py-3 text-gray-700 hover:bg-red-50 hover:text-red-500 transition-all"
                                        >
                                            <User size={15} />
                                            Thông tin cá nhân
                                        </Link>
                                        <Link
                                            to="/order"
                                            className="flex items-center gap-2 px-4 py-3 text-gray-700 hover:bg-red-50 hover:text-red-500 transition-all"
                                        >
                                            <List size={15} />
                                            Đơn hàng đã đặt
                                        </Link>
                                        <Link
                                            to="/watch"
                                            className="flex items-center gap-2 px-4 py-3 text-gray-700 hover:bg-red-50 hover:text-red-500 transition-all"
                                        >
                                            <Eye size={15} />
                                            Sản phẩm đã xem
                                        </Link>
                                        <button
                                            onClick={handleLogout}
                                            className="flex w-full items-center gap-2 px-4 py-3 text-gray-700 hover:bg-red-50 hover:text-red-500 transition-all"
                                        >
                                            <LogOut size={15} />
                                            Đăng xuất
                                        </button>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Login Button */}
                            <Link to="/login">
                                <button className="hidden sm:flex items-center gap-2 px-3 py-3 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-medium">
                                    <User size={18} />
                                    Đăng nhập
                                </button>
                            </Link>
                            <Link to="/register">
                                <button className="hidden sm:block px-4 py-2 border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl transition-all duration-300 font-medium hover:shadow-lg">
                                    Đăng ký
                                </button>
                            </Link>
                        </>
                    )}
                </div>
            </div>

            {/* TODO: bạn có thể copy logic dropdown vào mobile menu luôn nếu muốn */}
        </header>
    );
}

export default Header;

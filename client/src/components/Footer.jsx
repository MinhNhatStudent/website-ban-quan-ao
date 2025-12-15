import { Phone, Store } from 'lucide-react';

function Footer() {
    return (
        <footer className="w-full bg-gray-50 border-t border-gray-200 py-10">
            <div className="w-[80%] mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8 text-sm text-gray-700">
                {/* Cột 1: Công ty */}
                <div>
                    <h3 className="font-bold mb-3 uppercase">Công ty cổ phần 5S Fashion</h3>
                    <div className="flex items-center gap-2 mb-2">
                        <Phone size={18} className="text-gray-600" />
                        <span>
                            Hotline: <strong>18008118</strong>
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Store size={18} className="text-gray-600" />
                        <span>Hệ thống các cửa hàng</span>
                    </div>
                </div>

                {/* Cột 2: Chính sách */}
                <div>
                    <h3 className="font-bold mb-3 uppercase">Chính sách</h3>
                    <ul className="space-y-2">
                        <li>Chính sách đổi trả, bảo hành</li>
                        <li>Chính sách bảo mật</li>
                        <li>Chính sách giao hàng</li>
                        <li>Chính sách hợp tác & đầu tư</li>
                    </ul>
                </div>

                {/* Cột 3: Chăm sóc khách hàng */}
                <div>
                    <h3 className="font-bold mb-3 uppercase">Chăm sóc khách hàng</h3>
                    <ul className="space-y-2">
                        <li>Tổng đài chăm sóc khách hàng</li>
                        <li>Hướng dẫn chọn size</li>
                    </ul>
                </div>

                {/* Cột 4: Tài liệu */}
                <div>
                    <h3 className="font-bold mb-3 uppercase">Tài liệu - Tuyển dụng</h3>
                    <ul className="space-y-2">
                        <li>Tuyển dụng</li>
                    </ul>
                </div>

                {/* Cột 5: Về 5S Fashion */}
                <div>
                    <h3 className="font-bold mb-3 uppercase">Về 5S Fashion</h3>
                    <ul className="space-y-2">
                        <li>Tin tức</li>
                        <li>Hệ thống cửa hàng</li>
                        <li>Về chúng tôi</li>
                    </ul>
                </div>
            </div>
        </footer>
    );
}

export default Footer;

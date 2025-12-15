import { useState } from 'react';
import { Button, Input, message } from 'antd';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { requestVerifyAccount } from '../config/UserRequest';
import { useNavigate } from 'react-router-dom';

function VerifyAccount() {
    const [loading, setLoading] = useState(false);
    const [otp, setOtp] = useState('');
    const navigate = useNavigate();

    const handleVerify = async () => {
        if (!otp || otp.length < 6) {
            return message.error('Vui lòng nhập đầy đủ mã xác minh');
        }
        setLoading(true);
        try {
            await requestVerifyAccount({ otp });
            message.success('Xác minh thành công 🎉');
            setTimeout(() => {
                window.location.reload();
            }, 1000);
            navigate('/');

            setLoading(false);
        } catch (error) {
            setLoading(false);
            message.error(error.response?.data?.message || 'Xác minh thất bại. Vui lòng thử lại.');
        }
    };

    return (
        <div className="min-h-screen flex flex-col">
            {/* Header */}
            <header>
                <Header />
            </header>

            {/* Main content */}
            <main className="flex-1 flex items-center justify-center bg-gray-50 px-4">
                <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
                    <h1 className="text-2xl font-semibold text-gray-800 mb-2 text-center">Xác minh tài khoản</h1>
                    <p className="text-gray-500 text-sm mb-6 text-center">
                        Vui lòng nhập mã xác minh 6 số đã được gửi đến email hoặc số điện thoại của bạn.
                    </p>

                    {/* Input OTP */}
                    <div className="flex justify-center mb-6">
                        <Input.OTP length={6} value={otp} onChange={(val) => setOtp(val)} size="large" />
                    </div>

                    {/* Button xác minh */}
                    <Button
                        type="primary"
                        block
                        loading={loading}
                        onClick={handleVerify}
                        className="!bg-red-500 hover:!bg-red-600 !h-11 text-base rounded-xl"
                    >
                        Xác minh
                    </Button>

                    {/* Nút gửi lại */}
                    <p className="text-center text-sm text-gray-500 mt-4">
                        Chưa nhận được mã?{' '}
                        <button
                            onClick={() => message.info('Mã mới đã được gửi')}
                            className="text-red-500 hover:underline"
                        >
                            Gửi lại
                        </button>
                    </p>
                </div>
            </main>

            {/* Footer */}
            <footer>
                <Footer />
            </footer>
        </div>
    );
}

export default VerifyAccount;

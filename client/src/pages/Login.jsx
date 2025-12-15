import React, { useEffect, useState } from 'react';
import { Form, Input, Button, Checkbox } from 'antd';
import { MailOutlined, LockOutlined } from '@ant-design/icons';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Link, useNavigate } from 'react-router-dom';
import { requestLogin, requestLoginGoogle } from '../config/UserRequest';
import { toast } from 'react-toastify';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';

function Login() {
    useEffect(() => {
        document.title = 'Đăng nhập - 5S Fashion';
    }, []);

    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleSuccess = async (response) => {
        const { credential } = response; // Nhận ID Token từ Google
        try {
            const data = {
                credential,
            };
            const res = await requestLoginGoogle(data);
            toast.success(res.message);
            setTimeout(() => {
                window.location.reload();
            }, 1000);
            navigate('/');
        } catch (error) {
            console.error('Login failed', error);
        }
    };

    const onFinish = async (values) => {
        setLoading(true);
        try {
            await requestLogin(values);
            setTimeout(() => {
                navigate('/verify-account');
            }, 1000);
            toast.success('Vui lòng xác thực bước 2');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    const onFinishFailed = (errorInfo) => {
        console.log('Failed:', errorInfo);
    };

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            {/* Header */}
            <header>
                <Header />
            </header>

            {/* Main */}
            <main className="flex-grow flex items-center justify-center px-4 mt-4 mb-4">
                <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md">
                    <h2 className="text-2xl font-bold text-center mb-6">Đăng nhập</h2>
                    <Form
                        name="login"
                        initialValues={{ remember: true }}
                        onFinish={onFinish}
                        onFinishFailed={onFinishFailed}
                        layout="vertical"
                    >
                        {/* Email */}
                        <Form.Item
                            name="email"
                            label="Email"
                            rules={[{ required: true, message: 'Vui lòng nhập email!' }]}
                        >
                            <Input prefix={<MailOutlined />} placeholder="Nhập email" className="py-2" />
                        </Form.Item>

                        {/* Password */}
                        <Form.Item
                            name="password"
                            label="Mật khẩu"
                            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
                        >
                            <Input.Password prefix={<LockOutlined />} placeholder="Nhập mật khẩu" className="py-2" />
                        </Form.Item>

                        {/* Remember + Forgot */}
                        <div className="flex justify-between items-center mb-4">
                            <Link to="/forgot-password" className="text-blue-600 hover:underline">
                                Quên mật khẩu?
                            </Link>
                        </div>

                        {/* Submit */}
                        <Form.Item>
                            <Button
                                type="primary"
                                htmlType="submit"
                                className="w-full h-10 rounded-lg bg-blue-600 hover:bg-blue-700"
                                loading={loading}
                            >
                                Đăng nhập
                            </Button>
                        </Form.Item>
                    </Form>

                    <div style={{ marginTop: '20px' }}>
                        <GoogleOAuthProvider clientId={import.meta.env.VITE_CLIENT_ID}>
                            <GoogleLogin onSuccess={handleSuccess} onError={() => console.log('Login Failed')} />
                        </GoogleOAuthProvider>
                    </div>

                    {/* Register link */}
                    <p className="text-center text-gray-600 mt-4">
                        Chưa có tài khoản?{' '}
                        <Link to="/register" className="text-blue-600 hover:underline">
                            Đăng ký ngay
                        </Link>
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

export default Login;

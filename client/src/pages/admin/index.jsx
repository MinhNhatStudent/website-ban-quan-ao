import { useState, useEffect } from 'react';
import { Layout, theme, ConfigProvider } from 'antd';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ProductManager from './components/ProductManager';
import ManagerCategory from './components/CategoryManager';
import CouponManagement from './components/CouponManagement';
import OrderHistoryAdmin from './components/OrderHistoryAdmin';
import UserManagement from './components/UserManagement';
import BlogAdmin from './components/BlogAdmin';
import Dashboard from './components/Dashboard';

const { Content } = Layout;
const { useToken } = theme;

function Admin() {
    const [collapsed, setCollapsed] = useState(false);
    const { token } = useToken();

    // Default route is dashboard
    const [activeTab, setActiveTab] = useState('dashboard');

    // Add custom styles to the document

    // Render content based on active tab
    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return <Dashboard />;
            case 'products':
                return <ProductManager token={token} />;
            case 'categories':
                return <ManagerCategory />;
            case 'orders':
                return <OrderHistoryAdmin />;
            case 'users':
                return <UserManagement />;
            case 'coupons':
                return <CouponManagement />;
            case 'blog':
                return <BlogAdmin />;
            default:
                return <OrderHistoryAdmin token={token} />;
        }
    };

    return (
        <ConfigProvider>
            <Layout className="min-h-screen">
                <Sidebar collapsed={collapsed} token={token} activeTab={activeTab} setActiveTab={setActiveTab} />

                <Layout style={{ background: '#f5f7fa' }}>
                    <Header collapsed={collapsed} setCollapsed={setCollapsed} token={token} />

                    <Content
                        className="p-6 overflow-y-auto scrollbar-thin"
                        style={{
                            minHeight: 'calc(100vh - 72px)',
                            maxHeight: 'calc(100vh - 72px)',
                            overflow: 'auto',
                        }}
                    >
                        <div className="max-w-screen-2xl mx-auto">{renderContent()}</div>
                    </Content>
                </Layout>
            </Layout>
        </ConfigProvider>
    );
}

export default Admin;

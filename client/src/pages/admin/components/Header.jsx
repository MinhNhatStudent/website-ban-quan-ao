import { Layout, Button, Badge, Avatar, Dropdown, Input, Space } from 'antd';
import {
    MenuUnfoldOutlined,
    MenuFoldOutlined,
    BellOutlined,
    UserOutlined,
    SearchOutlined,
    SettingOutlined,
    LogoutOutlined,
    UserSwitchOutlined,
} from '@ant-design/icons';

const { Header: AntHeader } = Layout;
const { Search } = Input;

function Header({}) {
    return (
        <AntHeader
            className="flex items-center justify-between px-6"
            style={{
                background: 'white',
                height: 72,
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02)',
                padding: '0 24px',
                position: 'sticky',
                top: 0,
                zIndex: 10,
            }}
        ></AntHeader>
    );
}

export default Header;

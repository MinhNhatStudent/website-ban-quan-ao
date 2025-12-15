import { Table, Button, Space, Modal, Form, Input, Switch, message } from 'antd';
import { useState } from 'react';
import {
    requestCreateCategory,
    requestDeleteCategory,
    requestGetAllCategory,
    requestUpdateCategory,
} from '../../../config/CategoryRequest';
import { useEffect } from 'react';

function ManagerCategory() {
    const [categories, setCategories] = useState([]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentCategory, setCurrentCategory] = useState(null);
    const [form] = Form.useForm();

    useEffect(() => {
        const fetchData = async () => {
            const res = await requestGetAllCategory();
            setCategories(res.metadata);
        };
        fetchData();
    }, []);

    const columns = [
        {
            title: 'Tên danh mục',
            dataIndex: 'nameCategory',
            key: 'nameCategory',
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button type="primary" onClick={() => handleEdit(record)}>
                        Sửa
                    </Button>
                    <Button danger onClick={() => handleDelete(record.id)}>
                        Xóa
                    </Button>
                </Space>
            ),
        },
    ];

    const handleAdd = () => {
        setCurrentCategory(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleEdit = (category) => {
        setCurrentCategory(category);
        form.setFieldsValue({
            nameCategory: category.nameCategory,
        });
        setIsModalOpen(true);
    };

    const handleDelete = (id) => {
        Modal.confirm({
            title: 'Xác nhận',
            content: 'Bạn có chắc chắn muốn xóa danh mục này?',
            onOk: async () => {
                await requestDeleteCategory(id);
                setCategories(categories.filter((item) => item.id !== id));
                message.success('Xóa danh mục thành công');
            },
        });
    };

    const handleOk = () => {
        form.validateFields().then(async (values) => {
            const newCategory = {
                id: currentCategory ? currentCategory.id : categories.length + 1,
                nameCategory: values.nameCategory,
            };

            if (currentCategory) {
                const res = await requestUpdateCategory(currentCategory.id, newCategory);
                setCategories(categories.map((item) => (item.id === currentCategory.id ? res.metadata : item)));
                message.success('Cập nhật danh mục thành công');
            } else {
                const res = await requestCreateCategory(newCategory);
                setCategories([...categories, res.metadata]);
                message.success('Thêm danh mục thành công');
            }

            setIsModalOpen(false);
        });
    };

    const handleCancel = () => {
        setIsModalOpen(false);
    };

    return (
        <div>
            <div className="mb-4 flex justify-between items-center">
                <h1 className="text-2xl font-bold">Quản lý danh mục</h1>
                <Button type="primary" onClick={handleAdd}>
                    Thêm danh mục
                </Button>
            </div>

            <Table columns={columns} dataSource={categories} rowKey="id" bordered className="shadow-md" />

            <Modal
                title={currentCategory ? 'Sửa danh mục' : 'Thêm danh mục'}
                open={isModalOpen}
                onOk={handleOk}
                onCancel={handleCancel}
                okText={currentCategory ? 'Cập nhật' : 'Thêm'}
                cancelText="Hủy"
            >
                <Form form={form} layout="vertical">
                    <Form.Item
                        name="nameCategory"
                        label="Tên danh mục"
                        rules={[{ required: true, message: 'Vui lòng nhập tên danh mục' }]}
                    >
                        <Input placeholder="Nhập tên danh mục" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
}

export default ManagerCategory;

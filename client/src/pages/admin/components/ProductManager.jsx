import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Popconfirm, Select, Upload, Space } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import { v4 as uuidv4 } from 'uuid';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { requestGetAllCategory } from '../../../config/CategoryRequest';
import {
    requestCreateProduct,
    requestDeleteProduct,
    requestGetAllProducts,
    requestUpdateProduct,
    requestUploadImage,
} from '../../../config/ProductRequest';
import { toast } from 'react-toastify';

function ProductManager() {
    const [products, setProducts] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [dataCategory, setDataCategory] = useState([]);
    const [form] = Form.useForm();

    const fetchDataProduct = async () => {
        try {
            const res = await requestGetAllProducts();
            setProducts(res.metadata || []);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        (async () => {
            try {
                const cats = await requestGetAllCategory();
                setDataCategory(cats.metadata || []);
                await fetchDataProduct();
            } catch (e) {
                console.error(e);
            }
        })();
    }, []);

    const handleAdd = () => {
        setEditingProduct(null);
        form.resetFields();
        setModalVisible(true);
    };

    const handleEdit = (record) => {
        setEditingProduct(record);

        const variantsWithFileList = (record.variants || []).map((v) => ({
            ...v,
            images: v.images
                ? [
                      {
                          uid: '-1',
                          name: v.images,
                          status: 'done',
                          url: `${import.meta.env.VITE_URL_IMAGE}/uploads/products/${v.images}`,
                      },
                  ]
                : [],
            sizes: (v.sizes || []).map((s) => ({
                ...s,
                stock: Number(s.stock || 0),
            })),
        }));

        form.setFieldsValue({
            nameProduct: record.nameProduct,
            priceProduct: Number(record.priceProduct || 0),
            discount: Number(record.discount || 0),
            category: record.category,
            description: record.description || '',
            variants: variantsWithFileList,
        });

        setModalVisible(true);
    };

    const handleDelete = async (id) => {
        try {
            await requestDeleteProduct(id);
            await fetchDataProduct();
            toast.success('Xoá thành công');
        } catch (err) {
            toast.error('Xoá thất bại');
        }
    };

    const handleOk = async () => {
        try {
            const values = await form.validateFields();

            const uploadedVariants = await Promise.all(
                (values.variants || []).map(async (v) => {
                    let imageUrl = null;
                    if (v.images && v.images.length > 0) {
                        const fileItem = v.images[0];
                        if (fileItem.url) imageUrl = fileItem.url.split('/').pop();
                        else {
                            const fd = new FormData();
                            fd.append('image', fileItem.originFileObj);
                            const r = await requestUploadImage(fd);
                            console.log(r);

                            imageUrl = r?.metadata;
                        }
                    }

                    return {
                        id: v.id || uuidv4(),
                        color: v.color,
                        images: imageUrl,
                        sizes: (v.sizes || []).map((s) => ({
                            id: s.id || undefined,
                            size: s.size,
                            stock: Number(s.stock || 0),
                        })),
                    };
                }),
            );

            const payload = {
                nameProduct: values.nameProduct,
                priceProduct: Number(values.priceProduct || 0),
                discount: Number(values.discount || 0),
                category: values.category,
                description: values.description || '',
                variants: uploadedVariants,
            };

            if (editingProduct) {
                await requestUpdateProduct(editingProduct.id, payload);
                toast.success('Cập nhật thành công');
            } else {
                await requestCreateProduct(payload);
                toast.success('Tạo sản phẩm thành công');
            }

            await fetchDataProduct();
            setModalVisible(false);
            form.resetFields();
            setEditingProduct(null);
        } catch (err) {
            console.error(err);
            toast.error('Lỗi khi lưu sản phẩm');
        }
    };

    const columns = [
        { title: 'Tên sản phẩm', dataIndex: 'nameProduct', key: 'nameProduct' },
        {
            title: 'Ảnh',
            dataIndex: 'variants',
            key: 'variants',
            render: (variants) => (
                <img
                    src={`${import.meta.env.VITE_URL_IMAGE}/uploads/products/${variants?.[0]?.images}`}
                    alt=""
                    className="w-16 h-16 object-cover rounded-lg"
                />
            ),
        },
        {
            title: 'Giá',
            dataIndex: 'priceProduct',
            key: 'priceProduct',
            render: (p) => `${Number(p || 0).toLocaleString()} VND`,
        },
        { title: 'Giảm giá', dataIndex: 'discount', key: 'discount', render: (d) => `${Number(d || 0)} %` },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space>
                    <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
                    <Popconfirm title="Bạn có chắc muốn xoá?" onConfirm={() => handleDelete(record.id)}>
                        <Button danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div className="p-6 bg-white rounded-xl shadow-md">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Quản lý sản phẩm</h2>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                    Thêm sản phẩm
                </Button>
            </div>

            <Table rowKey="id" columns={columns} dataSource={products} />

            <Modal
                title={editingProduct ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
                open={modalVisible}
                onOk={handleOk}
                onCancel={() => {
                    setModalVisible(false);
                    form.resetFields();
                    setEditingProduct(null);
                }}
                width={1000}
            >
                <Form form={form} layout="vertical">
                    <div className="grid grid-cols-2 gap-6">
                        <Form.Item name="nameProduct" label="Tên sản phẩm" rules={[{ required: true }]}>
                            <Input />
                        </Form.Item>
                        <Form.Item name="priceProduct" label="Giá" rules={[{ required: true }]}>
                            <InputNumber style={{ width: '100%' }} min={0} />
                        </Form.Item>
                        <Form.Item name="discount" label="Giảm giá (%)">
                            <InputNumber style={{ width: '100%' }} min={0} max={100} />
                        </Form.Item>
                        <Form.Item name="category" label="Loại" rules={[{ required: true }]}>
                            <Select>
                                {dataCategory.map((c) => (
                                    <Select.Option key={c.id} value={c.id}>
                                        {c.nameCategory}
                                    </Select.Option>
                                ))}
                            </Select>
                        </Form.Item>
                    </div>

                    <Form.Item name="description" label="Mô tả">
                        <ReactQuill theme="snow" style={{ height: 250 }} />
                    </Form.Item>

                    <Form.List name="variants">
                        {(variantFields, { add: addVariant, remove: removeVariant }) => (
                            <div className="mt-20">
                                {variantFields.map(({ key: vKey, name: vName, ...vRest }) => (
                                    <div key={vKey} className="p-4 border rounded mb-3">
                                        <div className="grid grid-cols-2 gap-4">
                                            <Form.Item
                                                {...vRest}
                                                name={[vName, 'color']}
                                                label="Màu"
                                                rules={[{ required: true }]}
                                            >
                                                <Input />
                                            </Form.Item>

                                            <Form.Item
                                                {...vRest}
                                                name={[vName, 'images']}
                                                label="Ảnh"
                                                valuePropName="fileList"
                                                getValueFromEvent={(e) => e && e.fileList}
                                            >
                                                <Upload listType="picture-card" maxCount={1} beforeUpload={() => false}>
                                                    <div>
                                                        <UploadOutlined />
                                                        <div style={{ marginTop: 8 }}>Upload</div>
                                                    </div>
                                                </Upload>
                                            </Form.Item>
                                        </div>

                                        <div>
                                            <div className="mb-2 font-medium">Sizes cho biến thể</div>
                                            <Form.List name={[vName, 'sizes']}>
                                                {(sizeFields, { add: addSize, remove: removeSize }) => (
                                                    <>
                                                        {sizeFields.map(({ key: sKey, name: sName, ...sRest }) => (
                                                            <div key={sKey} className="flex gap-2 items-center mb-2">
                                                                <Form.Item
                                                                    {...sRest}
                                                                    name={[sName, 'size']}
                                                                    rules={[{ required: true }]}
                                                                >
                                                                    <Input placeholder="VD: M" style={{ width: 120 }} />
                                                                </Form.Item>
                                                                <Form.Item
                                                                    {...sRest}
                                                                    name={[sName, 'stock']}
                                                                    rules={[{ required: true }]}
                                                                >
                                                                    <InputNumber min={0} />
                                                                </Form.Item>
                                                                <Button danger onClick={() => removeSize(sName)}>
                                                                    Xóa
                                                                </Button>
                                                            </div>
                                                        ))}
                                                        <Button size="small" onClick={() => addSize()}>
                                                            + Thêm size
                                                        </Button>
                                                    </>
                                                )}
                                            </Form.List>
                                        </div>

                                        <div className="flex justify-end mt-3">
                                            <Button danger onClick={() => removeVariant(vName)}>
                                                Xóa biến thể
                                            </Button>
                                        </div>
                                    </div>
                                ))}

                                <Button type="dashed" block onClick={() => addVariant()}>
                                    + Thêm biến thể
                                </Button>
                            </div>
                        )}
                    </Form.List>
                </Form>
            </Modal>
        </div>
    );
}

export default ProductManager;

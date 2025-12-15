const productService = require('../services/product.service');

const { OK } = require('../core/success.response');
const { jwtDecode } = require('jwt-decode');

class ProductController {
    async uploadImage(req, res) {
        const file = req.file;
        if (!file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }
        const result = await productService.uploadImage(file);
        new OK({
            message: 'Upload image thành công',
            metadata: result,
        }).send(res);
    }

    async create(req, res) {
        try {
            const product = await productService.createProduct(req.body);
            new OK({
                message: 'Tạo sản phẩm thành công',
                metadata: product,
            }).send(res);
        } catch (err) {
            res.status(400).json({ success: false, message: err.message });
        }
    }

    async get(req, res) {
        const { id } = jwtDecode(req.cookies.token);

        try {
            const product = await productService.getProductById(req.params.id, id);
            new OK({
                message: 'Lấy chi tiết sản phẩm thành công',
                metadata: product,
            }).send(res);
        } catch (err) {
            res.status(400).json({ success: false, message: err.message });
        }
    }

    async getAll(req, res) {
        try {
            const products = await productService.getAllProducts();
            new OK({
                message: 'Lấy tất cả sản phẩm thành công',
                metadata: products,
            }).send(res);
        } catch (err) {
            res.status(400).json({ success: false, message: err.message });
        }
    }

    async update(req, res) {
        try {
            const product = await productService.updateProduct(req.params.id, req.body);
            new OK({
                message: 'Cập nhật sản phẩm thành công',
                metadata: product,
            }).send(res);
        } catch (err) {
            res.status(400).json({ success: false, message: err.message });
        }
    }

    async delete(req, res) {
        const { id } = req.body;
        try {
            await productService.deleteProduct(id);
            new OK({
                message: 'Xóa sản phẩm thành công',
            }).send(res);
        } catch (err) {
            res.status(400).json({ success: false, message: err.message });
        }
    }

    async filter(req, res) {
        try {
            const { category, price, discount, sort } = req.query;
            const products = await productService.filterProducts(category, price, discount, sort);
            new OK({
                message: 'Lọc sản phẩm thành công',
                metadata: products,
            }).send(res);
        } catch (err) {
            res.status(400).json({ success: false, message: err.message });
        }
    }

    async searchProduct(req, res) {
        const { q } = req.query;
        const products = await productService.searchProduct(q);
        new OK({
            message: 'Tìm kiếm sản phẩm thành công',
            metadata: products,
        }).send(res);
    }
}

module.exports = new ProductController();

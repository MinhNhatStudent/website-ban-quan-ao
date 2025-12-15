const categoryService = require('../services/category.service');

const { OK } = require('../core/success.response');

class categoryController {
    async createCategory(req, res) {
        const { nameCategory } = req.body;
        if (!nameCategory) {
            throw new BadRequestError('Tên danh mục không được để trống');
        }
        const newCategory = await categoryService.create(nameCategory);
        new OK({
            message: 'Tạo danh mục thành công',
            metadata: newCategory,
        }).send(res);
    }

    async getAllCategory(req, res) {
        const categories = await categoryService.getAll();
        new OK({
            message: 'Lấy danh sách danh mục thành công',
            metadata: categories,
        }).send(res);
    }

    async updateCategory(req, res) {
        const { id } = req.params;
        const { nameCategory } = req.body;
        if (!nameCategory) {
            throw new BadRequestError('Tên danh mục  không được để trống');
        }
        const category = await categoryService.update(id, nameCategory);
        new OK({
            message: 'Cập nhật danh mục thành công',
            metadata: category,
        }).send(res);
    }

    async deleteCategory(req, res) {
        const { id } = req.params;
        await categoryService.delete(id);
        new OK({
            message: 'Xóa danh mục thành công',
        }).send(res);
    }
}

module.exports = new categoryController();

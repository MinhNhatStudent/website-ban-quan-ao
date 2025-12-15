const modelCategory = require('../models/category.model');

class categoryService {
    async create(nameCategory) {
        const newCategory = await modelCategory.create({
            nameCategory: nameCategory,
        });
        return newCategory;
    }

    async getAll() {
        const categories = await modelCategory.findAll();
        return categories;
    }

    async update(id, nameCategory) {
        const category = await modelCategory.findByPk(id);
        if (!category) {
            throw new Error('Danh mục không tồn tại');
        }
        category.nameCategory = nameCategory;
        await category.save();
        return category;
    }

    async delete(id) {
        const category = await modelCategory.findByPk(id);
        if (!category) {
            throw new Error('Danh mục không tồn tại');
        }
        await category.destroy();
        return category;
    }
}

module.exports = new categoryService();

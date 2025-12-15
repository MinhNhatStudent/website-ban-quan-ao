const { BadRequestError } = require('../core/error.response');
const { OK } = require('../core/success.response');

const blogService = require('../services/blog.service');

class BlogController {
    async uploadImage(req, res, next) {
        const { file } = req;
        if (!file) {
            return next(new BadRequestError('Không có file'));
        }
        const result = await blogService.uploadImage(file);
        new OK({
            message: 'Tải lên ảnh thành công',
            metadata: result,
        }).send(res);
    }

    async createBlog(req, res) {
        const { title, content, image } = req.body;
        const result = await blogService.createBlog(title, content, image);
        new OK({
            message: 'Tạo bài viết thành công',
            metadata: result,
        }).send(res);
    }

    async getAllBlog(req, res) {
        const result = await blogService.getAllBlog();
        new OK({
            message: 'Lấy tất cả bài viết thành công',
            metadata: result,
        }).send(res);
    }

    async updateBlog(req, res) {
        const { id } = req.params;
        const { title, content, image } = req.body;
        const result = await blogService.updateBlog(id, title, content, image);
        new OK({
            message: 'Cập nhật bài viết thành công',
            metadata: result,
        }).send(res);
    }

    async deleteBlog(req, res) {
        const { id } = req.params;
        const result = await blogService.deleteBlog(id);
        new OK({
            message: 'Xóa bài viết thành công',
            metadata: result,
        }).send(res);
    }

    async getBlogById(req, res) {
        const { id } = req.params;
        const result = await blogService.getBlogById(id);
        new OK({
            message: 'Lấy bài viết thành công',
            metadata: result,
        }).send(res);
    }
}

module.exports = new BlogController();

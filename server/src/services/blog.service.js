const Blog = require('../models/blog.model');

class BlogService {
    async uploadImage(file) {
        return file.filename;
    }

    async createBlog(title, content, image) {
        const blog = await Blog.create({ title, content, image });
        return blog;
    }

    async getAllBlog() {
        const blogs = await Blog.findAll();
        return blogs;
    }

    async updateBlog(id, title, content, image) {
        const blog = await Blog.findByPk(id);
        if (!blog) {
            throw new Error('Bài viết không tồn tại');
        }
        blog.title = title;
        blog.content = content;
        blog.image = image;
        await blog.save();
        return blog;
    }

    async deleteBlog(id) {
        const blog = await Blog.findByPk(id);
        if (!blog) {
            throw new Error('Bài viết không tồn tại');
        }
        await blog.destroy();
        return blog;
    }

    async getBlogById(id) {
        const blog = await Blog.findByPk(id);
        if (!blog) {
            throw new Error('Bài viết không tồn tại');
        }
        return blog;
    }
}

module.exports = new BlogService();

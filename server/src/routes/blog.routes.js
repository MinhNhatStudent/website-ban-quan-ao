const express = require('express');
const router = express.Router();

const { authUser } = require('../auth/checkAuth');

const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'src/uploads/blogs');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});

var upload = multer({ storage: storage });

const controllerBlog = require('../controllers/blog.controller');

router.post('/upload-image', authUser, upload.single('image'), controllerBlog.uploadImage);
router.post('/create', authUser, controllerBlog.createBlog);
router.get('/admin', authUser, controllerBlog.getAllBlog);
router.put('/update/:id', authUser, controllerBlog.updateBlog);
router.delete('/delete/:id', authUser, controllerBlog.deleteBlog);
router.get('/detail/:id', controllerBlog.getBlogById);

module.exports = router;

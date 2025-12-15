const express = require('express');
const router = express.Router();

const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'src/uploads/products');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});

var upload = multer({ storage: storage });

const { authUser, asyncHandler } = require('../auth/checkAuth');

const controllerProduct = require('../controllers/product.controller');

router.post('/upload-image', authUser, upload.single('image'), asyncHandler(controllerProduct.uploadImage));
router.post('/create', authUser, asyncHandler(controllerProduct.create));
router.get('/all', asyncHandler(controllerProduct.getAll));
router.delete('/delete', authUser, asyncHandler(controllerProduct.delete));
router.put('/update/:id', authUser, asyncHandler(controllerProduct.update));
router.get('/search', asyncHandler(controllerProduct.searchProduct));
router.get('/filter', asyncHandler(controllerProduct.filter));

router.get('/detail/:id', asyncHandler(controllerProduct.get));

module.exports = router;

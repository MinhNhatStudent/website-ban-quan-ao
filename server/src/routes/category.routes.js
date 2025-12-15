const express = require('express');
const router = express.Router();

const { authUser, asyncHandler, authAdmin } = require('../auth/checkAuth');

const controllerCategory = require('../controllers/category.controller');

router.post('/create', asyncHandler(controllerCategory.createCategory));
router.get('/getAll', asyncHandler(controllerCategory.getAllCategory));
router.put('/update/:id', asyncHandler(controllerCategory.updateCategory));
router.delete('/delete/:id', asyncHandler(controllerCategory.deleteCategory));

module.exports = router;

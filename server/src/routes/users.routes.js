const express = require('express');
const router = express.Router();

const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'src/uploads/avatars');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});

var upload = multer({ storage: storage });

const { authUser, asyncHandler } = require('../auth/checkAuth');

const controllerUser = require('../controllers/user.controller');

router.post('/register', asyncHandler(controllerUser.createUser));
router.post('/login', asyncHandler(controllerUser.login));
router.get('/auth', authUser, asyncHandler(controllerUser.auth));
router.get('/refresh-token', asyncHandler(controllerUser.refreshToken));
router.get('/logout', authUser, asyncHandler(controllerUser.logout));
router.post('/update-user', authUser, asyncHandler(controllerUser.updateUser));
router.post('/login-google', asyncHandler(controllerUser.loginGoogle));
router.post('/forgot-password', asyncHandler(controllerUser.forgotPassword));
router.post('/reset-password', asyncHandler(controllerUser.resetPassword));
router.post('/upload-avatar', authUser, upload.single('avatar'), asyncHandler(controllerUser.uploadAvatar));
router.post('/verify-account', asyncHandler(controllerUser.verifyAccount));
router.get('/message', authUser, asyncHandler(controllerUser.getMessage));
router.post('/login-google', asyncHandler(controllerUser.loginGoogle));

router.get('/watch-products', authUser, asyncHandler(controllerUser.getWatchProducts));

router.get('/admin', authUser, asyncHandler(controllerUser.getAllUser));
router.put('/admin/:id', authUser, asyncHandler(controllerUser.updateUserAdmin));

router.get('/admin/statistic', authUser, asyncHandler(controllerUser.getStatistic));

module.exports = router;

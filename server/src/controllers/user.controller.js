const { BadRequestError } = require('../core/error.response');
const { OK } = require('../core/success.response');
const UserService = require('../services/user.service');

const { connect } = require('../config/connectDB');
const userService = require('../services/user.service');

const modelWatchProduct = require('../models/watchProduct.model');

function setCookie(res, token, refreshToken) {
    // Cookie token
    res.cookie('token', token, {
        httpOnly: true,
        secure: true,
        sameSite: 'Strict',
        maxAge: 24 * 60 * 60 * 1000,
    });

    // Cookie trạng thái login
    res.cookie('logged', 1, {
        httpOnly: false,
        secure: true,
        sameSite: 'Strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Cookie refreshToken
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'Strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
}

function setCookieOtp(tokenVerify, type, res) {
    res.cookie(type, tokenVerify, {
        httpOnly: false,
        secure: true,
        sameSite: 'Strict',
        maxAge: 10 * 60 * 1000,
    });
}

class UserController {
    async createUser(req, res) {
        const { fullName, email, password } = req.body;
        if (!fullName || !email || !password) {
            throw new BadRequestError('Vui lòng nhập đầy đủ thông tin');
        }

        const newUser = await UserService.createUser({ fullName, email, password });

        return new OK({ message: 'Đăng ký thành công', metadata: newUser }).send(res);
    }

    async login(req, res) {
        const { email, password } = req.body;
        if (!email || !password) {
            throw new BadRequestError('Vui lòng nhập đầy đủ thông tin');
        }
        const data = {
            email,
            password,
        };
        const { type, tokenVerify } = await UserService.login(data);
        setCookieOtp(tokenVerify, type, res);
        return new OK({ message: 'success', metadata: { tokenVerify } }).send(res);
    }

    async auth(req, res) {
        const { id } = req.user;
        const data = await UserService.authUser(id);
        new OK({
            message: 'success',
            metadata: data,
        }).send(res);
    }

    async logout(req, res) {
        const { id } = req.user;
        const { status } = await UserService.logout(id);
        if (status === 200) {
            res.clearCookie('token');
            res.clearCookie('refreshToken');
            res.clearCookie('logged');
            return new OK({ message: 'success' }).send(res);
        } else {
            throw new BadRequestError('Đăng xuất thất bại');
        }
    }

    async refreshToken(req, res) {
        const { refreshToken } = req.cookies;
        if (!refreshToken) {
            throw new BadRequestError('Vui lòng đăng nhập lại');
        }
        const { token } = await UserService.refreshToken(refreshToken);

        res.cookie('token', token, {
            httpOnly: true, // Chặn truy cập từ JavaScript (bảo mật hơn)
            secure: true, // Chỉ gửi trên HTTPS (để đảm bảo an toàn)
            sameSite: 'Strict', // Chống tấn công CSRF
            maxAge: 15 * 60 * 1000, // 15 phút
        });

        res.cookie('logged', 1, {
            httpOnly: false, // Chặn truy cập từ JavaScript (bảo mật hơn)
            secure: true, // Chỉ gửi trên HTTPS (để đảm bảo an toàn)
            sameSite: 'Strict', // Chống tấn công CSRF
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
        });

        const data = {
            token,
        };

        return new OK({ message: 'success', metadata: data }).send(res);
    }

    async getAllUser(req, res) {
        const data = await UserService.getAllUser(req, res);
        new OK({ message: 'success', metadata: data }).send(res);
    }

    async updateUserAdmin(req, res) {
        const { id } = req.params;
        const data = await UserService.updateUserAdmin(id, req.body);
        new OK({ message: 'success', metadata: data }).send(res);
    }

    async deleteUser(req, res) {
        const { id } = req.params;
        const data = await UserService.deleteUser(id);
        new OK({ message: 'success', metadata: data }).send(res);
    }

    async changePassword(req, res) {
        const { id } = req.user;
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            throw new BadRequestError('Vui lòng nhập đầy đủ thông tin');
        }
        const data = {
            currentPassword,
            newPassword,
        };
        const newData = await UserService.changePassword(id, data);
        new OK({ message: 'success', metadata: newData }).send(res);
    }

    async updateUser(req, res) {
        const { id } = req.user;
        const { fullName, address, phone, birthDay, email } = req.body;

        const data = {
            fullName,
            address,
            phone,
            birthDay,
            email,
        };
        const newData = await UserService.updateUser(id, data);
        new OK({ message: 'success', metadata: newData }).send(res);
    }

    async uploadAvatar(req, res) {
        const { id } = req.user;
        const { filename } = req.file;
        const data = await UserService.uploadAvatar(id, filename);
        new OK({ message: 'success', metadata: data }).send(res);
    }

    async loginGoogle(req, res) {
        const { credential } = req.body;
        const { token, refreshToken } = await UserService.loginGoogle(credential);
        setCookie(res, token, refreshToken);
        new OK({ message: 'success', metadata: { token, refreshToken } }).send(res);
    }

    async forgotPassword(req, res) {
        const { email } = req.body;
        const { token, type } = await UserService.forgotPassword(email);
        setCookieOtp(token, type, res);
        new OK({ message: 'success', metadata: { token } }).send(res);
    }

    async resetPassword(req, res) {
        const token = req.cookies.forgotpassword;
        const { otp, newPassword } = req.body;
        const data = await UserService.resetPassword(token, otp, newPassword);
        new OK({ message: 'success', metadata: data }).send(res);
    }

    async getStatistic(req, res) {
        try {
            const { Op } = require('sequelize');
            const { connect } = require('../config/connectDB');
            const modelPayments = require('../models/payment.model');
            const { Product } = require('../models/product.model');
            const modelUser = require('../models/users.model');

            // --- Thống kê tổng quan ---
            const totalCustomers = await modelUser.count();
            const totalOrders = await modelPayments.count();
            const totalRevenue = (await modelPayments.sum('totalPrice', { where: { status: 'success' } })) || 0;
            const totalProducts = await Product.count();

            // --- Ngày tháng ---
            const currentDate = new Date();
            const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
            const firstDayOfLastMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
            const lastDayOfLastMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0);
            lastDayOfLastMonth.setHours(23, 59, 59, 999);

            // --- Khách hàng ---
            const customersThisMonth = await modelUser.count({
                where: { createdAt: { [Op.gte]: firstDayOfMonth } },
            });
            const customersLastMonth = await modelUser.count({
                where: { createdAt: { [Op.between]: [firstDayOfLastMonth, lastDayOfLastMonth] } },
            });

            // --- Đơn hàng ---
            const ordersThisMonth = await modelPayments.count({
                where: { createdAt: { [Op.gte]: firstDayOfMonth } },
            });
            const ordersLastMonth = await modelPayments.count({
                where: { createdAt: { [Op.between]: [firstDayOfLastMonth, lastDayOfLastMonth] } },
            });

            // --- Doanh thu ---
            const revenueThisMonth =
                (await modelPayments.sum('totalPrice', {
                    where: { status: 'success', createdAt: { [Op.gte]: firstDayOfMonth } },
                })) || 0;

            const revenueLastMonth =
                (await modelPayments.sum('totalPrice', {
                    where: {
                        status: 'success',
                        createdAt: { [Op.between]: [firstDayOfLastMonth, lastDayOfLastMonth] },
                    },
                })) || 0;

            // --- Sản phẩm ---
            const productsThisMonth = await Product.count({
                where: { createdAt: { [Op.gte]: firstDayOfMonth } },
            });
            const productsLastMonth = await Product.count({
                where: { createdAt: { [Op.between]: [firstDayOfLastMonth, lastDayOfLastMonth] } },
            });

            // --- Tăng trưởng ---
            const calcGrowth = (curr, prev) => (prev === 0 ? 100 : ((curr - prev) / prev) * 100);

            const customerGrowth = calcGrowth(customersThisMonth, customersLastMonth);
            const orderGrowth = calcGrowth(ordersThisMonth, ordersLastMonth);
            const revenueGrowth = calcGrowth(revenueThisMonth, revenueLastMonth);
            const productGrowth = calcGrowth(productsThisMonth, productsLastMonth);

            // --- Doanh thu theo tháng ---
            const monthlyStats = await Promise.all(
                Array.from({ length: 12 }, async (_, index) => {
                    const month = index + 1;
                    const startDate = new Date(currentDate.getFullYear(), month - 1, 1);
                    const endDate = new Date(currentDate.getFullYear(), month, 0);

                    const revenue =
                        (await modelPayments.sum('totalPrice', {
                            where: {
                                status: 'success',
                                createdAt: {
                                    [Op.between]: [startDate, endDate],
                                },
                            },
                        })) || 0;

                    // Giả định lợi nhuận là 60% doanh thu
                    const profit = revenue * 0.6;

                    const orders = await modelPayments.count({
                        where: {
                            createdAt: {
                                [Op.between]: [startDate, endDate],
                            },
                        },
                    });
                    return {
                        month: `T${month}`,
                        revenue, // Chuyển đổi sang triệu
                        profit, // Chuyển đổi sang triệu
                        orders,
                    };
                }),
            );

            // --- Top sản phẩm bán chạy ---
            const topProducts = await modelPayments.findAll({
                attributes: [
                    'productId',
                    [connect.fn('COUNT', connect.col('productId')), 'soldCount'],
                    [connect.fn('SUM', connect.col('quantity')), 'totalQuantity'],
                ],
                where: { status: 'success' },
                group: ['productId'],
                order: [[connect.literal('totalQuantity'), 'DESC']],
                limit: 4,
                include: [{ model: Product, as: 'product', attributes: ['nameProduct'], required: true }],
            });

            // --- Đơn hàng gần đây ---
            const recentOrdersRaw = await modelPayments.findAll({
                attributes: ['idPayment', 'fullName', 'totalPrice', 'status', 'createdAt'],
                order: [['createdAt', 'DESC']],
                limit: 20,
                include: [{ model: Product, as: 'product', attributes: ['nameProduct'], required: true }],
            });

            const ordersMap = {};
            recentOrdersRaw.forEach((item) => {
                if (!ordersMap[item.idPayment]) {
                    ordersMap[item.idPayment] = {
                        idPayment: item.idPayment,
                        customer: item.fullName,
                        amount: item.totalPrice,
                        status:
                            item.status === 'success'
                                ? 'Hoàn thành'
                                : item.status === 'shipping'
                                ? 'Đang giao'
                                : item.status === 'confirm'
                                ? 'Đang xử lý'
                                : 'Chờ xử lý',
                        avatar: item.fullName
                            .split(' ')
                            .map((name) => name[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase(),
                        products: [],
                        createdAt: item.createdAt,
                    };
                }
                if (item.product) {
                    ordersMap[item.idPayment].products.push(item.product.nameProduct);
                }
            });

            const recentOrders = Object.values(ordersMap)
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 4);

            // --- Trả về ---
            new OK({
                message: 'Lấy thống kê thành công',
                metadata: {
                    stats: {
                        customers: {
                            count: totalCustomers,
                            growth: +customerGrowth.toFixed(2),
                            isPositive: customerGrowth > 0,
                        },
                        orders: { count: totalOrders, growth: +orderGrowth.toFixed(2), isPositive: orderGrowth > 0 },
                        revenue: {
                            count: totalRevenue,
                            growth: +revenueGrowth.toFixed(2),
                            isPositive: revenueGrowth > 0,
                        },
                        products: {
                            count: totalProducts,
                            growth: +productGrowth.toFixed(2),
                            isPositive: productGrowth > 0,
                        },
                    },
                    monthlyData: monthlyStats,
                    topProducts: topProducts.map((product) => ({
                        name: product.product.nameProduct,
                        value: Math.round(
                            (product.get('totalQuantity') /
                                topProducts.reduce((sum, p) => sum + parseInt(p.get('totalQuantity')), 0)) *
                                100,
                        ),
                    })),
                    recentOrders,
                },
            }).send(res);
        } catch (error) {
            console.error('Error in getStatistic:', error);
            throw new BadRequestError('Có lỗi xảy ra khi lấy thống kê');
        }
    }

    async getMessage(req, res) {
        const { id } = req.user;
        const data = await userService.getMessage(id);
        new OK({
            message: 'sucssess',
            metadata: data,
        }).send(res);
    }

    async getWatchProducts(req, res) {
        const { id } = req.user;
        const data = await userService.getWatchProducts(id);
        new OK({
            message: 'success',
            metadata: data,
        }).send(res);
    }

    async verifyAccount(req, res) {
        const { verifyaccount } = req.cookies;
        const { otp } = req.body;
        if (!otp) {
            throw new BadRequestError('Vui lòng nhập đầy đủ thông tin');
        }
        console.log(verifyaccount);

        const { token, refreshToken } = await UserService.verifyAccount(verifyaccount, otp);
        setCookie(res, token, refreshToken);
        res.clearCookie('verifyaccount');
        new OK({ message: 'success', metadata: { token, refreshToken } }).send(res);
    }
}

module.exports = new UserController();

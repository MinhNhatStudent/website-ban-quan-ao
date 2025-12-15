const modelUser = require('../models/users.model');
const modelApiKey = require('../models/apiKey.model');
const modeMessage = require('../models/message.model');
const modelWatchProduct = require('../models/watchProduct.model');
const { Product, ProductVariant, ProductSize } = require('../models/product.model');

const { createToken, createRefreshToken, createApiKey, verifyToken } = require('../utils/jwt');
const { jwtDecode } = require('jwt-decode');
const jwt = require('jsonwebtoken');

const sendMailForgotPassword = require('../utils/email/sendMailForgotPassword');
const { ConflictRequestError, BadRequestError } = require('../core/error.response');

const otpGenerator = require('otp-generator');
const bcrypt = require('bcrypt');
const CryptoJS = require('crypto-js');

require('dotenv').config();

const modelOtp = require('../models/otp.model');
const sendMailVerifyAccount = require('../utils/email/emailVerify');

class UserService {
    async createUser(data) {
        const { fullName, email, password } = data;

        // Check email đã tồn tại chưa
        const findUser = await modelUser.findOne({ where: { email } });
        if (findUser) {
            throw new ConflictRequestError('Email đã tồn tại');
        }

        // Hash password
        const saltRounds = 10;
        const salt = bcrypt.genSaltSync(saltRounds);
        const passwordHash = bcrypt.hashSync(password, salt);

        // Tạo user mới
        const newUser = await modelUser.create({
            fullName,
            email,
            password: passwordHash,
            typeLogin: 'email',
        });

        // Sinh OTP
        // const otp = otpGenerator.generate(6, {
        //     digits: true,
        //     lowerCaseAlphabets: false,
        //     upperCaseAlphabets: false,
        //     specialChars: false,
        // });

        // const otpHash = bcrypt.hashSync(otp, saltRounds);

        // // Xóa OTP cũ trước khi tạo mới (nếu có)
        // await modelOtp.create({ email: newUser.email, otp: otpHash, type: 'verifyaccount' });

        // // Gửi mail verify
        // await sendMailVerifyAccount(newUser.email, otp);

        // // Tạo token verify (5 phút)
        // const tokenVerify = jwt.sign({ email: newUser.email }, process.env.SECRET_CRYPTO, { expiresIn: '5m' });

        // return { type: 'verifyaccount', tokenVerify };

        return newUser;
    }

    async authUser(id) {
        const findUser = await modelUser.findByPk(id);
        if (!findUser) {
            throw new BadRequestError('User không tồn tại');
        }
        const userString = JSON.stringify(findUser);
        const auth = CryptoJS.AES.encrypt(userString, process.env.SECRET_CRYPTO).toString();
        return auth;
    }

    async login(data) {
        const { email, password } = data;
        const user = await modelUser.findOne({ where: { email } });
        if (!user) {
            throw new BadRequestError('Tài khoản hoặc mật khẩu không chính xác');
        }
        if (user.typeLogin === 'google') {
            throw new BadRequestError('Tài khoản đăng nhập bằng Google');
        }

        const checkPassword = await bcrypt.compare(password, user.password);
        if (!checkPassword) {
            throw new BadRequestError('Tài khoản hoặc mật khẩu không chính xác');
        }

        // Sinh OTP
        const otp = otpGenerator.generate(6, {
            digits: true,
            lowerCaseAlphabets: false,
            upperCaseAlphabets: false,
            specialChars: false,
        });

        const otpHash = await bcrypt.hash(otp, 10);

        // Xóa OTP cũ

        // Tạo OTP mới
        await modelOtp.create({
            email: user.email,
            otp: otpHash,
            type: 'verifyaccount',
        });

        // Gửi mail verify
        await sendMailVerifyAccount(user.email, otp);

        // Tạo token verify (5 phút)
        const tokenVerify = jwt.sign({ email: user.email }, process.env.SECRET_CRYPTO, { expiresIn: '5m' });

        return { type: 'verifyaccount', tokenVerify };
    }

    async logout(id) {
        await modelApiKey.destroy({ where: { userId: id } });
        return { status: 200 };
    }

    async refreshToken(refreshToken) {
        const decoded = await verifyToken(refreshToken);

        const user = await modelUser.findOne({ _id: decoded.id });

        const token = await createToken({ id: user._id });
        return { token };
    }

    async getAllUser(req, res) {
        const data = await modelUser.findAll();
        return data;
    }

    async updateUserAdmin(id, data) {
        const { fullName, email, phone, address, role } = data;
        const user = await modelUser.findByPk(id);
        if (!user) {
            throw new BadRequestError('Tài khoản không tồn tại');
        }
        user.fullName = fullName;
        user.email = email;
        user.phone = phone;
        user.address = address;
        user.role = role;
        await user.save();
        return user;
    }

    async deleteUser(id) {
        const user = await modelUser.findOne({ _id: id });
        if (!user) {
            throw new BadRequestError('Tài khoản không tồn tại');
        }
        await user.deleteOne();
        return user;
    }

    async changePassword(id, data) {
        const { currentPassword, newPassword } = data;
        const user = await modelUser.findOne({ _id: id });
        if (!user) {
            throw new BadRequestError('Người dùng không tồn tại');
        }
        const isPasswordValid = bcrypt.compareSync(currentPassword, user.password);
        if (!isPasswordValid) {
            throw new BadRequestError('Mật khẩu hiện tại không chính xác');
        }
        const saltRounds = 10;
        const salt = bcrypt.genSaltSync(saltRounds);
        const passwordHash = bcrypt.hashSync(newPassword, salt);
        user.password = passwordHash;
        await user.save();
        return user;
    }

    async loginGoogle(credential) {
        const dataToken = jwtDecode(credential);
        const user = await modelUser.findOne({ where: { email: dataToken.email } });

        if (user) {
            await createApiKey(user._id);
            const token = await createToken({ id: user._id });
            const refreshToken = await createRefreshToken({ id: user._id });
            return { token, refreshToken };
        } else {
            const newUser = await modelUser.create({
                email: dataToken.email,
                typeLogin: 'google',
                fullName: dataToken.name,
            });
            await createApiKey(newUser._id);
            const token = await createToken({ id: newUser._id });
            const refreshToken = await createRefreshToken({ id: newUser._id });
            return { token, refreshToken };
        }
    }

    async updateUser(id, data) {
        const { fullName, address, phone, birthDay, email } = data;
        const user = await modelUser.findByPk(id);
        if (!user) {
            throw new BadRequestError('Người dùng không tồn tại');
        }
        user.fullName = fullName;
        user.address = address;
        user.phone = phone;
        user.birthDay = birthDay;
        user.email = email;
        await user.save();
        return user;
    }

    async uploadAvatar(id, filename) {
        const user = await modelUser.findByPk(id);
        if (!user) {
            throw new BadRequestError('Người dùng không tồn tại');
        }
        user.avatar = filename;
        await user.save();
        return user;
    }

    async getDashboard() {
        try {
            // 1. Tính tổng doanh thu và % tăng trưởng
            const today = new Date();
            const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
            const twoWeeksAgo = new Date(today.getTime() - 14 * 24 * 60 * 60 * 1000);

            const [currentWeekRevenue, lastWeekRevenue] = await Promise.all([
                Payment.aggregate([
                    {
                        $match: {
                            createdAt: { $gte: lastWeek, $lte: today },
                            status: { $in: ['served'] },
                        },
                    },
                    {
                        $group: {
                            _id: null,
                            total: { $sum: '$totalPrice' },
                        },
                    },
                ]),
                Payment.aggregate([
                    {
                        $match: {
                            createdAt: { $gte: twoWeeksAgo, $lte: lastWeek },
                            status: { $in: ['served'] },
                        },
                    },
                    {
                        $group: {
                            _id: null,
                            total: { $sum: '$totalPrice' },
                        },
                    },
                ]),
            ]);

            const currentWeekTotal = currentWeekRevenue[0]?.total || 0;
            const lastWeekTotal = lastWeekRevenue[0]?.total || 0;
            const revenueGrowth =
                lastWeekTotal === 0 ? 100 : ((currentWeekTotal - lastWeekTotal) / lastWeekTotal) * 100;

            // 2. Thống kê đơn hàng mới và % tăng trưởng
            const [currentWeekOrders, lastWeekOrders] = await Promise.all([
                Payment.countDocuments({
                    createdAt: { $gte: lastWeek, $lte: today },
                }),
                Payment.countDocuments({
                    createdAt: { $gte: twoWeeksAgo, $lte: lastWeek },
                }),
            ]);

            const orderGrowth =
                lastWeekOrders === 0 ? 100 : ((currentWeekOrders - lastWeekOrders) / lastWeekOrders) * 100;

            // 3. Thống kê khách hàng mới và % tăng trưởng
            const [currentWeekUsers, lastWeekUsers] = await Promise.all([
                modelUser.countDocuments({
                    createdAt: { $gte: lastWeek, $lte: today },
                }),
                modelUser.countDocuments({
                    createdAt: { $gte: twoWeeksAgo, $lte: lastWeek },
                }),
            ]);

            const userGrowth = lastWeekUsers === 0 ? 100 : ((currentWeekUsers - lastWeekUsers) / lastWeekUsers) * 100;

            // 4. Tỷ lệ bàn đặt
            const [totalTables, bookedTables] = await Promise.all([
                modelTable.countDocuments({}),
                modelTable.countDocuments({ status: 'unavailable' }),
            ]);

            const tableRate = totalTables === 0 ? 0 : (bookedTables / totalTables) * 100;

            // 5. Doanh thu theo ngày trong tuần
            const revenueByDay = await Payment.aggregate([
                {
                    $match: {
                        createdAt: { $gte: lastWeek, $lte: today },
                        status: { $in: ['served'] },
                    },
                },
                {
                    $group: {
                        _id: { $dateToString: { format: '%d/%m', date: '$createdAt' } },
                        revenue: { $sum: '$totalPrice' },
                    },
                },
                {
                    $sort: { _id: 1 },
                },
                {
                    $project: {
                        name: '$_id',
                        revenue: 1,
                        _id: 0,
                    },
                },
            ]);

            // 6. Món ăn phổ biến
            const popularDishes = await Payment.aggregate([
                {
                    $match: {
                        createdAt: { $gte: lastWeek, $lte: today },
                        status: { $in: ['served'] },
                    },
                },
                { $unwind: '$product' },
                {
                    $group: {
                        _id: '$product.name',
                        value: { $sum: '$product.quantity' },
                    },
                },
                {
                    $project: {
                        name: '$_id',
                        value: 1,
                        _id: 0,
                    },
                },
                { $sort: { value: -1 } },
                { $limit: 5 },
            ]);

            // 7. Thống kê đặt bàn theo giờ
            const bookingByHour = await Payment.aggregate([
                {
                    $match: {
                        createdAt: { $gte: lastWeek, $lte: today },
                    },
                },
                {
                    $group: {
                        _id: { $dateToString: { format: '%H:00', date: '$reservationTime' } },
                        bookings: { $sum: 1 },
                    },
                },
                {
                    $project: {
                        time: '$_id',
                        bookings: 1,
                        _id: 0,
                    },
                },
                { $sort: { time: 1 } },
            ]);

            // 8. Đơn hàng gần đây
            const recentOrders = await Payment.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .populate('userId', 'fullName')
                .lean()
                .then((orders) =>
                    orders.map((order) => ({
                        key: order._id,
                        customer: order.userId.fullName,
                        items: order.product.reduce((sum, item) => sum + item.quantity, 0),
                        total: order.totalPrice,
                        status: order.status,
                        date: order.createdAt,
                    })),
                );

            return {
                overview: {
                    totalRevenue: currentWeekTotal,
                    revenueGrowth,
                    totalOrders: currentWeekOrders,
                    orderGrowth,
                    newUsers: currentWeekUsers,
                    userGrowth,
                    tableRate,
                },
                revenueData: revenueByDay,
                popularDishes,
                bookingData: bookingByHour,
                recentOrders,
            };
        } catch (error) {
            throw new Error('Error getting dashboard data: ' + error.message);
        }
    }

    async loginGoogle(credential) {
        const dataToken = jwtDecode(credential);
        const user = await modelUser.findOne({ email: dataToken.email });

        if (user) {
            await createApiKey(user._id);
            const token = await createToken({ id: user._id });
            const refreshToken = await createRefreshToken({ id: user._id });
            return { token, refreshToken };
        } else {
            const newUser = await modelUser.create({
                email: dataToken.email,
                typeLogin: 'google',
                fullName: dataToken.name,
            });
            await createApiKey(newUser._id);
            const token = await createToken({ id: newUser._id });
            const refreshToken = await createRefreshToken({ id: newUser._id });
            return { token, refreshToken };
        }
    }

    async forgotPassword(email) {
        const user = await modelUser.findOne({ where: { email: email } });
        if (!user) {
            throw new BadRequestError('Tài khoản không tồn tại');
        }

        const token = jwt.sign({ id: user.id }, process.env.SECRET_CRYPTO, { expiresIn: '5m' });

        const otp = otpGenerator.generate(6, {
            digits: true,
            lowerCaseAlphabets: false,
            upperCaseAlphabets: false,
            specialChars: false,
        });

        const saltRounds = 10;

        const otpHash = bcrypt.hashSync(otp, saltRounds);

        await modelOtp.create({ email: user.email, otp: otpHash, type: 'forgotpassword' });

        await sendMailForgotPassword(user.email, otp);

        return { token, type: 'forgotpassword' };
    }

    async resetPassword(token, otpUser, newPassword) {
        const decoded = jwt.verify(token, process.env.SECRET_CRYPTO);
        const user = await modelUser.findByPk(decoded.id);

        if (!user) {
            throw new BadRequestError('Tài khoản không tồn tại');
        }
        const findOtp = await modelOtp.findOne({
            where: { email: user.email, type: 'forgotpassword' },
            order: [['createdAt', 'DESC']],
        });

        if (!findOtp) {
            throw new BadRequestError('Mã OTP không hợp lệ');
        }

        const checkOtp = bcrypt.compareSync(otpUser, findOtp.otp);
        if (!checkOtp) {
            throw new BadRequestError('Mã OTP không hợp lệ');
        }
        const saltRounds = 10;
        const salt = bcrypt.genSaltSync(saltRounds);
        const passwordHash = bcrypt.hashSync(newPassword, salt);
        user.password = passwordHash;
        await user.save();
        await modelOtp.destroy({ where: { email: user.email, type: 'forgotpassword' } });
        return user;
    }

    async getMessage(userId) {
        const messages = await modeMessage.findAll({
            where: { userId: userId },
            order: [['createdAt', 'ASC']], // sắp xếp theo thời gian tăng dần
        });

        return messages;
    }

    async getWatchProducts(userId) {
        const watchProducts = await modelWatchProduct.findAll({
            where: { userId },
            include: [
                {
                    model: Product,
                    as: 'product',
                    include: [
                        {
                            model: ProductVariant,
                            as: 'variants',
                            include: [
                                {
                                    model: ProductSize,
                                    as: 'sizes',
                                },
                            ],
                        },
                    ],
                },
            ],
        });

        return watchProducts;
    }

    async verifyAccount(tokenVerify, otp) {
        const decoded = jwt.verify(tokenVerify, process.env.SECRET_CRYPTO);
        const user = await modelUser.findOne({ where: { email: decoded.email } });
        if (!user) {
            throw new BadRequestError('Tài khoản không tồn tại');
        }
        const findOtp = await modelOtp.findOne({
            where: { email: user.email, type: 'verifyaccount' },
            order: [['createdAt', 'DESC']], // lấy bản ghi mới nhất
        });

        if (!findOtp) {
            throw new BadRequestError('Mã OTP không hợp lệ');
        }
        const checkOtp = bcrypt.compareSync(otp, findOtp.otp);
        if (!checkOtp) {
            throw new BadRequestError('Mã OTP không hợp lệ');
        }
        await createApiKey(user.id);
        const token = await createToken({ id: user.id });
        const refreshToken = await createRefreshToken({ id: user.id });
        await modelOtp.destroy({ where: { email: user.email, type: 'verifyaccount' } });
        return { token, refreshToken };
    }
}

module.exports = new UserService();

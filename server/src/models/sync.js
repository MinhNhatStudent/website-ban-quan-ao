const { connect } = require('../config/connectDB');

const modelUser = require('./users.model');
const { Product } = require('./product.model');
const Payment = require('./payment.model');
const Blog = require('./blog.model');
const Message = require('./message.model');
const PreviewProduct = require('./previewProduct.model');
const WatchProduct = require('./watchProduct.model');
const Otp = require('./otp.model');

// Hàm dọn dẹp dữ liệu không hợp lệ
const cleanupInvalidData = async () => {
    try {
        // Xóa notifications có userId không tồn tại trong users
        await connect.query(`
            DELETE n FROM notications n 
            LEFT JOIN users u ON n.userId = u.id 
            WHERE u.id IS NULL AND n.userId IS NOT NULL
        `);

        // Xóa các bản ghi khác có foreign key không hợp lệ
        await connect.query(`
            DELETE c FROM carts c 
            LEFT JOIN users u ON c.userId = u.id 
            WHERE u.id IS NULL AND c.userId IS NOT NULL
        `);

        await connect.query(`
            DELETE p FROM payments p 
            LEFT JOIN users u ON p.userId = u.id 
            WHERE u.id IS NULL AND p.userId IS NOT NULL
        `);

        console.log('✅ Cleaned up invalid foreign key data');
    } catch (error) {
        console.log('⚠️ Cleanup warning:', error.message);
    }
};

Product.hasMany(PreviewProduct, { foreignKey: 'productId', as: 'previewProducts' });
PreviewProduct.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

PreviewProduct.belongsTo(modelUser, { foreignKey: 'userId', as: 'user' });

WatchProduct.belongsTo(modelUser, { foreignKey: 'userId', as: 'user' });
WatchProduct.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

const sync = async () => {
    try {
        // Bước 1: Dọn dẹp dữ liệu không hợp lệ trước
        await cleanupInvalidData();

        // Bước 2: Sync các bảng parent trước (không có foreign key)
        await modelUser.sync({ alter: true });
        await Product.sync({ alter: true, alter: true });
        await Payment.sync({ alter: true });
        await Blog.sync({ alter: true });
        await Message.sync({ alter: true });
        await Otp.sync({ alter: true, force: true });

        // Bước 4: Sync toàn bộ database với relationships
        await connect.sync({ alter: true });

        console.log('✅ Database synced successfully with relationships');
    } catch (error) {
        console.error('❌ Error syncing database:', error);

        // Thử phương án backup: sync mà không thay đổi cấu trúc
        try {
            console.log('🔄 Trying fallback sync without alter...');
            await connect.sync({ force: false });
            console.log('✅ Fallback sync completed');
        } catch (fallbackError) {
            console.error('❌ Fallback sync also failed:', fallbackError.message);
            throw error;
        }
    }
};

module.exports = sync;

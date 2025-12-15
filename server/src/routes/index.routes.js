const userRoutes = require('./users.routes');
const productRoutes = require('./product.routes');
const categoryRoutes = require('./category.routes');
const cartRoutes = require('./cart.routes');
const counponRoutes = require('./counpon.routes');
const paymentRoutes = require('./payment.routes');
const blogRoutes = require('./blog.routes');
const previewProductRoutes = require('./previewProduct.route');

function routes(app) {
    app.use('/api/users', userRoutes);
    app.use('/api/product', productRoutes);
    app.use('/api/category', categoryRoutes);
    app.use('/api/cart', cartRoutes);
    app.use('/api/counpon', counponRoutes);
    app.use('/api/payment', paymentRoutes);
    app.use('/api/blog', blogRoutes);
    app.use('/api/previewProduct', previewProductRoutes);
}

module.exports = routes;

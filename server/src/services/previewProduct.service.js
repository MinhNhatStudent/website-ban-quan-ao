const previewProduct = require('../models/previewProduct.model');

class PreviewProductService {
    async createPreviewProduct(id, productId, content, rating) {
        const preview = await previewProduct.create({
            userId: id,
            productId,
            content,
            rating,
        });
        return preview;
    }
}

module.exports = new PreviewProductService();

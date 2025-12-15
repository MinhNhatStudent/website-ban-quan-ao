const previewProductService = require('../services/previewProduct.service');

const { OK } = require('../core/success.response');

class PreviewProductController {
    async createPreviewProduct(req, res) {
        const { id } = req.user;
        const { productId, content, rating } = req.body;
        const preview = await previewProductService.createPreviewProduct(id, productId, content, rating);
        new OK({
            message: 'Tạo đánh giá sản phẩm thành công',
            metadata: preview,
        }).send(res);
    }
}

module.exports = new PreviewProductController();

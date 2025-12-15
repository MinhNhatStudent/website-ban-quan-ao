const Groq = require('groq-sdk');
require('dotenv').config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const { Product, ProductVariant, ProductSize } = require('../models/product.model');
const Payment = require('../models/payment.model');
const Message = require('../models/message.model');
const { Op } = require('sequelize');

async function askClothesAssistant(question, userId) {
    const t = await Message.sequelize.transaction();
    try {
        // 1. Lưu tin nhắn user
        await Message.create({ sender: 'user', content: question, userId }, { transaction: t });

        // 2. Lấy danh sách sản phẩm + variant + size
        const products = await Product.findAll({
            include: [
                {
                    model: ProductVariant,
                    as: 'variants',
                    include: [{ model: ProductSize, as: 'sizes' }],
                },
                {
                    model: Payment,
                    as: 'payments',
                },
            ],
        });

        // 3. Format data sản phẩm
        const productData = products
            .map((p) => {
                const totalBuy = p.payments ? p.payments.length : 0;
                const variants = p.variants
                    .map((v) => {
                        const sizes = v.sizes.map((s) => `${s.size} (SL: ${s.stock})`).join(', ');
                        return `Màu: ${v.color}, Ảnh: ${v.images || 'Không có'}, Size: ${sizes}`;
                    })
                    .join('\n  ---\n');

                return `
                    Tên sản phẩm: ${p.nameProduct}
                    Danh mục: ${p.category}
                    Giá gốc: ${p.priceProduct.toLocaleString('vi-VN')}₫
                    Giảm giá: ${p.discount}%
                    Đã bán: ${totalBuy} sản phẩm
                    Mô tả: ${p.description || 'Không có mô tả.'}
                    Biến thể:
                    ${variants}
                    `;
            })
            .join('\n----------------------------------------\n');

        // 4. Prompt cho AI
        const prompt = `
                    Bạn là nhân viên tư vấn bán quần áo online, thân thiện, hiểu biết về thời trang.
                    Nhiệm vụ: trả lời khách hàng một cách tự nhiên, gợi ý sản phẩm phù hợp.

                    Danh sách sản phẩm hiện có:
                    ${productData}

                    Câu hỏi khách hàng: "${question}"

                    Hãy trả lời bằng tiếng Việt, tự nhiên như nhân viên tư vấn shop quần áo.
                    `;

        // 5. Gọi Groq API
        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                {
                    role: 'system',
                    content: 'Bạn là nhân viên bán quần áo chuyên nghiệp, thân thiện và gợi ý khéo léo.',
                },
                { role: 'user', content: prompt },
            ],
            temperature: 0.7,
        });

        const answer = completion.choices[0].message.content;

        // 6. Lưu tin nhắn bot
        await Message.create({ sender: 'bot', content: answer, userId }, { transaction: t });

        await t.commit();
        return answer;
    } catch (error) {
        await t.rollback();
        console.error(error);
        return 'Xin lỗi, đã có lỗi khi xử lý câu hỏi. Vui lòng thử lại sau hoặc liên hệ nhân viên shop.';
    }
}

module.exports = { askClothesAssistant };

const express = require('express');
const app = express();
const port = 3001;

const { connectDB } = require('./config/connectDB');
const sync = require('./models/sync');

const cors = require('cors');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const route = require('./routes/index.routes');
const path = require('path');
const { askClothesAssistant } = require('./utils/chatbot');

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
const { jwtDecode } = require('jwt-decode');

app.use(express.static(path.join(__dirname, '../src')));

connectDB();

sync();

route(app);

app.post('/api/chatbot', async (req, res) => {
    const { question } = req.body;
    const { id } = jwtDecode(req.cookies.token);
    const response = await askClothesAssistant(question, id);
    return res.status(201).json({
        success: true,
        message: 'Câu hỏi đã được gửi thành công',
        data: response,
    });
});

app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        success: false,
        message: err.message || 'Lỗi server',
    });
});

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});

import { useStore } from '../hooks/useStore';
import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { FiSend, FiMessageSquare, FiX, FiUser, FiSmile } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { requestChatbot, requestGetMessage } from '../config/UserRequest';

function Chatbot() {
    const { dataUser } = useStore();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        if (!dataUser?.id) return;
        const fetchMessages = async () => {
            const res = await requestGetMessage();
            setMessages(res.metadata);
        };
        fetchMessages();
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
        if (isOpen && inputRef.current && dataUser?.id) {
            inputRef.current.focus();
        }
    }, [messages, isOpen, dataUser?.id]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!dataUser?.id) {
            const notification = document.createElement('div');
            notification.className =
                'fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-slide-in';
            notification.textContent = 'Vui lòng đăng nhập để sử dụng chatbot!';
            document.body.appendChild(notification);
            setTimeout(() => {
                notification.classList.add('animate-slide-out');
                setTimeout(() => notification.remove(), 300);
            }, 3000);
            return;
        }

        if (!newMessage.trim()) return;

        setMessages((prev) => [...prev, { sender: 'user', content: newMessage, timestamp: new Date() }]);
        setNewMessage('');
        setIsLoading(true);

        try {
            const response = await requestChatbot({ question: newMessage });
            setMessages((prev) => [...prev, { sender: 'bot', content: response.data, timestamp: new Date() }]);
        } catch (error) {
            console.error('Error sending message:', error);
            setMessages((prev) => [
                ...prev,
                {
                    sender: 'bot',
                    content: 'Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.',
                    timestamp: new Date(),
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const formatTime = (date) => {
        return new Intl.DateTimeFormat('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
        }).format(date);
    };

    if (!isOpen) {
        return (
            <motion.button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all"
                title="Mở chatbot"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
            >
                <FiMessageSquare size={24} />
            </motion.button>
        );
    }

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 50, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className="fixed bottom-6 right-6 w-[400px] h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            >
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-5 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                            <FiSmile size={24} />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg">Trợ lý bán hàng</h3>
                            <p className="text-xs text-blue-100">Luôn sẵn sàng hỗ trợ bạn</p>
                        </div>
                    </div>
                    <motion.button
                        onClick={() => setIsOpen(false)}
                        className="hover:bg-white/20 p-2 rounded-full transition-colors"
                        whileHover={{ rotate: 90 }}
                        transition={{ duration: 0.2 }}
                    >
                        <FiX size={24} />
                    </motion.button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50">
                    {messages.length === 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center"
                        >
                            <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center mb-4">
                                <FiMessageSquare size={32} className="text-blue-500" />
                            </div>
                            <h4 className="text-lg font-semibold text-gray-700">Xin chào!</h4>
                            <p className="text-gray-500 mt-2">Tôi có thể giúp gì cho bạn?</p>
                        </motion.div>
                    )}

                    {messages.map((msg, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex ${
                                msg.sender === 'user' ? 'justify-end' : 'justify-start'
                            } items-end space-x-2`}
                        >
                            {msg.sender === 'bot' && (
                                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                                    <FiSmile size={18} className="text-blue-500" />
                                </div>
                            )}
                            <div className="flex flex-col">
                                <div
                                    className={`max-w-[280px] p-4 rounded-2xl ${
                                        msg.sender === 'user'
                                            ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-br-none'
                                            : 'bg-white text-gray-800 rounded-bl-none shadow-sm'
                                    }`}
                                >
                                    {msg.content}
                                </div>
                                <span className="text-xs text-gray-400 mt-1 mx-2">{formatTime(msg.timestamp)}</span>
                            </div>
                            {msg.sender === 'user' && (
                                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                                    <FiUser size={18} className="text-white" />
                                </div>
                            )}
                        </motion.div>
                    ))}

                    {isLoading && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex justify-start items-end space-x-2"
                        >
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <FiSmile size={18} className="text-blue-500" />
                            </div>
                            <div className="bg-white p-4 rounded-2xl rounded-bl-none shadow-sm">
                                <div className="flex space-x-2">
                                    <motion.div
                                        className="w-2 h-2 bg-blue-500 rounded-full"
                                        animate={{ y: [0, -6, 0] }}
                                        transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                                    />
                                    <motion.div
                                        className="w-2 h-2 bg-blue-500 rounded-full"
                                        animate={{ y: [0, -6, 0] }}
                                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                                    />
                                    <motion.div
                                        className="w-2 h-2 bg-blue-500 rounded-full"
                                        animate={{ y: [0, -6, 0] }}
                                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                                    />
                                </div>
                            </div>
                        </motion.div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <motion.form
                    onSubmit={handleSendMessage}
                    className="p-4 bg-white border-t border-gray-100"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className="flex items-center space-x-4">
                        <input
                            ref={inputRef}
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder={dataUser?.id ? 'Nhập tin nhắn của bạn...' : 'Vui lòng đăng nhập để chat'}
                            disabled={!dataUser?.id || isLoading}
                            className="flex-1 p-4 bg-gray-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                        />
                        <motion.button
                            type="submit"
                            disabled={!dataUser?.id || isLoading}
                            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <FiSend size={20} />
                        </motion.button>
                    </div>
                </motion.form>
            </motion.div>
        </AnimatePresence>
    );
}

export default Chatbot;

import Context from './Context';
import CryptoJS from 'crypto-js';

import cookies from 'js-cookie';

import { useEffect, useState } from 'react';
import { requestAuth } from '../config/UserRequest';
import { ToastContainer } from 'react-toastify';
import { requestGetCartByUserId } from '../config/CartRequest';

export function Provider({ children }) {
    const [dataUser, setDataUser] = useState({});

    const [cartUser, setCartUser] = useState([]);
    const [couponUser, setCouponUser] = useState([]);

    const fetchCartUser = async () => {
        try {
            const res = await requestGetCartByUserId();
            setCartUser(res.metadata.data);
            setCouponUser(res.metadata.coupon);
        } catch (error) {
            console.error('Error fetching cart data:', error);
        }
    };

    const fetchAuth = async () => {
        try {
            const res = await requestAuth();

            const bytes = CryptoJS.AES.decrypt(res.metadata, import.meta.env.VITE_SECRET_CRYPTO);
            const originalText = bytes.toString(CryptoJS.enc.Utf8);
            if (!originalText) {
                console.error('Failed to decrypt data');
                return;
            }
            const user = JSON.parse(originalText);
            setDataUser(user);
        } catch (error) {
            console.error('Auth error:', error);
        }
    };

    useEffect(() => {
        const token = cookies.get('logged');

        if (!token) {
            return;
        }
        fetchAuth();
        fetchCartUser();
    }, []);

    return (
        <>
            <Context.Provider
                value={{
                    dataUser,
                    cartUser,
                    fetchCartUser,
                    couponUser,
                }}
            >
                {children}
                <ToastContainer />
            </Context.Provider>
        </>
    );
}

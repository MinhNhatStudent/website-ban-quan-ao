import App from '../App';
import Cart from '../pages/Cart';
import DetailProduct from '../pages/DetailProduct';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Admin from '../pages/admin/index';
import CheckOut from '../pages/CheckOut';
import PaymentSuccess from '../pages/PaymentSuccess';
import InfoUser from '../pages/InfoUser/index';
import ListBlogPage from '../pages/Blog';
import DetailBlogPage from '../pages/DetailBlogPage';
import About from '../pages/About';
import Product from '../pages/Products';
import VerifyAccount from '../pages/VerifyAccount';
import ForgotPassword from '../pages/ForgotPassword';

export const routes = [
    {
        path: '/',
        component: <App />,
    },
    {
        path: '/login',
        component: <Login />,
    },
    {
        path: '/register',
        component: <Register />,
    },
    {
        path: '/admin',
        component: <Admin />,
    },
    {
        path: '/product/:id',
        component: <DetailProduct />,
    },
    {
        path: '/cart',
        component: <Cart />,
    },
    {
        path: '/checkout',
        component: <CheckOut />,
    },
    {
        path: '/payment-success/:id',
        component: <PaymentSuccess />,
    },
    {
        path: '/profile',
        component: <InfoUser />,
    },
    {
        path: '/order',
        component: <InfoUser />,
    },
    {
        path: '/watch',
        component: <InfoUser />,
    },
    {
        path: '/blog',
        component: <ListBlogPage />,
    },
    {
        path: '/blog/:id',
        component: <DetailBlogPage />,
    },
    {
        path: '/about',
        component: <About />,
    },
    {
        path: '/products',
        component: <Product />,
    },
    {
        path: '/verify-account',
        component: <VerifyAccount />,
    },
    {
        path: '/forgot-password',
        component: <ForgotPassword />,
    },
];

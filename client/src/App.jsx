import { useEffect } from 'react';
import './App.css';
import Header from './components/Header';
import Banner from './components/Banner';
import Service from './components/Service';
import ProductTab from './components/ProductTab';
import FeedBackUser from './components/FeedBackUser';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import SuggestProduct from './components/SuggestProduct';

function App() {
    useEffect(() => {
        document.title = '5S Fashion - Thời trang đẳng cấp';
    }, []);

    return (
        <div>
            <header>
                <Header />
            </header>

            <main>
                <Banner />
                <div className="w-[80%] mx-auto ">
                    <Service />
                    <SuggestProduct />
                    <ProductTab />
                    <FeedBackUser />
                    <Chatbot />
                </div>
            </main>
            <footer>
                <Footer />
            </footer>
        </div>
    );
}

export default App;

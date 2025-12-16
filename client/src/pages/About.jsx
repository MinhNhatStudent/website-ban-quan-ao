import Footer from '../components/Footer';
import Header from '../components/Header';

import img1 from '../assets/img/about1.png';
import img2 from '../assets/img/about2.png';
import img3 from '../assets/img/about3.png';
import img4 from '../assets/img/about4.png';

function About() {
    return (
        <div>
            <header>
                <Header />
            </header>

            <main className="container mx-auto px-4">
                <h3 className="text-2xl font-bold text-center mb-8 mt-4">Giới thiệu về cửa hàng</h3>
                <div className="flex justify-center mb-6">
                    <img src={img1} alt="" className="max-w-5xl h-auto object-cover rounded-lg" />
                </div>
                <div className="flex justify-center mb-6">
                    <img src={img2} alt="" className="max-w-5xl h-auto object-cover rounded-lg" />
                </div>
                <div className="flex justify-center mb-6">
                    <img src={img3} alt="" className="max-w-5xl h-auto object-cover rounded-lg" />
                </div>
                <div className="flex justify-center mb-6">
                    <img src={img4} alt="" className="max-w-5xl h-auto object-cover rounded-lg" />
                </div>
            </main>

            <footer>
                <Footer />
            </footer>
        </div>
    );
}

export default About;

import Footer from '../components/Footer';
import Header from '../components/Header';

import img1 from '../assets/img/about1.png';
import img2 from '../assets/img/about2.png';
import img3 from '../assets/img/about3.png';
import img4 from '../assets/img/about4.png';
import img5 from '../assets/img/about5.png';
import img6 from '../assets/img/about6.jpg';

function About() {
    return (
        <div>
            <header>
                <Header />
            </header>

            <main className="container mx-auto">
                <h3 className="text-2xl font-bold text-center mb-4 mt-4">Giới thiệu về cửa hàng</h3>
                <img src={img1} alt="" />
                <img src={img2} alt="" className="w-full h-full object-cover" />
                <img src={img3} alt="" className="w-full h-full object-cover" />
                <img src={img4} alt="" className="w-full h-full object-cover" />
                <img src={img5} alt="" />
                <img src={img6} alt="" />
            </main>

            <footer>
                <Footer />
            </footer>
        </div>
    );
}

export default About;

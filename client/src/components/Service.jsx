import img1 from '../assets/img/1.webp';
import img2 from '../assets/img/2.webp';
import img3 from '../assets/img/3.webp';
import img4 from '../assets/img/4.webp';

function Service() {
    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-10">
            <img src={img1} alt="1" className="w-[300px] h-[140px] object-cover" />
            <img src={img2} alt="2" className="w-[300px] h-[140px] object-cover" />
            <img src={img3} alt="3" className="w-[300px] h-[140px] object-cover" />
            <img src={img4} alt="4" className="w-[300px] h-[140px] object-cover" />
        </div>
    );
}

export default Service;

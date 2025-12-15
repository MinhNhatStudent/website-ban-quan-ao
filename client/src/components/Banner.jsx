import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import img1 from '../assets/img/about1.png';
// Xử lý hình banner ở đây

function Banner() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);

    const slides = [
        {
            id: 1,
            src: img1,
            title: 'Fashion Collection 2024',
            subtitle: 'Discover the latest trends',
        },
        {
            id: 2,
            src: 'https://1557691689.e.cdneverest.net/fast/0x0/filters:format(webp)/static.5sfashion.vn/storage/home/slider/FMKHP41aovhMad3jNL9DoAwWUtCsWQVa.jpg',
            title: 'Premium Quality',
            subtitle: 'Crafted with excellence',
        },
        {
            id: 3,
            src: 'https://1557691689.e.cdneverest.net/fast/0x0/filters:format(webp)/static.5sfashion.vn/storage/home/slider/wG5saJI7xw4ANH2ZL3ycfQQUnflvYjAj.jpg',
            title: 'Exclusive Offers',
            subtitle: 'Limited time deals',
        },
    ];

    // Auto-play functionality
    useEffect(() => {
        if (!isAutoPlaying) return;

        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 4000);

        return () => clearInterval(interval);
    }, [isAutoPlaying, slides.length]);

    const goToSlide = (index) => {
        setCurrentSlide(index);
    };

    const goToPrevious = () => {
        setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
    };

    const goToNext = () => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
    };

    return (
        <div className="relative w-full h-96  lg:h-full overflow-hidden  shadow-2xl bg-gradient-to-br from-gray-900 to-gray-700">
            {/* Main carousel container */}
            <div
                className="flex transition-transform duration-700 ease-in-out h-full"
                style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                onMouseEnter={() => setIsAutoPlaying(false)}
                onMouseLeave={() => setIsAutoPlaying(true)}
            >
                {slides.map((slide, index) => (
                    <div key={slide.id} className="min-w-full relative h-full">
                        <img
                            src={slide.src}
                            alt={slide.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                e.target.src =
                                    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=600&fit=crop&crop=center';
                            }}
                        />
                    </div>
                ))}
            </div>

            {/* Navigation arrows */}
            <button
                onClick={goToPrevious}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white p-3 rounded-full transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white/50"
                aria-label="Previous slide"
            >
                <ChevronLeft className="w-6 h-6" />
            </button>

            <button
                onClick={goToNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white p-3 rounded-full transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white/50"
                aria-label="Next slide"
            >
                <ChevronRight className="w-6 h-6" />
            </button>

            {/* Dots indicator */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2">
                {slides.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => goToSlide(index)}
                        className={`w-3 h-3 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white/50 ${
                            currentSlide === index ? 'bg-white scale-125' : 'bg-white/50 hover:bg-white/75'
                        }`}
                        aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>

            {/* Play/Pause indicator */}
            <div className="absolute top-4 right-4">
                <div
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        isAutoPlaying ? 'bg-green-400 animate-pulse' : 'bg-gray-400'
                    }`}
                ></div>
            </div>

            {/* Progress bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-white/20">
                <div
                    className="h-full bg-gradient-to-r from-blue-400 to-purple-500 transition-all duration-300 ease-linear"
                    style={{
                        width: `${((currentSlide + 1) / slides.length) * 100}%`,
                    }}
                ></div>
            </div>
        </div>
    );
}

export default Banner;

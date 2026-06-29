import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Onboarding() {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = useRef(null);

  const slides = [
    {
      title: "Report Issues",
      desc: "Spot a problem in your neighborhood? Snap a photo, add a brief description, and mark the location to alert city officials instantly.",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuB7n5nYBtszjS4hP6TedgwQ0kaNj6jAD7D2Z7cHtc9icMBuCG5pjRBkGnWNUZ2k5QrfWQxkd960XRp1cIafXWKXBbNQdGF3UPKmEEbznp4uMIaMJj4FYClHXvRg5OlDpVgzGADSAsGFJVJ2oL3wgp8AFajCCJGFAh-QzGS4dqREl3my1KvXlQHVhJUUiLpFUHWWQOFpHyro61Vjs0itfqbtFQMFYOCsvqwSXQAsBELtnE5oTtO39nViLQTejMzrbzke-oCS9MWarqMk",
      color: "from-primary/10 to-transparent"
    },
    {
      title: "Verify & Validate",
      desc: "Power lies in the community. Upvote issues you see and confirm when repairs are completed to ensure transparency and speed.",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuB9NjiO7uLjXkBc_RWH6QC5NxriYo-pTzoCGs9j5hdmz6gcrOuBTT0De2jvbWLOIUDY-iNp_zGg51uHWuIcDXP7AG2cjG1ew2be46SjvtkuQiORiIGfAZfgNITJ5nJzOHKmLQpnhHooyNrmy6721_ixfcBDIjx6d16RpmWrE4b98sNqWEOxWk8HKn25DkDtYmJ2JKSEb40YkP7MVzPkwIZExxOeLRq7W1lf0T1sOiKIh6L8cN87PqTSoNjyKLZZ3dA_AzZ-2Ou3QMIb",
      color: "from-secondary/10 to-transparent"
    },
    {
      title: "Earn XP",
      desc: "Every report and verification earns you impact points. Level up your profile to become a 'Civic Hero' and unlock special community badges.",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDfJ_xdL6xWFn1-eLD5cSqhYMxRQwj0XC4ZkwEzO2lj9Zuoon1qrxNUQ8im6oEtmjFi53RnEo3hpn912RuWDzA3jvFYQv0N0tq5JycrgyA1XbFCBBgoO44qrBphR8fwo-pGsHp_7e5GxzQ8T2C4TubSvuCwxeBkUq048kSh24rnyeR8QLFxnccnzPAKQ7wq3cIV_3mSufys50AUBpNkTUOfdRl7Zb1XVWo8hkQi08-vgpSUibONhxJbQN7vJ3MEIwMtWuCQFC7Yd2cL",
      color: "from-tertiary/10 to-transparent"
    }
  ];

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      if (carouselRef.current) {
        carouselRef.current.scrollTo({
          left: carouselRef.current.offsetWidth * nextIdx,
          behavior: 'smooth'
        });
      }
    } else {
      localStorage.setItem('ch_onboarded', 'true');
      navigate('/feed');
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      const prevIdx = currentIndex - 1;
      setCurrentIndex(prevIdx);
      if (carouselRef.current) {
        carouselRef.current.scrollTo({
          left: carouselRef.current.offsetWidth * prevIdx,
          behavior: 'smooth'
        });
      }
    }
  };

  const handleScroll = () => {
    if (carouselRef.current) {
      const index = Math.round(carouselRef.current.scrollLeft / carouselRef.current.offsetWidth);
      if (index !== currentIndex && index >= 0 && index < slides.length) {
        setCurrentIndex(index);
      }
    }
  };

  return (
    <div className="bg-background min-h-screen flex flex-col overflow-hidden text-on-surface">
      {/* Onboarding Header */}
      <header className="w-full top-0 sticky bg-background flex justify-between items-center px-container-margin py-stack-md z-50">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">menu</span>
        </div>
        <h1 className="font-headline-md text-headline-md font-bold text-primary">Community Hero</h1>
        <div>
          <button 
            onClick={() => {
              localStorage.setItem('ch_onboarded', 'true');
              navigate('/feed');
            }}
            className="text-on-surface-variant font-label-md text-label-md hover:opacity-80 transition-opacity font-semibold"
          >
            Skip
          </button>
        </div>
      </header>

      {/* Slide Carousel */}
      <main className="flex-grow relative">
        <div 
          ref={carouselRef}
          onScroll={handleScroll}
          className="carousel-container flex h-full overflow-x-auto"
        >
          {slides.map((slide, index) => (
            <section 
              key={index} 
              className="carousel-item h-full flex flex-col items-center justify-center px-container-margin text-center"
            >
              <div className="w-full max-w-sm flex flex-col items-center">
                <div className="relative w-full aspect-square mb-6 rounded-3xl overflow-hidden shadow-md bg-surface-container">
                  <img 
                    className="w-full h-full object-cover" 
                    src={slide.image} 
                    alt={slide.title} 
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${slide.color}`}></div>
                </div>
                <h2 className="font-display-lg-mobile text-display-lg-mobile text-on-surface mb-stack-sm font-bold">
                  {slide.title}
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant px-4 leading-relaxed">
                  {slide.desc}
                </p>
              </div>
            </section>
          ))}
        </div>
      </main>

      {/* Bottom Controls */}
      <footer className="p-container-margin pb-12 flex flex-col items-center gap-stack-lg border-t border-outline-variant/10">
        {/* Progress indicators */}
        <div className="flex gap-2">
          {slides.map((_, idx) => (
            <div 
              key={idx}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === currentIndex ? 'w-6 bg-primary' : 'w-2 bg-outline-variant'
              }`}
            ></div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="w-full flex justify-between items-center gap-4">
          <button 
            onClick={handleBack}
            className={`py-3 px-6 rounded-xl font-label-md text-label-md text-on-surface-variant hover:bg-surface-container-high transition-colors font-semibold ${
              currentIndex === 0 ? 'invisible' : ''
            }`}
          >
            Back
          </button>
          
          <button 
            onClick={handleNext}
            className={`py-4 px-10 rounded-full font-semibold font-label-md text-label-md shadow-lg active:scale-95 transition-all ${
              currentIndex === slides.length - 1 
                ? 'bg-primary-container text-on-primary-container' 
                : 'bg-primary text-on-primary'
            }`}
          >
            {currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
          </button>
        </div>
      </footer>
    </div>
  );
}

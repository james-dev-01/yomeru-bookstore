document.addEventListener('DOMContentLoaded', () => {
  const track = document.getElementById('carouselTrack');
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.dot');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');

  let currentIndex = 0;
  const totalSlides = slides.length;
  let autoPlayInterval;

  function updateCarousel(index) {
    if (index < 0) {
      currentIndex = totalSlides - 1;
    } else if (index >= totalSlides) {
      currentIndex = 0;
    } else {
      currentIndex = index;
    }

    // Move a trilha horizontalmente
    track.style.transform = `translateX(-${currentIndex * 100}%)`;

    // Atualiza os indicadores (bolinhas)
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }

  function startAutoPlay() {
    autoPlayInterval = setInterval(() => {
      updateCarousel(currentIndex + 1);
    }, 5000); // Troca a cada 5 segundos
  }

  function resetAutoPlay() {
    clearInterval(autoPlayInterval);
    startAutoPlay();
  }

  prevBtn.addEventListener('click', () => {
    updateCarousel(currentIndex - 1);
    resetAutoPlay();
  });

  nextBtn.addEventListener('click', () => {
    updateCarousel(currentIndex + 1);
    resetAutoPlay();
  });

  dots.forEach((dot) => {
    dot.addEventListener('click', (e) => {
      const index = Number(e.target.dataset.index);
      updateCarousel(index);
      resetAutoPlay();
    });
  });

  // Pausa o autoplay quando o mouse passa por cima do banner
  const wrapper = document.querySelector('.hero-carousel-wrapper');
  wrapper.addEventListener('mouseenter', () => clearInterval(autoPlayInterval));
  wrapper.addEventListener('mouseleave', startAutoPlay);

  startAutoPlay();
});
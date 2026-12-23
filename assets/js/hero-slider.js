// Hero slider
document.addEventListener('DOMContentLoaded', function () {
  const root = document.querySelector('.kwins-hero-slider');
  const Slider = window.KwinsSwiper || window.Swiper;

  if (!root || typeof Slider === 'undefined') {
    return;
  }

  const isDesktop = window.matchMedia('(min-width: 1025px)').matches;

  new Slider(root, {
    loop: true,
    speed: 500,
    effect: isDesktop ? 'fade' : 'slide',
    fadeEffect: {
      crossFade: true,
    },
    autoplay: {
      delay: 5000,
      disableOnInteraction: false,
    },
    navigation: {
      nextEl: root.querySelector('.kwins-hero-slider__arrow--next'),
      prevEl: root.querySelector('.kwins-hero-slider__arrow--prev'),
    },
    pagination: {
      el: root.querySelector('.kwins-hero-slider__dots'),
      clickable: true,
    },
  });
});

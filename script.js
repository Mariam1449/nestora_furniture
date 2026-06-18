const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!expanded));
    siteNav.classList.toggle("is-open");
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navToggle.setAttribute("aria-expanded", "false");
      siteNav.classList.remove("is-open");
    });
  });
}

const filterButtons = document.querySelectorAll(".filter-button");
const collectionCards = document.querySelectorAll(".collection-card");
const collectionTrack = document.querySelector(".collection-grid");
const collectionViewport = document.querySelector(".collection-viewport");
const collectionPrevButton = document.querySelector(".collection-arrow-prev");
const collectionNextButton = document.querySelector(".collection-arrow-next");
const testimonialViewport = document.querySelector(".testimonial-viewport");
const testimonialTrack = document.querySelector(".testimonial-track");
const testimonialPrevButton = document.querySelector(".testimonial-arrow-prev");
const testimonialNextButton = document.querySelector(".testimonial-arrow-next");
const cartCount = document.querySelector(".cart-count");
const addToCartButtons = document.querySelectorAll(".add-to-cart");
const productFilterButtons = document.querySelectorAll(".product-filter");
const productCards = document.querySelectorAll(".product-card");
const productSaveButtons = document.querySelectorAll(".product-save");
const heroSlides = document.querySelectorAll(".hero-slide");
const heroDots = document.querySelectorAll(".hero-dot");
const cartStorageKey = "nestora-cart-items";
const productModal = document.querySelector(".product-modal");
const modalCloseButton = document.querySelector(".modal-close");
const modalTitle = document.querySelector("#product-modal-title");
const modalPrice = document.querySelector("#modal-price");
const modalDescription = document.querySelector("#modal-description");
const modalCategory = document.querySelector("#modal-category");
const modalMaterial = document.querySelector("#modal-material");
const modalSize = document.querySelector("#modal-size");
const modalVisual = document.querySelector("#modal-visual");
const modalWhatsapp = document.querySelector(".modal-whatsapp");
const modalAddToCart = document.querySelector(".modal-add-to-cart");

let activeProduct = null;
let activeHeroSlide = 0;
let collectionIndex = 0;
let collectionAutoplayId = null;
let testimonialLoopWidth = 0;
let testimonialOffset = 0;
let testimonialFrameId = null;
let testimonialLastTimestamp = 0;
let collectionSlideIndex = 0;
let collectionIsAnimating = false;
let activeCollectionFilter = "all";
const collectionSourceCards = Array.from(collectionCards);

function getVisibleCollectionCards() {
  if (activeCollectionFilter === "all") {
    return collectionSourceCards;
  }

  return collectionSourceCards.filter((card) => card.dataset.category === activeCollectionFilter);
}

function getCollectionVisibleCount() {
  if (window.innerWidth <= 640) {
    return 1;
  }

  if (window.innerWidth <= 1080) {
    return 2;
  }

  return 3;
}

function getCollectionMaxIndex() {
  return Math.max(0, getVisibleCollectionCards().length - getCollectionVisibleCount());
}

function createCollectionSlide(startIndex, cards, visibleCount, isClone = false) {
  const slide = document.createElement("div");
  slide.className = "collection-slide";

  if (isClone) {
    slide.dataset.clone = "true";
  }

  cards.slice(startIndex, startIndex + visibleCount).forEach((card) => {
    const cardClone = card.cloneNode(true);
    cardClone.classList.remove("reveal", "is-visible");

    if (isClone) {
      cardClone.setAttribute("aria-hidden", "true");
    }

    slide.append(cardClone);
  });

  return slide;
}

function setCollectionTrackPosition(animate = true) {
  if (!collectionTrack) {
    return;
  }

  collectionTrack.style.transition = animate ? "" : "none";
  collectionTrack.style.transform = `translateX(-${collectionSlideIndex * 100}%)`;

  if (!animate) {
    collectionTrack.getBoundingClientRect();
    collectionTrack.style.transition = "";
  }
}

function updateCollectionCarousel() {
  if (!collectionTrack || !collectionViewport) {
    return;
  }

  const activeCards = getVisibleCollectionCards();
  const visibleCount = getCollectionVisibleCount();
  const maxIndex = Math.max(0, activeCards.length - visibleCount);
  const slideCount = maxIndex + 1;
  const shouldLoop = slideCount > 1;

  if (collectionIndex > maxIndex) {
    collectionIndex = maxIndex;
  }

  if (activeCards.length === 0) {
    collectionTrack.replaceChildren();
    collectionTrack.style.transform = "translateX(0)";
    return;
  }

  const fragment = document.createDocumentFragment();

  if (shouldLoop) {
    fragment.append(createCollectionSlide(maxIndex, activeCards, visibleCount, true));
  }

  for (let startIndex = 0; startIndex <= maxIndex; startIndex += 1) {
    fragment.append(createCollectionSlide(startIndex, activeCards, visibleCount));
  }

  if (shouldLoop) {
    fragment.append(createCollectionSlide(0, activeCards, visibleCount, true));
  }

  collectionTrack.replaceChildren(fragment);
  collectionSlideIndex = shouldLoop ? collectionIndex + 1 : collectionIndex;
  collectionIsAnimating = false;
  setCollectionTrackPosition(false);
}

function moveCollectionCarousel(direction) {
  const maxIndex = getCollectionMaxIndex();

  if (!collectionTrack || maxIndex === 0 || collectionIsAnimating) {
    return;
  }

  collectionIsAnimating = true;

  if (direction === "next") {
    collectionIndex = collectionIndex >= maxIndex ? 0 : collectionIndex + 1;
    collectionSlideIndex += 1;
  } else {
    collectionIndex = collectionIndex <= 0 ? maxIndex : collectionIndex - 1;
    collectionSlideIndex -= 1;
  }

  setCollectionTrackPosition(true);
}

function restartCollectionAutoplay() {
  if (collectionAutoplayId) {
    window.clearInterval(collectionAutoplayId);
  }

  collectionAutoplayId = window.setInterval(() => {
    const activeCards = getVisibleCollectionCards();

    if (activeCards.length > getCollectionVisibleCount()) {
      moveCollectionCarousel("next");
    }
  }, 3800);
}

function applyCollectionFocus(filter) {
  activeCollectionFilter = filter;
  collectionIndex = 0;

  updateCollectionCarousel();
  restartCollectionAutoplay();
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");

    applyCollectionFocus(filter);
  });
});

if (collectionPrevButton) {
  collectionPrevButton.addEventListener("click", () => {
    moveCollectionCarousel("prev");
    restartCollectionAutoplay();
  });
}

if (collectionNextButton) {
  collectionNextButton.addEventListener("click", () => {
    moveCollectionCarousel("next");
    restartCollectionAutoplay();
  });
}

if (collectionTrack) {
  collectionTrack.addEventListener("transitionend", (event) => {
    if (event.propertyName !== "transform") {
      return;
    }

    const slideCount = getCollectionMaxIndex() + 1;

    if (slideCount <= 1) {
      collectionIsAnimating = false;
      return;
    }

    if (collectionSlideIndex === 0) {
      collectionSlideIndex = slideCount;
      setCollectionTrackPosition(false);
    } else if (collectionSlideIndex === slideCount + 1) {
      collectionSlideIndex = 1;
      setCollectionTrackPosition(false);
    }

    collectionIsAnimating = false;
  });
}

function readCart() {
  try {
    return JSON.parse(localStorage.getItem(cartStorageKey)) || [];
  } catch {
    return [];
  }
}

function writeCart(items) {
  localStorage.setItem(cartStorageKey, JSON.stringify(items));
}

function addItemToCart(item) {
  const items = readCart();
  items.push(item);
  writeCart(items);
  updateCartCount();
}

function updateCartCount() {
  if (!cartCount) {
    return;
  }

  cartCount.textContent = String(readCart().length);
}

addToCartButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const productCard = button.closest(".product-card");

    if (!productCard) {
      return;
    }

    const item = {
      name: productCard.dataset.product,
      price: productCard.dataset.price
    };

    addItemToCart(item);

    button.classList.add("is-added");
    button.textContent = "Added";

    window.setTimeout(() => {
      button.classList.remove("is-added");
      button.textContent = "Add to Cart";
    }, 1400);
  });
});

function openProductModal(productCard) {
  if (
    !productModal ||
    !modalTitle ||
    !modalPrice ||
    !modalDescription ||
    !modalCategory ||
    !modalMaterial ||
    !modalSize ||
    !modalVisual ||
    !modalWhatsapp ||
    !modalAddToCart
  ) {
    return;
  }

  activeProduct = {
    name: productCard.dataset.product,
    price: productCard.dataset.price,
    category: productCard.dataset.category,
    material: productCard.dataset.material,
    size: productCard.dataset.size,
    details: productCard.dataset.details
  };

  modalTitle.textContent = activeProduct.name;
  modalPrice.textContent = activeProduct.price;
  modalDescription.textContent = activeProduct.details;
  modalCategory.textContent = activeProduct.category;
  modalMaterial.textContent = activeProduct.material;
  modalSize.textContent = activeProduct.size;
  modalWhatsapp.href = `https://wa.me/923064091202?text=${encodeURIComponent(`Hello Nestora, I want to buy the ${activeProduct.name}.`)}`;
  modalAddToCart.textContent = "Add to Cart";
  modalAddToCart.classList.remove("is-added");

  modalVisual.className = "modal-visual";

  if (activeProduct.category.toLowerCase().includes("living")) {
    modalVisual.classList.add("visual-living");
  } else if (activeProduct.category.toLowerCase().includes("dining")) {
    modalVisual.classList.add("visual-dining");
  } else if (activeProduct.category.toLowerCase().includes("bedroom")) {
    modalVisual.classList.add("visual-bedroom");
  } else if (activeProduct.category.toLowerCase().includes("office")) {
    modalVisual.classList.add("visual-office");
  }

  productModal.classList.add("is-open");
  productModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeProductModal() {
  if (!productModal) {
    return;
  }

  productModal.classList.remove("is-open");
  productModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function showHeroSlide(index) {
  heroSlides.forEach((slide, slideIndex) => {
    slide.classList.toggle("is-active", slideIndex === index);
  });

  heroDots.forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === index);
  });

  activeHeroSlide = index;
}

function setupInfiniteTestimonials() {
  if (!testimonialTrack || !testimonialViewport) {
    return;
  }

  const originalCards = Array.from(testimonialTrack.querySelectorAll('.testimonial-card:not([data-clone="true"])'));

  if (originalCards.length === 0) {
    return;
  }

  testimonialTrack.querySelectorAll('.testimonial-card[data-clone="true"]').forEach((card) => {
    card.remove();
  });

  const fragment = document.createDocumentFragment();

  originalCards.forEach((card) => {
    const clone = card.cloneNode(true);
    clone.dataset.clone = "true";
    clone.setAttribute("aria-hidden", "true");
    fragment.append(clone);
  });

  testimonialTrack.append(fragment);
  updateTestimonialMetrics();
  testimonialOffset = 0;
  applyTestimonialOffset();
}

function updateTestimonialMetrics() {
  if (!testimonialTrack) {
    testimonialLoopWidth = 0;
    return;
  }

  const firstClone = testimonialTrack.querySelector('.testimonial-card[data-clone="true"]');
  testimonialLoopWidth = firstClone instanceof HTMLElement ? firstClone.offsetLeft : testimonialTrack.scrollWidth / 2;
}

function applyTestimonialOffset() {
  if (!testimonialTrack) {
    return;
  }

  testimonialTrack.style.transform = `translate3d(-${testimonialOffset}px, 0, 0)`;
}

function normalizeTestimonialOffset() {
  if (testimonialLoopWidth <= 0) {
    return;
  }

  while (testimonialOffset >= testimonialLoopWidth) {
    testimonialOffset -= testimonialLoopWidth;
  }

  while (testimonialOffset < 0) {
    testimonialOffset += testimonialLoopWidth;
  }
}

function getTestimonialStep() {
  if (!testimonialTrack) {
    return 0;
  }

  const firstCard = testimonialTrack.querySelector('.testimonial-card:not([data-clone="true"])');

  if (!(firstCard instanceof HTMLElement)) {
    return 0;
  }

  const styles = window.getComputedStyle(testimonialTrack);
  const gapValue = styles.columnGap || styles.gap || "0";
  const gap = Number.parseFloat(gapValue) || 0;

  return firstCard.getBoundingClientRect().width + gap;
}

function stepTestimonials(direction) {
  const step = getTestimonialStep();

  if (step <= 0) {
    return;
  }

  testimonialOffset += direction === "next" ? step : -step;
  normalizeTestimonialOffset();
  applyTestimonialOffset();
}

function startTestimonialMarquee() {
  if (!testimonialTrack || testimonialLoopWidth <= 0) {
    return;
  }

  if (testimonialFrameId) {
    window.cancelAnimationFrame(testimonialFrameId);
  }

  testimonialLastTimestamp = 0;

  const tick = (timestamp) => {
    if (!testimonialLastTimestamp) {
      testimonialLastTimestamp = timestamp;
    }

    const delta = timestamp - testimonialLastTimestamp;
    testimonialLastTimestamp = timestamp;
    testimonialOffset += (delta / 1000) * 34;
    normalizeTestimonialOffset();
    applyTestimonialOffset();
    testimonialFrameId = window.requestAnimationFrame(tick);
  };

  testimonialFrameId = window.requestAnimationFrame(tick);
}

function stopTestimonialMarquee() {
  if (testimonialFrameId) {
    window.cancelAnimationFrame(testimonialFrameId);
    testimonialFrameId = null;
  }

  testimonialLastTimestamp = 0;
}
productCards.forEach((card) => {
  card.tabIndex = 0;

  card.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof HTMLElement)) {
      return;
    }

    if (target.closest(".product-actions") || target.closest(".product-save")) {
      return;
    }

    openProductModal(card);
  });

  card.addEventListener("keydown", (event) => {
    const target = event.target;

    if (target instanceof HTMLElement && (target.closest(".product-actions") || target.closest(".product-save"))) {
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openProductModal(card);
    }
  });
});

productFilterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    productFilterButtons.forEach((item) => {
      item.classList.remove("is-active");
      item.setAttribute("aria-pressed", "false");
    });

    button.classList.add("is-active");
    button.setAttribute("aria-pressed", "true");
  });
});

productSaveButtons.forEach((button) => {
  button.addEventListener("click", () => {
    button.classList.toggle("is-active");
  });
});

if (modalAddToCart) {
  modalAddToCart.addEventListener("click", () => {
    if (!activeProduct) {
      return;
    }

    addItemToCart({
      name: activeProduct.name,
      price: activeProduct.price
    });

    modalAddToCart.classList.add("is-added");
    modalAddToCart.textContent = "Added";

    window.setTimeout(() => {
      modalAddToCart.classList.remove("is-added");
      modalAddToCart.textContent = "Add to Cart";
    }, 1400);
  });
}

if (productModal) {
  productModal.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof HTMLElement)) {
      return;
    }

    if (target.dataset.closeModal === "true") {
      closeProductModal();
    }
  });
}

if (modalCloseButton) {
  modalCloseButton.addEventListener("click", closeProductModal);
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeProductModal();
  }
});

updateCartCount();
updateCollectionCarousel();
restartCollectionAutoplay();
setupInfiniteTestimonials();
startTestimonialMarquee();

window.addEventListener("resize", () => {
  updateCollectionCarousel();
  stopTestimonialMarquee();
  setupInfiniteTestimonials();
  startTestimonialMarquee();
});

if (testimonialPrevButton) {
  testimonialPrevButton.addEventListener("click", () => {
    stepTestimonials("prev");
  });
}

if (testimonialNextButton) {
  testimonialNextButton.addEventListener("click", () => {
    stepTestimonials("next");
  });
}

if (testimonialViewport) {
  testimonialViewport.addEventListener("mouseenter", stopTestimonialMarquee);
  testimonialViewport.addEventListener("mouseleave", startTestimonialMarquee);
  testimonialViewport.addEventListener("focusin", stopTestimonialMarquee);
  testimonialViewport.addEventListener("focusout", startTestimonialMarquee);
}

if (heroSlides.length > 1) {
  window.setInterval(() => {
    const nextSlide = (activeHeroSlide + 1) % heroSlides.length;
    showHeroSlide(nextSlide);
  }, 4500);
}

const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.15,
  }
);

revealElements.forEach((element) => revealObserver.observe(element));

"use client";

import { useEffect, useRef } from "react";

type NestoraSiteProps = {
  markup: string;
};

const CART_STORAGE_KEY = "nestora-cart-items";
const WHATSAPP_NUMBER = "923064091202";

type ProductState = {
  name: string;
  price: string;
  category: string;
  material: string;
  size: string;
  details: string;
};

export function NestoraSite({ markup }: NestoraSiteProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = containerRef.current;

    if (!root) {
      return;
    }

    const cleanups: Array<() => void> = [];
    const timeouts = new Set<number>();

    const registerTimeout = (callback: () => void, delay: number) => {
      const timeoutId = window.setTimeout(() => {
        timeouts.delete(timeoutId);
        callback();
      }, delay);

      timeouts.add(timeoutId);
      return timeoutId;
    };

    const on = (
      target: EventTarget | null | undefined,
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | AddEventListenerOptions
    ) => {
      if (!target || !("addEventListener" in target)) {
        return;
      }

      target.addEventListener(type, listener, options);
      cleanups.push(() => target.removeEventListener(type, listener, options));
    };

    const q = <T extends Element>(
      selector: string,
      scope: ParentNode = root
    ): T | null => scope.querySelector<T>(selector);

    const qa = <T extends Element>(
      selector: string,
      scope: ParentNode = root
    ): T[] => Array.from(scope.querySelectorAll<T>(selector));

    const navToggle = q<HTMLButtonElement>(".nav-toggle");
    const siteNav = q<HTMLElement>(".site-nav");

    if (navToggle && siteNav) {
      on(navToggle, "click", () => {
        const expanded = navToggle.getAttribute("aria-expanded") === "true";
        navToggle.setAttribute("aria-expanded", String(!expanded));
        siteNav.classList.toggle("is-open");
      });

      qa<HTMLAnchorElement>("a", siteNav).forEach((link) => {
        on(link, "click", () => {
          navToggle.setAttribute("aria-expanded", "false");
          siteNav.classList.remove("is-open");
        });
      });
    }

    const filterButtons = qa<HTMLButtonElement>(".filter-button");
    const collectionCards = qa<HTMLElement>(".collection-card");
    const collectionTrack = q<HTMLElement>(".collection-grid");
    const collectionViewport = q<HTMLElement>(".collection-viewport");
    const collectionPrevButton = q<HTMLButtonElement>(".collection-arrow-prev");
    const collectionNextButton = q<HTMLButtonElement>(".collection-arrow-next");
    const testimonialViewport = q<HTMLElement>(".testimonial-viewport");
    const testimonialTrack = q<HTMLElement>(".testimonial-track");
    const testimonialPrevButton = q<HTMLButtonElement>(".testimonial-arrow-prev");
    const testimonialNextButton = q<HTMLButtonElement>(".testimonial-arrow-next");
    const cartCount = q<HTMLElement>(".cart-count");
    const addToCartButtons = qa<HTMLButtonElement>(".add-to-cart");
    const productFilterButtons = qa<HTMLButtonElement>(".product-filter");
    const productCards = qa<HTMLElement>(".product-card");
    const productSaveButtons = qa<HTMLButtonElement>(".product-save");
    const heroSlides = qa<HTMLElement>(".hero-slide");
    const heroDots = qa<HTMLElement>(".hero-dot");
    const productModal = q<HTMLElement>(".product-modal");
    const modalCloseButton = q<HTMLButtonElement>(".modal-close");
    const modalTitle = q<HTMLElement>("#product-modal-title");
    const modalPrice = q<HTMLElement>("#modal-price");
    const modalDescription = q<HTMLElement>("#modal-description");
    const modalCategory = q<HTMLElement>("#modal-category");
    const modalMaterial = q<HTMLElement>("#modal-material");
    const modalSize = q<HTMLElement>("#modal-size");
    const modalVisual = q<HTMLElement>("#modal-visual");
    const modalWhatsapp = q<HTMLAnchorElement>(".modal-whatsapp");
    const modalAddToCart = q<HTMLButtonElement>(".modal-add-to-cart");

    let activeProduct: ProductState | null = null;
    let activeHeroSlide = 0;
    let collectionIndex = 0;
    let collectionAutoplayId = 0;
    let testimonialLoopWidth = 0;
    let testimonialOffset = 0;
    let testimonialFrameId = 0;
    let testimonialLastTimestamp = 0;
    let collectionSlideIndex = 0;
    let collectionIsAnimating = false;
    let activeCollectionFilter = "all";
    let heroIntervalId = 0;
    const collectionSourceCards = Array.from(collectionCards);

    const getVisibleCollectionCards = () => {
      if (activeCollectionFilter === "all") {
        return collectionSourceCards;
      }

      return collectionSourceCards.filter(
        (card) => card.dataset.category === activeCollectionFilter
      );
    };

    const getCollectionVisibleCount = () => {
      if (window.innerWidth <= 640) {
        return 1;
      }

      if (window.innerWidth <= 1080) {
        return 2;
      }

      return 3;
    };

    const getCollectionMaxIndex = () =>
      Math.max(0, getVisibleCollectionCards().length - getCollectionVisibleCount());

    const createCollectionSlide = (
      startIndex: number,
      cards: HTMLElement[],
      visibleCount: number,
      isClone = false
    ) => {
      const slide = document.createElement("div");
      slide.className = "collection-slide";

      if (isClone) {
        slide.dataset.clone = "true";
      }

      cards.slice(startIndex, startIndex + visibleCount).forEach((card) => {
        const cardClone = card.cloneNode(true) as HTMLElement;
        cardClone.classList.remove("reveal", "is-visible");

        if (isClone) {
          cardClone.setAttribute("aria-hidden", "true");
        }

        slide.append(cardClone);
      });

      return slide;
    };

    const setCollectionTrackPosition = (animate = true) => {
      if (!collectionTrack) {
        return;
      }

      collectionTrack.style.transition = animate ? "" : "none";
      collectionTrack.style.transform = `translateX(-${collectionSlideIndex * 100}%)`;

      if (!animate) {
        collectionTrack.getBoundingClientRect();
        collectionTrack.style.transition = "";
      }
    };

    const updateCollectionCarousel = () => {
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
        fragment.append(
          createCollectionSlide(maxIndex, activeCards, visibleCount, true)
        );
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
    };

    const moveCollectionCarousel = (direction: "next" | "prev") => {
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
    };

    const restartCollectionAutoplay = () => {
      if (collectionAutoplayId) {
        window.clearInterval(collectionAutoplayId);
      }

      collectionAutoplayId = window.setInterval(() => {
        const activeCards = getVisibleCollectionCards();

        if (activeCards.length > getCollectionVisibleCount()) {
          moveCollectionCarousel("next");
        }
      }, 3800);
    };

    const applyCollectionFocus = (filter: string) => {
      activeCollectionFilter = filter;
      collectionIndex = 0;
      updateCollectionCarousel();
      restartCollectionAutoplay();
    };

    filterButtons.forEach((button) => {
      on(button, "click", () => {
        const filter = button.dataset.filter ?? "all";

        filterButtons.forEach((item) => item.classList.remove("active"));
        button.classList.add("active");

        applyCollectionFocus(filter);
      });
    });

    if (collectionPrevButton) {
      on(collectionPrevButton, "click", () => {
        moveCollectionCarousel("prev");
        restartCollectionAutoplay();
      });
    }

    if (collectionNextButton) {
      on(collectionNextButton, "click", () => {
        moveCollectionCarousel("next");
        restartCollectionAutoplay();
      });
    }

    if (collectionTrack) {
      on(collectionTrack, "transitionend", (event) => {
        if (!(event instanceof TransitionEvent) || event.propertyName !== "transform") {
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

    const readCart = (): Array<{ name: string; price: string }> => {
      try {
        const items = window.localStorage.getItem(CART_STORAGE_KEY);
        return items ? (JSON.parse(items) as Array<{ name: string; price: string }>) : [];
      } catch {
        return [];
      }
    };

    const writeCart = (items: Array<{ name: string; price: string }>) => {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    };

    const updateCartCount = () => {
      if (!cartCount) {
        return;
      }

      cartCount.textContent = String(readCart().length);
    };

    const addItemToCart = (item: { name: string; price: string }) => {
      const items = readCart();
      items.push(item);
      writeCart(items);
      updateCartCount();
    };

    addToCartButtons.forEach((button) => {
      on(button, "click", () => {
        const productCard = button.closest<HTMLElement>(".product-card");

        if (!productCard) {
          return;
        }

        addItemToCart({
          name: productCard.dataset.product ?? "Product",
          price: productCard.dataset.price ?? "",
        });

        button.classList.add("is-added");
        button.textContent = "Added";

        registerTimeout(() => {
          button.classList.remove("is-added");
          button.textContent = "Add to Cart";
        }, 1400);
      });
    });

    const closeProductModal = () => {
      if (!productModal) {
        return;
      }

      productModal.classList.remove("is-open");
      productModal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    const openProductModal = (productCard: HTMLElement) => {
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
        name: productCard.dataset.product ?? "Product",
        price: productCard.dataset.price ?? "",
        category: productCard.dataset.category ?? "",
        material: productCard.dataset.material ?? "",
        size: productCard.dataset.size ?? "",
        details: productCard.dataset.details ?? "",
      };

      modalTitle.textContent = activeProduct.name;
      modalPrice.textContent = activeProduct.price;
      modalDescription.textContent = activeProduct.details;
      modalCategory.textContent = activeProduct.category;
      modalMaterial.textContent = activeProduct.material;
      modalSize.textContent = activeProduct.size;
      modalWhatsapp.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `Hello Nestora, I want to buy the ${activeProduct.name}.`
      )}`;
      modalAddToCart.textContent = "Add to Cart";
      modalAddToCart.classList.remove("is-added");

      modalVisual.className = "modal-visual";

      const category = activeProduct.category.toLowerCase();

      if (category.includes("living")) {
        modalVisual.classList.add("visual-living");
      } else if (category.includes("dining")) {
        modalVisual.classList.add("visual-dining");
      } else if (category.includes("bedroom")) {
        modalVisual.classList.add("visual-bedroom");
      } else if (category.includes("office")) {
        modalVisual.classList.add("visual-office");
      }

      productModal.classList.add("is-open");
      productModal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    };

    const showHeroSlide = (index: number) => {
      heroSlides.forEach((slide, slideIndex) => {
        slide.classList.toggle("is-active", slideIndex === index);
      });

      heroDots.forEach((dot, dotIndex) => {
        dot.classList.toggle("is-active", dotIndex === index);
      });

      activeHeroSlide = index;
    };

    const updateTestimonialMetrics = () => {
      if (!testimonialTrack) {
        testimonialLoopWidth = 0;
        return;
      }

      const firstClone = testimonialTrack.querySelector<HTMLElement>(
        '.testimonial-card[data-clone="true"]'
      );

      testimonialLoopWidth = firstClone
        ? firstClone.offsetLeft
        : testimonialTrack.scrollWidth / 2;
    };

    const applyTestimonialOffset = () => {
      if (!testimonialTrack) {
        return;
      }

      testimonialTrack.style.transform = `translate3d(-${testimonialOffset}px, 0, 0)`;
    };

    const normalizeTestimonialOffset = () => {
      if (testimonialLoopWidth <= 0) {
        return;
      }

      while (testimonialOffset >= testimonialLoopWidth) {
        testimonialOffset -= testimonialLoopWidth;
      }

      while (testimonialOffset < 0) {
        testimonialOffset += testimonialLoopWidth;
      }
    };

    const getTestimonialStep = () => {
      if (!testimonialTrack) {
        return 0;
      }

      const firstCard = testimonialTrack.querySelector<HTMLElement>(
        '.testimonial-card:not([data-clone="true"])'
      );

      if (!firstCard) {
        return 0;
      }

      const styles = window.getComputedStyle(testimonialTrack);
      const gapValue = styles.columnGap || styles.gap || "0";
      const gap = Number.parseFloat(gapValue) || 0;

      return firstCard.getBoundingClientRect().width + gap;
    };

    const stepTestimonials = (direction: "next" | "prev") => {
      const step = getTestimonialStep();

      if (step <= 0) {
        return;
      }

      testimonialOffset += direction === "next" ? step : -step;
      normalizeTestimonialOffset();
      applyTestimonialOffset();
    };

    const startTestimonialMarquee = () => {
      if (!testimonialTrack || testimonialLoopWidth <= 0) {
        return;
      }

      if (testimonialFrameId) {
        window.cancelAnimationFrame(testimonialFrameId);
      }

      testimonialLastTimestamp = 0;

      const tick = (timestamp: number) => {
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
    };

    const stopTestimonialMarquee = () => {
      if (testimonialFrameId) {
        window.cancelAnimationFrame(testimonialFrameId);
        testimonialFrameId = 0;
      }

      testimonialLastTimestamp = 0;
    };

    const setupInfiniteTestimonials = () => {
      if (!testimonialTrack || !testimonialViewport) {
        return;
      }

      const originalCards = Array.from(
        testimonialTrack.querySelectorAll<HTMLElement>(
          '.testimonial-card:not([data-clone="true"])'
        )
      );

      if (originalCards.length === 0) {
        return;
      }

      testimonialTrack
        .querySelectorAll<HTMLElement>('.testimonial-card[data-clone="true"]')
        .forEach((card) => {
          card.remove();
        });

      const fragment = document.createDocumentFragment();

      originalCards.forEach((card) => {
        const clone = card.cloneNode(true) as HTMLElement;
        clone.dataset.clone = "true";
        clone.setAttribute("aria-hidden", "true");
        fragment.append(clone);
      });

      testimonialTrack.append(fragment);
      updateTestimonialMetrics();
      testimonialOffset = 0;
      applyTestimonialOffset();
    };

    productCards.forEach((card) => {
      card.tabIndex = 0;

      on(card, "click", (event) => {
        const target = event.target;

        if (!(target instanceof HTMLElement)) {
          return;
        }

        if (target.closest(".product-actions") || target.closest(".product-save")) {
          return;
        }

        openProductModal(card);
      });

      on(card, "keydown", (event) => {
        if (!(event instanceof KeyboardEvent)) {
          return;
        }

        const target = event.target;

        if (
          target instanceof HTMLElement &&
          (target.closest(".product-actions") || target.closest(".product-save"))
        ) {
          return;
        }

        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openProductModal(card);
        }
      });
    });

    productFilterButtons.forEach((button) => {
      on(button, "click", () => {
        productFilterButtons.forEach((item) => {
          item.classList.remove("is-active");
          item.setAttribute("aria-pressed", "false");
        });

        button.classList.add("is-active");
        button.setAttribute("aria-pressed", "true");
      });
    });

    productSaveButtons.forEach((button) => {
      on(button, "click", () => {
        button.classList.toggle("is-active");
      });
    });

    if (modalAddToCart) {
      on(modalAddToCart, "click", () => {
        if (!activeProduct) {
          return;
        }

        addItemToCart({
          name: activeProduct.name,
          price: activeProduct.price,
        });

        modalAddToCart.classList.add("is-added");
        modalAddToCart.textContent = "Added";

        registerTimeout(() => {
          modalAddToCart.classList.remove("is-added");
          modalAddToCart.textContent = "Add to Cart";
        }, 1400);
      });
    }

    if (productModal) {
      on(productModal, "click", (event) => {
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
      on(modalCloseButton, "click", closeProductModal);
    }

    on(document, "keydown", (event) => {
      if (event instanceof KeyboardEvent && event.key === "Escape") {
        closeProductModal();
      }
    });

    updateCartCount();
    updateCollectionCarousel();
    restartCollectionAutoplay();
    setupInfiniteTestimonials();
    startTestimonialMarquee();

    on(window, "resize", () => {
      updateCollectionCarousel();
      stopTestimonialMarquee();
      setupInfiniteTestimonials();
      startTestimonialMarquee();
    });

    if (testimonialPrevButton) {
      on(testimonialPrevButton, "click", () => {
        stepTestimonials("prev");
      });
    }

    if (testimonialNextButton) {
      on(testimonialNextButton, "click", () => {
        stepTestimonials("next");
      });
    }

    if (testimonialViewport) {
      on(testimonialViewport, "mouseenter", stopTestimonialMarquee);
      on(testimonialViewport, "mouseleave", startTestimonialMarquee);
      on(testimonialViewport, "focusin", stopTestimonialMarquee);
      on(testimonialViewport, "focusout", startTestimonialMarquee);
    }

    if (heroSlides.length > 1) {
      heroIntervalId = window.setInterval(() => {
        const nextSlide = (activeHeroSlide + 1) % heroSlides.length;
        showHeroSlide(nextSlide);
      }, 4500);
    }

    const revealElements = qa<HTMLElement>(".reveal");
    const revealObserver =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  entry.target.classList.add("is-visible");
                  revealObserver?.unobserve(entry.target);
                }
              });
            },
            {
              threshold: 0.15,
            }
          );

    revealElements.forEach((element) => {
      if (revealObserver) {
        revealObserver.observe(element);
      } else {
        element.classList.add("is-visible");
      }
    });

    return () => {
      cleanups.forEach((cleanup) => cleanup());
      timeouts.forEach((timeoutId) => window.clearTimeout(timeoutId));

      if (collectionAutoplayId) {
        window.clearInterval(collectionAutoplayId);
      }

      if (heroIntervalId) {
        window.clearInterval(heroIntervalId);
      }

      if (testimonialFrameId) {
        window.cancelAnimationFrame(testimonialFrameId);
      }

      revealObserver?.disconnect();
      document.body.style.overflow = "";
    };
  }, [markup]);

  return <div ref={containerRef} dangerouslySetInnerHTML={{ __html: markup }} />;
}

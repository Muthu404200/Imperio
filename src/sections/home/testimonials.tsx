"use client";

import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { SectionTitle } from "@/components/common/section-title";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/utils/cn";

interface ReviewImage {
  id: number;
  src: string;
  alt: string;
}

const REVIEW_IMAGES: ReviewImage[] = Array.from({ length: 16 }, (_, index) => {
  const num = String(index + 1).padStart(2, "0");
  return {
    id: index + 1,
    src: `/images/reviews/review-${num}.jpeg`,
    alt: `Imperio customer review screenshot ${index + 1}`,
  };
});

const slideVariants = {
  enter: (direction: number) => ({
    x: direction === 0 ? 0 : direction > 0 ? 40 : -40,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction === 0 ? 0 : direction > 0 ? -40 : 40,
    opacity: 0,
  }),
};

export function Testimonials() {
  const [showAll, setShowAll] = React.useState(false);
  const [carouselApi, setCarouselApi] = React.useState<CarouselApi>();
  const [currentSlide, setCurrentSlide] = React.useState(0);
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const [direction, setDirection] = React.useState<number>(0);

  const sectionRef = React.useRef<HTMLElement | null>(null);
  const triggerRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const lastOpenedIndexRef = React.useRef<number | null>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const pointerStartRef = React.useRef<{ x: number; y: number } | null>(null);
  const wasDraggedRef = React.useRef(false);

  const openReview = React.useCallback((index: number) => {
    lastOpenedIndexRef.current = index;
    setDirection(0);
    setActiveIndex(index);
  }, []);

  const closeReview = React.useCallback(() => {
    setActiveIndex(null);
    const triggerIndex = lastOpenedIndexRef.current;
    if (triggerIndex !== null) {
      requestAnimationFrame(() => {
        triggerRefs.current[triggerIndex]?.focus();
      });
    }
  }, []);

  const showPrev = React.useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev) =>
      prev === null
        ? 0
        : (prev - 1 + REVIEW_IMAGES.length) % REVIEW_IMAGES.length
    );
  }, []);

  const showNext = React.useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) =>
      prev === null ? 0 : (prev + 1) % REVIEW_IMAGES.length
    );
  }, []);

  const handleToggleShowAll = React.useCallback(() => {
    if (showAll) {
      setShowAll(false);
      setCurrentSlide(0);
      sectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } else {
      setShowAll(true);
    }
  }, [showAll]);

  React.useEffect(() => {
    if (!carouselApi) return;

    const handleSelect = () => {
      setCurrentSlide(carouselApi.selectedScrollSnap());
    };

    carouselApi.on("select", handleSelect);
    carouselApi.on("reInit", handleSelect);

    return () => {
      carouselApi.off("select", handleSelect);
      carouselApi.off("reInit", handleSelect);
    };
  }, [carouselApi]);

  React.useEffect(() => {
    if (activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeReview();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        showPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, closeReview, showPrev, showNext]);

  const activeReview = activeIndex !== null ? REVIEW_IMAGES[activeIndex] : null;

  const renderReviewCard = (
    review: ReviewImage,
    index: number,
    isCarouselCard = false
  ) => (
    <button
      ref={(el) => {
        triggerRefs.current[index] = el;
      }}
      type="button"
      onPointerDown={(e) => {
        if (!isCarouselCard) return;
        pointerStartRef.current = { x: e.clientX, y: e.clientY };
        wasDraggedRef.current = false;
      }}
      onPointerMove={(e) => {
        if (!isCarouselCard || !pointerStartRef.current) return;
        if (
          Math.abs(e.clientX - pointerStartRef.current.x) > 8 ||
          Math.abs(e.clientY - pointerStartRef.current.y) > 8
        ) {
          wasDraggedRef.current = true;
        }
      }}
      onClick={() => {
        if (isCarouselCard && wasDraggedRef.current) {
          wasDraggedRef.current = false;
          return;
        }
        openReview(index);
      }}
      aria-label={`View customer review ${index + 1} of ${REVIEW_IMAGES.length}`}
      className="group relative block w-full overflow-hidden rounded-sm glass border border-white/10 hover:border-accent/50 transition-all duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-black/70">
        <Image
          src={review.src}
          alt={review.alt}
          fill
          loading={index < 4 ? "eager" : "lazy"}
          draggable={false}
          sizes="(max-width: 639px) 82vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw"
          className="object-contain select-none transition-transform duration-500 ease-out group-hover:scale-105"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />

        <span className="pointer-events-none absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/75 text-white opacity-0 backdrop-blur-sm transition-all duration-300 translate-y-2 group-hover:translate-y-0 group-hover:opacity-100 group-hover:border-accent group-hover:text-accent group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
          <Expand className="h-4 w-4" />
        </span>
      </div>
    </button>
  );

  return (
    <section
      ref={sectionRef}
      className="py-24 bg-rich-black relative overflow-hidden"
    >
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-accent/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <SectionTitle
          title="Client Voices"
          subtitle="Real feedback shared by customers who chose Imperio for quality, comfort, and everyday style."
        />

        <motion.div
          id="client-voices-gallery"
          className="mt-14"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <AnimatePresence mode="wait" initial={false}>
            {!showAll ? (
              <motion.div
                key="reviews-carousel"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              >
                <div className="relative md:px-12">
                  <Carousel
                    setApi={setCarouselApi}
                    opts={{
                      align: "start",
                      loop: true,
                      slidesToScroll: 1,
                      dragFree: false,
                    }}
                    aria-label="Customer reviews carousel"
                    className="w-full"
                  >
                    <CarouselContent className="-ml-3 sm:-ml-4 lg:-ml-5 py-1">
                      {REVIEW_IMAGES.map((review, index) => (
                        <CarouselItem
                          key={review.id}
                          className="pl-3 sm:pl-4 lg:pl-5 basis-[82%] sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
                        >
                          {renderReviewCard(review, index, true)}
                        </CarouselItem>
                      ))}
                    </CarouselContent>

                    {/* Tablet / Laptop / Desktop Side Arrows */}
                    <CarouselPrevious
                      aria-label="Previous customer reviews"
                      className="hidden md:flex left-0 h-10 w-10 border-white/20 bg-dark-gray/80 text-white backdrop-blur-sm hover:border-accent hover:bg-accent hover:text-primary cursor-pointer"
                    />
                    <CarouselNext
                      aria-label="Next customer reviews"
                      className="hidden md:flex right-0 h-10 w-10 border-white/20 bg-dark-gray/80 text-white backdrop-blur-sm hover:border-accent hover:bg-accent hover:text-primary cursor-pointer"
                    />
                  </Carousel>
                </div>

                {/* Pagination Dots & Mobile Touch Controls */}
                <div className="mt-7 flex flex-col items-center gap-4">
                  <div
                    className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
                    role="tablist"
                    aria-label="Customer review slides"
                  >
                    {REVIEW_IMAGES.map((review, index) => {
                      const isActive = currentSlide === index;
                      return (
                        <button
                          key={review.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-label={`Go to review ${index + 1}`}
                          onClick={() => carouselApi?.scrollTo(index)}
                          className={cn(
                            "h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer",
                            isActive
                              ? "w-6 bg-accent"
                              : "w-2 bg-white/25 hover:bg-white/50"
                          )}
                        />
                      );
                    })}
                  </div>

                  {/* Mobile Prev / Counter / Next Bar */}
                  <div className="flex items-center justify-center gap-5 md:hidden">
                    <button
                      type="button"
                      onClick={() => carouselApi?.scrollPrev()}
                      aria-label="Previous customer review"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-dark-gray/80 text-white transition-colors hover:border-accent hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <span className="min-w-[4.5rem] text-center text-xs uppercase tracking-widest text-gray-400">
                      {currentSlide + 1} / {REVIEW_IMAGES.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => carouselApi?.scrollNext()}
                      aria-label="Next customer review"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-dark-gray/80 text-white transition-colors hover:border-accent hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="reviews-grid"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6"
              >
                {REVIEW_IMAGES.map((review, index) => (
                  <motion.div
                    key={review.id}
                    initial={{ opacity: 0, y: 20, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      duration: 0.35,
                      delay: (index % 4) * 0.05,
                      ease: "easeOut",
                    }}
                  >
                    {renderReviewCard(review, index)}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="mt-10 flex justify-center">
          <Button
            type="button"
            variant="outline"
            onClick={handleToggleShowAll}
            aria-expanded={showAll}
            aria-controls="client-voices-gallery"
            className="border-white/20 text-white hover:bg-white/10 hover:border-accent/50 px-8 cursor-pointer"
          >
            {showAll ? "See Less" : "See More"}
            <ChevronDown
              className={cn(
                "ml-2 h-4 w-4 transition-transform duration-300",
                showAll && "rotate-180"
              )}
            />
          </Button>
        </div>
      </div>

      {/* Lightbox Gallery Modal */}
      <AnimatePresence>
        {activeReview && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeReview}
            role="dialog"
            aria-modal="true"
            aria-label="Customer Review Gallery"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex w-full max-w-2xl flex-col items-center"
            >
              {/* Top Controls */}
              <div className="mb-3 flex w-full max-w-md items-center justify-between text-xs uppercase tracking-widest text-gray-300">
                <span>
                  {activeIndex + 1} / {REVIEW_IMAGES.length}
                </span>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeReview}
                  aria-label="Close review gallery"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-dark-gray/80 text-white transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Image Viewer with Navigation */}
              <div className="relative flex w-full items-center justify-center gap-2 sm:gap-4">
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Previous review"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-dark-gray/80 text-white transition-colors hover:border-accent hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <div className="relative h-[74vh] max-h-[720px] w-full max-w-md overflow-hidden rounded-sm border border-white/10 bg-rich-black shadow-2xl">
                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.div
                      key={activeReview.id}
                      custom={direction}
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.22, ease: "easeInOut" }}
                      className="relative h-full w-full"
                    >
                      <Image
                        src={activeReview.src}
                        alt={activeReview.alt}
                        fill
                        priority
                        sizes="(max-width: 768px) 85vw, 448px"
                        className="object-contain p-2"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>

                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next review"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-dark-gray/80 text-white transition-colors hover:border-accent hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

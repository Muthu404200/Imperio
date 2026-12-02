"use client";

import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { SectionTitle } from "@/components/common/section-title";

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
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const [direction, setDirection] = React.useState<number>(0);
  const triggerRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const lastOpenedIndexRef = React.useRef<number | null>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement | null>(null);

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

  return (
    <section className="py-24 bg-rich-black relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-accent/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <SectionTitle
          title="Client Voices"
          subtitle="Real feedback shared by customers who chose Imperio for quality, comfort, and everyday style."
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 mt-14">
          {REVIEW_IMAGES.map((review, index) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                duration: 0.5,
                delay: (index % 4) * 0.08,
                ease: "easeOut",
              }}
            >
              <button
                ref={(el) => {
                  triggerRefs.current[index] = el;
                }}
                type="button"
                onClick={() => openReview(index)}
                aria-label={`View customer review ${index + 1} of ${REVIEW_IMAGES.length}`}
                className="group relative block w-full overflow-hidden rounded-sm glass border border-white/10 hover:border-accent/50 transition-all duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
              >
                <div className="relative aspect-[2/3] w-full overflow-hidden bg-black/70">
                  <Image
                    src={review.src}
                    alt={review.alt}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-contain transition-transform duration-500 ease-out group-hover:scale-105"
                  />

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />

                  <span className="pointer-events-none absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/75 text-white opacity-0 backdrop-blur-sm transition-all duration-300 translate-y-2 group-hover:translate-y-0 group-hover:opacity-100 group-hover:border-accent group-hover:text-accent group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                    <Expand className="h-4 w-4" />
                  </span>
                </div>
              </button>
            </motion.div>
          ))}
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

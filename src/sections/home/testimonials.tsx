"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { SectionTitle } from "@/components/common/section-title";
import { Star } from "lucide-react";
import { cn } from "@/utils/cn";

const TESTIMONIALS = [
  {
    name: "Alexander M.",
    role: "Verified Buyer",
    content: "The Obsidian Chronograph exceeded all my expectations. The craftsmanship is flawless, and it feels incredibly premium on the wrist. A true masterpiece.",
    rating: 5,
  },
  {
    name: "Sophia L.",
    role: "Verified Buyer",
    content: "I've never worn a t-shirt quite like this. The silk blend makes it drape perfectly, and it has maintained its quality after several washes.",
    rating: 5,
  },
  {
    name: "James T.",
    role: "Verified Buyer",
    content: "The Midnight Onyx sneakers are the perfect balance of comfort and luxury. I can wear them all day and they still look immaculate.",
    rating: 5,
  }
];

export function Testimonials() {
  return (
    <section className="py-24 bg-rich-black relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-accent/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      
      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <SectionTitle 
          title="Client Voices" 
          subtitle="Don't just take our word for it. Hear from those who have experienced the Luxe difference."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          {TESTIMONIALS.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              className="glass p-8 rounded-sm relative group"
            >
              <div className="flex gap-1 mb-6 text-accent">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-gray-300 font-serif italic mb-8 leading-relaxed text-lg">
                "{testimonial.content}"
              </p>
              <div>
                <h4 className="font-semibold text-white tracking-wider uppercase text-sm mb-1">{testimonial.name}</h4>
                <span className="text-xs text-gray-500 uppercase tracking-widest">{testimonial.role}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

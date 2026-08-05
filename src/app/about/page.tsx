"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { SectionTitle } from "@/components/common/section-title";
import { Breadcrumb } from "@/components/common/breadcrumb";

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 lg:px-8 py-32">
      <Breadcrumb items={[{ label: "About Us" }]} />
      
      <SectionTitle 
        title="Our Story" 
        subtitle="The pursuit of perfection in every stitch, every movement, and every detail." 
        align="center"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mt-20 items-center">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative aspect-square rounded-sm overflow-hidden"
        >
          <Image 
            src="https://images.unsplash.com/photo-1558769132-cb1fac0840d2?q=80&w=1600&auto=format&fit=crop" 
            alt="Atelier" 
            fill 
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="space-y-8 text-gray-400 leading-relaxed font-light text-lg"
        >
          <h2 className="text-3xl font-serif font-bold text-white uppercase tracking-wider mb-6">A Legacy of Excellence</h2>
          <p>
            Established with a singular vision, Luxe was born out of a desire to create fashion that transcends the ephemeral nature of trends. We believe that true luxury lies in the uncompromising quality of materials and the mastery of the artisans who shape them.
          </p>
          <p>
            Every piece bearing our name has undergone a rigorous journey—from the selection of the finest raw materials to the meticulous craftsmanship that brings our designs to life. Our dedication to this process ensures that each item is not merely worn, but experienced.
          </p>
          <div className="grid grid-cols-2 gap-8 pt-8 border-t border-white/10 mt-12">
            <div>
              <p className="text-4xl font-serif font-bold text-accent mb-2">2014</p>
              <p className="text-sm uppercase tracking-widest">Founded</p>
            </div>
            <div>
              <p className="text-4xl font-serif font-bold text-accent mb-2">1M+</p>
              <p className="text-sm uppercase tracking-widest">Happy Clients</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

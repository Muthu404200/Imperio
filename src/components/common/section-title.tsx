import * as React from "react";
import { cn } from "@/utils/cn";
import { motion } from "framer-motion";

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  align?: "left" | "center" | "right";
  className?: string;
}

export function SectionTitle({ title, subtitle, align = "center", className }: SectionTitleProps) {
  return (
    <div className={cn("mb-12", {
      "text-left": align === "left",
      "text-center": align === "center",
      "text-right": align === "right",
    }, className)}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold tracking-wider uppercase mb-4 text-white">
          {title}
        </h2>
        {subtitle && (
          <p className="text-gray-400 max-w-2xl mx-auto text-sm md:text-base tracking-wide">
            {subtitle}
          </p>
        )}
        <div className={cn("h-0.5 bg-accent mt-6 w-24", {
          "ml-0": align === "left",
          "mx-auto": align === "center",
          "mr-0": align === "right",
        })} />
      </motion.div>
    </div>
  );
}

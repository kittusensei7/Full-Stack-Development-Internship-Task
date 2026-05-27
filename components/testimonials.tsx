"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { GlassCard } from "./ui/glass-card";

interface Testimonial {
  id: number;
  name: string;
  role: string;
  company: string;
  content: string;
  image: string;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Aisha Rahman",
    role: "Senior Frontend Engineer",
    company: "Google",
    content: "The mentorship I received through the She Can Foundation changed my career trajectory. Having a senior dev guide me through system design gave me the confidence to ace my interviews.",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200&h=200",
  },
  {
    id: 2,
    name: "Elena Rostova",
    role: "Cloud Architect",
    company: "Amazon Web Services",
    content: "Transitioning from finance to tech was terrifying. The portal provided a community of supportive peers and structured study groups that kept me accountable every day.",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200&h=200",
  },
  {
    id: 3,
    name: "Maya Patel",
    role: "Full Stack Developer",
    company: "Stripe",
    content: "I started as a volunteer teaching HTML, and ended up landing my dream role at Stripe. The networking events and career coaching sessions are gold standards.",
    image: "https://images.unsplash.com/photo-1534751516642-a131ffd107fd?auto=format&fit=crop&q=80&w=200&h=200",
  },
];

export function Testimonials() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handlePrev = () => {
    setCurrent((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const handleNext = () => {
    setCurrent((prev) => (prev + 1) % testimonials.length);
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto px-4 py-8 flex flex-col items-center">
      <div className="absolute top-0 text-primary/10">
        <Quote className="h-24 w-24 -translate-y-8" />
      </div>

      <div className="relative w-full min-h-[260px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="w-full"
          >
            <GlassCard className="flex flex-col md:flex-row gap-6 items-center p-8 bg-card/45" hoverEffect={false}>
              <img
                src={testimonials[current].image}
                alt={testimonials[current].name}
                className="w-24 h-24 rounded-full border-4 border-primary/20 object-cover shadow-md"
              />
              <div className="flex-grow text-center md:text-left space-y-3">
                <p className="text-lg italic text-foreground/90 font-medium leading-relaxed">
                  "{testimonials[current].content}"
                </p>
                <div>
                  <h4 className="text-base font-bold text-primary font-heading">
                    {testimonials[current].name}
                  </h4>
                  <p className="text-xs text-muted-foreground font-semibold">
                    {testimonials[current].role} at {testimonials[current].company}
                  </p>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Control Dots and Arrows */}
      <div className="flex items-center gap-6 mt-6">
        <button
          onClick={handlePrev}
          className="p-2 border border-primary/10 hover:border-primary rounded-full hover:bg-primary/5 transition-all text-muted-foreground hover:text-primary focus:outline-none"
          aria-label="Previous Testimonial"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="flex gap-2">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrent(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                current === index ? "bg-primary w-6" : "bg-primary/20 hover:bg-primary/40"
              }`}
              aria-label={`Go to testimonial ${index + 1}`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          className="p-2 border border-primary/10 hover:border-primary rounded-full hover:bg-primary/5 transition-all text-muted-foreground hover:text-primary focus:outline-none"
          aria-label="Next Testimonial"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
export default Testimonials;

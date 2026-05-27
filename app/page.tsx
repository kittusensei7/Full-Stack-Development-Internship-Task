"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Particles } from "@/components/ui/particles";
import { StatsCounter } from "@/components/stats-counter";
import { Testimonials } from "@/components/testimonials";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Compass, BookOpen, Users, ArrowRight, ShieldCheck, Award } from "lucide-react";

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.1 },
    },
  } as any;

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } },
  } as any;

  const features = [
    {
      icon: Users,
      title: "1-on-1 Mentorship",
      desc: "Connect directly with senior female engineers, cloud architects, and tech executives who have walked your path.",
    },
    {
      icon: BookOpen,
      title: "Skills Acceleration",
      desc: "Access curated open-source pathways, interactive study guilds, and peer-to-peer coding bootcamps.",
    },
    {
      icon: Compass,
      title: "Career Navigation",
      desc: "Receive customized portfolio reviews, technical interview prep, and direct job match connections.",
    },
  ];

  return (
    <div className="relative w-full overflow-hidden flex flex-col items-center">
      {/* 1. HERO SECTION */}
      <section className="relative w-full min-h-[90vh] flex flex-col items-center justify-center py-20 px-4 sm:px-6 lg:px-8 bg-gradient-soft border-b border-primary/5">
        <Particles />
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="relative max-w-5xl mx-auto text-center space-y-8 z-10"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-effect border-primary/20 text-xs font-semibold text-primary uppercase tracking-widest shadow-sm">
            <Award className="h-4 w-4 text-primary" />
            <span>Empowering Women in Tech</span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-6xl lg:text-7xl font-heading font-extrabold tracking-tight leading-[1.1] text-foreground"
          >
            She Can Foundation <br />
            <span className="text-gradient">Community Connect</span> Portal
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="max-w-2xl mx-auto text-base sm:text-xl text-muted-foreground leading-relaxed"
          >
            A high-growth portal designed to bridge the gender gap in tech. Explore free technical mentoring, code masterclasses, and a powerful network of peers.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/apply">
              <Button variant="primary" size="lg" className="w-full sm:w-auto gap-2">
                Apply to Join
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="#about">
              <Button variant="glass" size="lg" className="w-full sm:w-auto border-primary/10">
                Explore Portal
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* 2. STATS SECTION */}
      <section className="w-full py-16 px-4 bg-background border-b border-primary/5">
        <div className="max-w-7xl mx-auto flex flex-col items-center space-y-6">
          <h2 className="text-center text-sm font-semibold uppercase tracking-wider text-muted-foreground font-heading">
            Our Growing Impact Worldwide
          </h2>
          <StatsCounter />
        </div>
      </section>

      {/* 3. ABOUT & FEATURES SECTION */}
      <section id="about" className="w-full py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-foreground">
              Why Join the Community?
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              We provide the framework, the mentorship, and the opportunities. All you need to bring is your curiosity and drive.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feat, idx) => (
              <GlassCard key={idx} className="flex flex-col h-full bg-card/60" delay={idx * 0.1}>
                <div className="h-12 w-12 rounded-xl bg-gradient-rose-lavender text-white flex items-center justify-center mb-6 shadow shadow-primary/20">
                  <feat.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3 font-heading">
                  {feat.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed flex-grow">
                  {feat.desc}
                </p>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* 4. TESTIMONIALS SECTION */}
      <section className="w-full py-20 px-4 sm:px-6 lg:px-8 bg-background">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-foreground">
              Empowered Voices
            </h2>
            <p className="text-muted-foreground">
              Hear directly from women who broke through the barriers and scaled their skills.
            </p>
          </div>
          <Testimonials />
        </div>
      </section>

      {/* 5. CALL TO ACTION BANNER */}
      <section className="w-full py-20 px-4 sm:px-6 lg:px-8 bg-gradient-rose-lavender text-white relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.15),transparent)] pointer-events-none" />
        <div className="relative max-w-4xl mx-auto text-center space-y-8 z-10">
          <h2 className="text-3xl sm:text-5xl font-heading font-extrabold">
            Ready to Take Your Tech Career to the Next Level?
          </h2>
          <p className="max-w-xl mx-auto text-rose-100 text-sm sm:text-base leading-relaxed">
            Apply now to be connected with peer cohorts, custom materials, and career development support. It takes less than 2 minutes.
          </p>
          <div className="flex justify-center">
            <Link href="/apply">
              <button className="px-8 py-4 bg-white text-primary font-bold rounded-xl shadow-lg hover:shadow-xl active:scale-95 transition-all flex items-center gap-2">
                Get Started Now
                <ArrowRight className="h-5 w-5" />
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

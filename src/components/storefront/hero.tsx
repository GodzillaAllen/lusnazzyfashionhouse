"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useT } from "@/components/providers/i18n-provider";
import type { Locale } from "@/lib/i18n/config";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero({ locale }: { locale: Locale }) {
  const t = useT();
  const reduce = useReducedMotion();

  const fade = (delay: number) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 24 },
    animate: reduce ? { opacity: 1 } : { opacity: 1, y: 0 },
    transition: { duration: 0.9, ease: EASE, delay },
  });

  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden">
      {/* Background artwork */}
      <Image
        src="/images/hero.svg"
        alt=""
        aria-hidden
        fill
        priority
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-obsidian-900/40 via-crimson-950/30 to-obsidian-900/80" />

      {/* Floating lozenges */}
      {!reduce && (
        <>
          <motion.div
            aria-hidden
            className="absolute left-[8%] top-[24%] h-24 w-24 rotate-45 border border-gold-400/30"
            animate={{ y: [0, -16, 0], rotate: [45, 55, 45] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden
            className="absolute right-[10%] bottom-[20%] h-32 w-32 rotate-45 border border-cream/15"
            animate={{ y: [0, 18, 0], rotate: [45, 38, 45] }}
            transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          />
        </>
      )}

      {/* Content */}
      <div className="container-luxe relative z-10 flex flex-col items-center pt-24 text-center">
        <motion.p {...fade(0.1)} className="eyebrow text-gold-300">
          {t("hero.eyebrow")}
        </motion.p>

        <motion.h1
          {...fade(0.25)}
          className="mt-5 max-w-4xl font-display text-5xl font-semibold leading-[1.05] text-cream sm:text-6xl lg:text-7xl"
        >
          {t("hero.title")}
        </motion.h1>

        <motion.p
          {...fade(0.4)}
          className="mt-6 max-w-xl text-base leading-relaxed text-cream/80 sm:text-lg"
        >
          {t("hero.subtitle")}
        </motion.p>

        <motion.div {...fade(0.55)} className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link href={`/${locale}/shop`} className="btn-primary group">
            {t("hero.cta_shop")}
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <Link
            href={`/${locale}/about`}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-cream/30 px-7 py-3 text-sm font-medium uppercase tracking-wider text-cream transition-colors duration-300 hover:border-gold-400 hover:text-gold-300"
          >
            {t("hero.cta_story")}
          </Link>
        </motion.div>
      </div>

      {/* Scroll cue */}
      {!reduce && (
        <motion.div
          aria-hidden
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="flex h-10 w-6 items-start justify-center rounded-full border border-cream/40 p-1.5">
            <div className="h-2 w-1 rounded-full bg-cream/70" />
          </div>
        </motion.div>
      )}
    </section>
  );
}

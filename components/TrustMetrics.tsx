'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  motion,
  useInView,
  useReducedMotion,
} from 'framer-motion';
import Watermark from './Watermark';
import SectionHeading from './SectionHeading';
import { fadeUp, containerStagger, VIEWPORT_ONCE } from './motion';

export default function TrustMetrics() {
  const t = useTranslations('TrustMetrics');
  const reduce = useReducedMotion();
  const target = t.raw('yearsValue') as number;

  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [count, setCount] = useState(reduce ? target : 0);
  const [sheen, setSheen] = useState(false);

  useEffect(() => {
    if (!inView) return;
    setSheen(true);
    if (reduce) {
      setCount(target);
      return;
    }
    const duration = 1800;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.round(eased * target));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, target]);

  return (
    <section
      id="guven"
      className="relative overflow-hidden border-t border-frame bg-graphite py-24 lg:py-32"
    >
      <Watermark position="right" className="-top-8 pr-4 lg:pr-16">
        {t('watermark')}
      </Watermark>

      <div className="relative z-10 mx-auto max-w-[1600px] px-6 sm:px-10 lg:px-20">
        <SectionHeading index="01" eyebrow={t('eyebrow')} title={t('title')} />

        <motion.div
          ref={ref}
          variants={containerStagger}
          initial="hidden"
          whileInView="show"
          viewport={VIEWPORT_ONCE}
          className="mt-14 grid items-center gap-12 lg:grid-cols-[auto_1fr]"
        >
          {/* Oversized metallic numeral */}
          <motion.div variants={fadeUp} className="flex items-end gap-5">
            <span
              className={`metallic-numeral font-display font-black leading-none tracking-tighter ${
                sheen ? 'sheen-on' : ''
              }`}
              style={{ fontSize: 'clamp(7rem, 20vw, 17rem)' }}
            >
              {count}+
            </span>
            <span className="mb-6 max-w-[7rem] font-body text-xs font-semibold uppercase tracking-widest2 text-muted/70">
              {t('yearsLabel')}
            </span>
          </motion.div>

          {/* Supporting note */}
          <motion.div variants={fadeUp} className="max-w-xl">
            <p className="font-body text-lg leading-relaxed text-muted lg:text-xl">
              {t('note')}
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

import { getTranslations } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Link } from '@/i18n/navigation';

export default async function NotFound() {
  const t = await getTranslations('NotFound');

  return (
    <>
      <Navbar />
      <main className="bg-graphite">
        <section className="mx-auto flex min-h-[75vh] max-w-[1600px] flex-col justify-center px-6 pb-20 pt-[calc(var(--nav-height)+3rem)] sm:px-10 lg:px-20">
          <span className="font-display text-7xl font-black leading-none text-brass sm:text-8xl">
            404
          </span>
          <h1 className="mt-5 max-w-3xl font-display text-3xl font-extrabold tracking-tight text-ivory sm:text-5xl">
            {t('title')}
          </h1>
          <p className="mt-5 max-w-xl font-body text-base leading-relaxed text-ivory/[0.87]">
            {t('body')}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/"
              className="group flex items-center gap-2 bg-brass px-6 py-3.5 font-body text-sm font-semibold text-graphite transition-colors hover:bg-brass-light"
            >
              {t('home')}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/iletisim"
              className="px-6 py-3.5 font-body text-sm font-semibold text-ivory frame-outline-strong transition-colors hover:border-brass hover:text-brass"
            >
              {t('contact')}
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

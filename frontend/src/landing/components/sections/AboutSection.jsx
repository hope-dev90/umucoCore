import { ArrowRight } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';
import VideoShowcase from './about/VideoShowcase';
import { useLanguage } from '../../context/LanguageContext';
import { ARCHIVE_COLLECTIONS } from '../../data/landing';
import { LINKS } from '../../config/links';

/** About: full-screen video showcase, then "The Digital Archive" cards. */
export default function AboutSection() {
  const { t } = useLanguage();

  return (
    <>
    <VideoShowcase />
    <section id="archive-collections" className="w-full scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16 md:py-24 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-4 px-2 sm:flex-row sm:items-end sm:px-0 md:mb-16">
          <SectionHeading title={t('archive.title')} subtitle={t('archive.description')} className="max-w-xl" />
          <a
            href={LINKS.collections}
            className="group inline-flex shrink-0 items-center gap-2 self-start text-sm font-semibold tracking-wide text-brand transition-colors hover:text-brand-deep sm:self-auto"
          >
            <span>{t('archive.viewAll')}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">
          {ARCHIVE_COLLECTIONS.map(({ key, icon: Icon }, index) => (
            <article
              key={key}
              className={`group flex min-h-[220px] flex-col justify-between rounded-lg border border-brand-sand/30 bg-brand-blush/15 p-6 text-left shadow-[0_14px_30px_rgba(44,26,20,0.08)] transition-all duration-300 hover:shadow-md sm:h-64 sm:p-8 sm:hover:-translate-y-1 ${
                index === 2 ? 'sm:col-span-2 lg:col-span-1' : ''
              }`}
            >
              <div>
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-brand-sand/50 bg-brand-blush/40 text-brand transition-colors duration-300 sm:mb-6 sm:h-12 sm:w-12 sm:group-hover:bg-brand sm:group-hover:text-brand-cream">
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <h3 className="mb-2 text-lg font-bold tracking-tight text-brand-ink sm:mb-3 sm:text-xl">{t(`${key}.title`)}</h3>
                <p className="text-sm leading-relaxed text-brand-muted">{t(`${key}.desc`)}</p>
              </div>
              <div className="mt-4 h-1 w-8 rounded-full bg-brand/30 transition-all duration-300 sm:group-hover:w-16 sm:group-hover:bg-brand" />
            </article>
          ))}
        </div>
      </div>
    </section>
    </>
  );
}

import { useLanguage } from '../../context/LanguageContext';
import { QUEST_STEPS } from '../../data/landing';

export default function QuestSteps() {
  const { t } = useLanguage();

  return (
    <div className="relative z-10 border-t border-brand-sand px-4 pb-20 pt-20 sm:px-6 sm:pb-28 sm:pt-24">
      <div className="relative mx-auto max-w-5xl">
        <svg
          className="pointer-events-none absolute left-0 top-2 hidden h-12 w-full md:block"
          viewBox="0 0 1000 50"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 167 25 C 300 5, 380 45, 500 25 C 620 5, 700 45, 833 25"
            stroke="#8D493A"
            strokeOpacity="0.6"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
            className="flow-line"
          />
        </svg>
        <div className="absolute bottom-8 left-[31px] top-8 border-l-2 border-dashed border-brand/30 md:hidden" />

        <ol className="relative grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-6">
          {QUEST_STEPS.map(({ titleKey, icon: Icon }, idx) => (
            <li key={titleKey} className="group flex items-center gap-5 text-left md:flex-col md:gap-0 md:text-center">
              <div className="relative grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-brand-sand bg-brand-cream text-brand shadow-sm transition-colors duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-white">
                <Icon className="h-6 w-6 transition-transform duration-300 group-hover:rotate-12" />
              </div>
              <div className="md:mt-6">
                <span className="block font-serif text-3xl font-black text-brand/40 transition-colors duration-300 group-hover:text-brand">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-1 font-bold text-brand transition-colors duration-200 group-hover:text-brand-ink">{t(titleKey)}</h3>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

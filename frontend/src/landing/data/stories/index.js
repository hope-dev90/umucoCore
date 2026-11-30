import { gihangaStory } from './gihanga';
import { nyirarucyabaStory } from './nyirarucyaba';
import { ruganzuStory } from './ruganzu';
import { kigeliStory } from './kigeli';
import { STORY_TRANSLATIONS } from './translations';

/** Stories shown in the story teaser at the top of the Community section, in order. */
export const FEATURED_STORIES = [gihangaStory, nyirarucyabaStory, ruganzuStory, kigeliStory];

const asText = (value) => (Array.isArray(value) ? value.filter(Boolean).join('\n\n') : value);

const isLangMap = (value) =>
  Boolean(value && typeof value === 'object' && !Array.isArray(value) && ('en' in value || 'rw' in value || 'fr' in value));

function pickLang(value, language, fallback) {
  if (isLangMap(value)) return asText(value[language] ?? value.en ?? fallback);
  if (language !== 'en' && fallback) return asText(fallback);
  return asText(value) ?? asText(fallback);
}

/** Returns the story with title/category/location/desc/content resolved to plain strings. */
export function localizeStory(story, language = 'en') {
  if (!story) return story;
  const localized = STORY_TRANSLATIONS[story.id]?.[language] || {};
  return {
    ...story,
    title: pickLang(story.title, language, localized.title),
    category: pickLang(story.category, language, localized.category),
    location: pickLang(story.location, language, localized.location),
    desc: pickLang(story.desc, language, localized.desc),
    content: pickLang(story.content, language, localized.content),
  };
}

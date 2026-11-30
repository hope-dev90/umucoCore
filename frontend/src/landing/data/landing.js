import { BarChart3, Compass, Flag, Gem, History, Landmark, Music, Package, Users } from 'lucide-react';
import connectShareImg from '../assets/images/connect-share.jpg';
import beneathEarthImg from '../assets/images/GOLD.jpg';
import exploreTraditionsImg from '../assets/images/explore-traditions.jpg';

export const HERO_STATS = [
  { value: '200+', labelKey: 'hero.stats.oralStories' },
  { value: '3', labelKey: 'hero.stats.languageModules' },
  { value: '24/7', labelKey: 'hero.stats.aiAssistant' },
];

export const HERO_CARDS = [
  { key: 'hero.feature1', img: connectShareImg, icon: Users },
  { key: 'hero.feature2', img: beneathEarthImg, icon: Gem },
  { key: 'hero.feature3', img: exploreTraditionsImg, icon: Compass },
];

export const QUEST_STEPS = [
  { titleKey: 'quest.pick', icon: Flag },
  { titleKey: 'quest.learn', icon: BarChart3 },
  { titleKey: 'quest.earn', icon: Package },
];

export const ARCHIVE_COLLECTIONS = [
  { key: 'archive.collection1', icon: History },
  { key: 'archive.collection2', icon: Landmark },
  { key: 'archive.collection3', icon: Music },
];

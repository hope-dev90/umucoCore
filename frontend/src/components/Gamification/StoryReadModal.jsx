import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Clock } from 'lucide-react';
import { ReadingProgress } from './ReadingProgress';
import { useGamificationContext } from '../../contexts/GamificationContext';
import { ReadingCompletePopup } from './ReadingCompletePopup';
import { StoryQuiz } from './StoryQuiz';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { localizeStory } from '../../utils/storyLocalization';
import commonsImageCache from '../../data/commonsImageCache.json';
import { hasArticle, loadArticle, readingMinutes } from '../../utils/articleLoader';

/**
 * StoryReadModal
 * A floating overlay that expands a heritage / story card into a readable view.
 * Tracks reading progress and fires gamification events as the user reads.
 *
 * Props:
 *  - story   : { id, title, desc|description, image, image_url, category, location, content, quiz }
 *  - onClose : () => void
 *  - onComplete : (story) => void
 */
export function StoryReadModal({ story, onClose, onComplete }) {
  const scrollRef = useRef(null);
  const { awardXP, refresh, xp, level, leaderboard, getCurrentLevelData, getNextLevelData } = useGamificationContext();
  const { user } = useAuth();
  const { t, language } = useLanguage();
  // Long article (data/articles/<id>.js), fetched only when this story opens.
  const [article, setArticle] = useState(null);
  const articleExpected = hasArticle(story?.id);
  useEffect(() => {
    let alive = true;
    setArticle(null);
    if (articleExpected) loadArticle(story.id).then((a) => { if (alive) setArticle(a); }).catch(() => {});
    return () => { alive = false; };
  }, [story?.id, articleExpected]);
  const localizedStory = localizeStory(article ? { ...story, content: article } : story, language);
  const [showCompletion, setShowCompletion] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [sessionXP, setSessionXP] = useState(0);
  const [compactReader, setCompactReader] = useState(() => typeof window !== 'undefined' && window.innerWidth <= 760);
  const awardedRef = useRef(false); // prevent double XP award
  const completionNotifiedRef = useRef(false);

  useEffect(() => {
    const updateReaderSize = () => setCompactReader(window.innerWidth <= 760);
    updateReaderSize();
    window.addEventListener('resize', updateReaderSize);
    return () => window.removeEventListener('resize', updateReaderSize);
  }, []);

  // Escape key dismisses the modal (unless a quiz is in progress)
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape' && !showQuiz && !showCompletion) onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, showQuiz, showCompletion]);

  // Estimate word count from available text
  const bodyText = localizedStory?.content || localizedStory?.desc || localizedStory?.description || '';
  const wordCount = bodyText.trim().split(/\s+/).filter(Boolean).length || 200;
  const xpReward = story?.xpReward ?? 50;

  const triggerCompletion = useCallback(() => {
    if (!awardedRef.current) {
      awardedRef.current = true;
      awardXP(xpReward, 'story_completed').catch(() => {});
      setSessionXP(prev => prev + xpReward);
      refresh().catch(() => {});
    }

    if (localizedStory?.quiz && localizedStory.quiz.length > 0) {
      setShowQuiz(true);
    } else {
      if (!completionNotifiedRef.current) {
        completionNotifiedRef.current = true;
        onComplete?.(localizedStory);
      }
      setShowCompletion(true);
    }
  }, [awardXP, localizedStory, onComplete, refresh, xpReward]);

  const handleQuizComplete = useCallback((bonusXP) => {
    if (bonusXP > 0) {
      awardXP(bonusXP, 'quiz_completed').catch(() => {});
      setSessionXP(prev => prev + bonusXP);
      refresh().catch(() => {});
    }
    setShowQuiz(false);
    if (!completionNotifiedRef.current) {
      completionNotifiedRef.current = true;
      onComplete?.(localizedStory);
    }
    setShowCompletion(true);
  }, [awardXP, localizedStory, onComplete, refresh]);

  // Called by "Finish Reading" button
  const handleFinishReading = useCallback(() => triggerCompletion(), [triggerCompletion]);

  const handleDismissCompletion = useCallback(() => {
    setShowCompletion(false);
    onClose();
    refresh().catch(() => {});
  }, [onClose, refresh]);

  const levelData     = getCurrentLevelData?.() || {};
  const nextLevelData = getNextLevelData?.()    || {};
  const currentXP     = xp || 0;
  const requiredXP    = nextLevelData?.requiredXP ?? levelData?.requiredXP ?? 1000;

  const image = commonsImageCache[localizedStory?.title] || localizedStory?.image_url || localizedStory?.image;
  const title = localizedStory?.title     || t('gamification.story');
  const desc  = localizedStory?.desc      || localizedStory?.description || '';
  const category = localizedStory?.category || '';
  const location = localizedStory?.location || '';

  // The story's own article text, or its description when no article exists yet.
  // (A generic filler used to be generated here; it read the same for every place.)
  const readableContent = localizedStory?.content || desc;
  // Blocks are separated by a blank line; a block starting with "## " is a section heading.
  const blocks = String(readableContent || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const articleLoading = articleExpected && !article;
  const minutes = readingMinutes(readableContent);

  return (
    <>
      <AnimatePresence>
        <motion.div
          key="story-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0, zIndex: 500,
            background: 'rgba(44,26,20,0.65)', backdropFilter: 'blur(6px)',
          }}
        />

        <motion.div
          key="story-modal-panel"
          initial={{ opacity: 0, x: '-50%', y: 60, scale: 0.97 }}
          animate={{ opacity: 1, x: '-50%', y: 0,  scale: 1,    transition: { type: 'spring', stiffness: 320, damping: 30 } }}
          exit={{    opacity: 0, x: '-50%', y: 60, scale: 0.97, transition: { duration: 0.2 } }}
          style={{
            position: 'fixed',
            top: compactReader ? '3vh' : '6vh',
            left: '50%',
            width: compactReader ? 'calc(100vw - 28px)' : 'min(760px, 72vw)',
            maxWidth: compactReader ? 720 : 760,
            maxHeight: compactReader ? '94vh' : '88vh',
            zIndex: 501, display: 'flex', flexDirection: 'column',
            background: '#FDFBF7', borderRadius: compactReader ? 18 : 16,
            boxShadow: '0 32px 80px rgba(44,26,20,0.35)',
            overflow: 'hidden',
          }}
          onClick={e => e.stopPropagation()}
        >
          {showQuiz ? (
            <StoryQuiz quizData={localizedStory.quiz} onComplete={handleQuizComplete} />
          ) : (
            <>
              {/* Reading progress bar — sticky at top */}
              <ReadingProgress
                totalWords={wordCount}
                scrollContainerRef={scrollRef}
                xpReward={xpReward}
              />

              {/* Scrollable body */}
              <div
                ref={scrollRef}
                style={{ flex: 1, overflowY: 'auto', overscrollBehavior: 'contain' }}
              >
                {/* Hero image */}
                {image && (
                  <div style={{ height: compactReader ? 220 : 190, overflow: 'hidden', margin: '0.75rem 1.25rem 0', borderRadius: 12 }}>
                    <img
                      src={image} alt={title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                )}

                {/* Header */}
                <div style={{ padding: '1.25rem 1.5rem 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px 10px', marginBottom: 6, fontSize: '0.78rem', color: '#6F5B55' }}>
                    {category && <span style={{ fontWeight: 700, color: '#8D493A' }}>{category}</span>}
                    {category && location && <span aria-hidden="true" style={{ color: '#C9B8AC' }}>&middot;</span>}
                    {location && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <MapPin size={13} aria-hidden="true" /> {location}
                      </span>
                    )}
                    {!articleLoading && minutes > 1 && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={13} aria-hidden="true" /> {t('reader.minRead', { n: minutes })}
                      </span>
                    )}
                  </div>

                  <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, color: '#2C1A14', lineHeight: 1.3 }}>
                    {title}
                  </h2>
                </div>

                {/* Body text */}
                <div style={{ padding: '0.9rem 1.5rem 2.5rem', maxWidth: '68ch' }}>
                  {articleLoading && (
                    <p style={{ margin: 0, fontSize: '0.95rem', color: '#8C847E' }} role="status">{desc}</p>
                  )}
                  {!articleLoading && blocks.map((block, i) => (
                    block.startsWith('## ') ? (
                      <h3 key={i} style={{ margin: '1.9rem 0 0.7rem', fontSize: '1.12rem', fontWeight: 800, color: '#8D493A', lineHeight: 1.35 }}>
                        {block.slice(3)}
                      </h3>
                    ) : (
                      <p key={i} style={i === 0 ? {
                        margin: '0 0 1.2rem', fontSize: '1.08rem', lineHeight: 1.75, color: '#2C1A14', fontWeight: 500,
                      } : {
                        margin: '0 0 1.05rem', fontSize: '1rem', lineHeight: 1.8, color: '#3B2A24',
                      }}>
                        {block}
                      </p>
                    )
                  ))}
                </div>
              </div>

              {/* Sticky footer — Back + Finish Reading always visible */}
              <div style={{
                padding: '0.75rem 1.25rem 1rem',
                borderTop: '1px solid #EADBC8',
                background: '#FDFBF7',
                display: 'flex', alignItems: 'center', gap: '0.75rem',
              }}>
                <button
                  onClick={onClose}
                  style={{
                    background: 'none', border: '1px solid #D9C6BC', cursor: 'pointer',
                    color: '#6F5B55', fontWeight: 600, fontSize: '0.82rem',
                    padding: '0.6rem 1rem', borderRadius: 10, flexShrink: 0,
                  }}
                >
                  {t('gamification.back')}
                </button>
                <button
                  onClick={handleFinishReading}
                  style={{
                    flex: 1, background: '#8D493A', color: '#fff',
                    border: 'none', borderRadius: 10, padding: '0.7rem',
                    fontWeight: 800, fontSize: '0.9rem', cursor: 'pointer',
                    letterSpacing: '0.02em',
                  }}
                >
                  {t('gamification.finishReading')}
                </button>
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Reward popup */}
      <AnimatePresence>
        {showCompletion && (
          <ReadingCompletePopup
            sessionXP={sessionXP}
            xp={xp}
            level={level}
            requiredXP={nextLevelData?.requiredXP ?? 1000}
            leaderboard={leaderboard}
            currentUserId={user?.id}
            storyTitle={title}
            onDismiss={handleDismissCompletion}
          />
        )}
      </AnimatePresence>
    </>
  );
}

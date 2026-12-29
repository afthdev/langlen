import React from 'react';
import { BookOpen, CheckCircle2, Clock, MapPin, Play, Sparkles } from 'lucide-react';
import type { StoryEpisode, UserState } from '../types/langlen';
import { getStoriesForLanguage } from '../data/stories';
import { LANGUAGES, STAGE_META } from '../data/languages';
import { StoryPostcardArtwork } from '../components/SceneArtwork';
import { InteractiveMascot } from '../components/Mascot';

interface StoriesViewProps {
  state: UserState;
  onStartStory: (episode: StoryEpisode) => void;
}

export const StoriesView: React.FC<StoriesViewProps> = ({ state, onStartStory }) => {
  const lang = state.activeLanguage;
  const langMeta = LANGUAGES[lang];
  const stories = getStoriesForLanguage(lang);
  const completedCount = stories.filter((s) => Boolean(state.completedStories[s.id])).length;
  const pct = stories.length > 0 ? Math.round((completedCount / stories.length) * 100) : 0;

  return (
    <div className="stories-view">
      <section className="campaign-hero">
        <div className="campaign-hero-main">
          <div className="campaign-hero-copy">
            <span className="pill-soft">
              <BookOpen size={13} /> Campaign Story · {langMeta.name}
            </span>
            <h1>
              {lang === 'ja' ? "Lenny's Tokyo to Kyoto Adventure" : "The World Traveler's Chronicle"}
            </h1>
            <p>
              {lang === 'ja'
                ? 'Follow an interactive 6-chapter journey from landing at Narita (Zero) to sunset conversations in Kyoto (Hero).'
                : 'Live through 6 playable chapters from your first morning in London (Zero) to fluent rooftop conversations (Hero).'}
            </p>
          </div>
          <div className="campaign-mascot-col">
            <InteractiveMascot
              language={lang}
              soundEnabled={state.settings.soundEnabled}
              size={64}
            />
          </div>
        </div>

        <div className="campaign-progress-box">
          <div className="campaign-progress-top">
            <span>Campaign Progress</span>
            <strong>
              {completedCount} / {stories.length} Chapters
            </strong>
          </div>
          <div className="quest-bar-track">
            <div className="quest-bar-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </section>

      <div className="stories-timeline">
        {stories.map((story, idx) => {
          const done = Boolean(state.completedStories[story.id]);
          const stageInfo = STAGE_META[story.stage];

          return (
            <article
              key={story.id}
              className={`story-card accent-${story.accent} ${done ? 'completed' : ''} stagger-in`}
              style={{ ['--stagger-i' as string]: idx }}
            >
              <div className="story-postcard-wrap">
                <StoryPostcardArtwork storyId={story.id} />
                <div className="story-chapter-badge story-chapter-float">
                  {done ? <CheckCircle2 size={16} /> : <span>Ch.{story.chapter}</span>}
                </div>
              </div>

              <div className="story-card-body">
                <div className="story-card-meta">
                  <span className="stage-chip">{stageInfo.shortLabel}</span>
                  <span className="story-setting">
                    <MapPin size={12} /> {story.setting}
                  </span>
                  <span className="story-duration">
                    <Clock size={12} /> {story.durationMin}m
                  </span>
                </div>

                <h2 className="story-card-title">{story.title}</h2>
                <p className="story-card-summary">{story.summary}</p>
              </div>

              <div className="story-card-action">
                <button
                  type="button"
                  className={`btn-tactile btn-sm ${done ? 'btn-ghost' : 'btn-primary'}`}
                  onClick={() => onStartStory(story)}
                >
                  <Play size={14} fill="currentColor" />
                  <span>{done ? 'Replay' : 'Play'}</span>
                </button>
                <span className="story-xp-pill">
                  <Sparkles size={11} /> +{story.xpReward} XP
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ChristmasAudioEngine } from './audio/christmasAudio';
import { ChristmasWorld, TimelineSnapshot } from './scene/christmasWorld';
import { CHAPTERS, TOTAL_DURATION } from './scene/timeline';

const INITIAL_SNAPSHOT: TimelineSnapshot = {
  time: 0,
  sceneId: 'midnight',
  sceneLabel: 'Midnight Magic',
  clockTimeText: '11:59:50 PM',
  showClockReadout: false,
  showGiftCaption: false,
  showGreeting: false,
  showPresentCaption: false,
  fadeOpacity: 0,
  finished: false,
};

const FINALE_FLAKES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(i * 3.7 + (i % 3) * 1.8) % 98}%`,
  delay: `${(i * 0.42) % 4.5}s`,
  duration: `${4.5 + (i % 5) * 1.0}s`,
  size: `${4 + (i % 4) * 2.5}px`,
}));

export default function App() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<ChristmasWorld | null>(null);
  const audioRef = useRef<ChristmasAudioEngine | null>(null);

  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [mobilePreview, setMobilePreview] = useState(() =>
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('mobile') === '1',
  );
  const [snapshot, setSnapshot] = useState<TimelineSnapshot>(INITIAL_SNAPSHOT);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const audio = new ChristmasAudioEngine();
    audioRef.current = audio;

    const world = new ChristmasWorld(
      host,
      (snap) => setSnapshot(snap),
      {
        onSceneChange: (scene) => audio.setScene(scene),
        onClockTick: (isFinal) => audio.playClockTick(isFinal),
        onMidnightChime: () => audio.playMidnightChime(true),
        onMagicTransition: () => audio.playMagicTransition(),
        onSleighBells: () => audio.playSleighBellsBurst(),
        onGiftOpen: () => audio.playGiftOpenSparkle(),
        onGreeting: () => audio.playGreetingFanfare(),
        onGiftPresent: () => audio.playGiftPresentSpeech(),
      },
    );
    worldRef.current = world;

    // Auto-start immediately with zero landing button
    world.start();
    try {
      audio.startMusic();
      audio.setScene('midnight');
    } catch {
      // Autoplay may wait for first user gesture
    }

    // Unlock Web Audio cleanly on first interaction anywhere if browser suspended it
    const unlockAudio = () => {
      if (!audioRef.current) return;
      audioRef.current.init();
      audioRef.current.startMusic();
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });

    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      world.dispose();
      audio.dispose();
    };
  }, []);

  const handleBack = () => {
    const audio = audioRef.current;
    const world = worldRef.current;
    if (!world) return;

    if (snapshot.finished) {
      const lastChapter = CHAPTERS[CHAPTERS.length - 1];
      setPaused(false);
      world.setPaused(false);
      world.jumpToTime(lastChapter.start);
      audio?.setScene(lastChapter.id);
      return;
    }

    const currentIdx = CHAPTERS.findIndex((c) => c.id === snapshot.sceneId);
    if (currentIdx <= 0) {
      setPaused(false);
      world.setPaused(false);
      world.restart();
      audio?.setScene('midnight');
      return;
    }

    const prevChapter = CHAPTERS[currentIdx - 1];
    setPaused(false);
    world.setPaused(false);
    world.jumpToTime(prevChapter.start);
    audio?.setScene(prevChapter.id);
  };

  const handleToggleMusic = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    audioRef.current?.init();
    if (!nextMuted && !paused) {
      audioRef.current?.startMusic();
    }
    audioRef.current?.setMuted(nextMuted);
  };

  const handleTogglePause = () => {
    const nextPaused = !paused;
    setPaused(nextPaused);
    worldRef.current?.setPaused(nextPaused);
    if (nextPaused) {
      audioRef.current?.stopMusic();
    } else {
      audioRef.current?.startMusic();
    }
  };

  const handleReplay = () => {
    setPaused(false);
    audioRef.current?.init();
    audioRef.current?.startMusic();
    audioRef.current?.setScene('midnight');
    worldRef.current?.restart();
  };

  const progressPct = Math.min(100, (snapshot.time / TOTAL_DURATION) * 100);

  return (
    <div className={`preview-stage ${mobilePreview ? 'is-mobile-preview' : ''}`}>
      <div className={`device-shell ${mobilePreview ? 'mobile-frame' : ''}`}>
        {mobilePreview && <div className="phone-island" aria-hidden="true" />}

        <div className="experience-root">
          {/* 3D WebGL Canvas */}
          <div ref={hostRef} className="canvas-host" />

          {/* Cinematic Vignette */}
          <div className="cinematic-vignette" />

          {/* Gentle Fade-Out Curtain on Departure Finale */}
          <div
            className="fade-curtain"
            style={{ opacity: snapshot.fadeOpacity }}
          />

          {/* Top HUD Controls: Back in top-left corner + MobilePreview/Audio/Pause/Replay in top-right */}
          <header className="hud-top">
            <button
              type="button"
              className="hud-btn"
              onClick={handleBack}
              aria-label="Back"
              title="Back"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="hud-actions">
              <button
                type="button"
                className={`hud-btn ${mobilePreview ? 'active' : ''}`}
                onClick={() => setMobilePreview((v) => !v)}
                aria-label={mobilePreview ? 'Desktop View' : 'Mobile Preview'}
                title={mobilePreview ? 'Desktop View' : 'Mobile Preview'}
              >
                {mobilePreview ? <Monitor size={16} /> : <Smartphone size={16} />}
              </button>

              <button
                type="button"
                className={`hud-btn ${!muted ? 'active' : ''}`}
                onClick={handleToggleMusic}
                aria-label={muted ? 'Unmute music' : 'Mute music'}
                title={muted ? 'Turn Music On' : 'Turn Music Off'}
              >
                {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
              </button>

              <button
                type="button"
                className="hud-btn"
                onClick={handleTogglePause}
                aria-label={paused ? 'Resume story' : 'Pause story'}
                title={paused ? 'Resume' : 'Pause'}
              >
                {paused ? <Play size={17} /> : <Pause size={17} />}
              </button>

              <button
                type="button"
                className="hud-btn"
                onClick={handleReplay}
                aria-label="Replay experience"
                title="Replay"
              >
                <RotateCcw size={17} />
              </button>
            </div>
          </header>

          {/* Subtle Progress Line */}
          {!snapshot.finished && (
            <footer className="hud-bottom">
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </footer>
          )}

          {/* Starlit Editorial Snowy Finale Note — By Khushi */}
          {snapshot.finished && (
            <div className="finale-overlay">
              <div className="snow-note-flakes" aria-hidden="true">
                {FINALE_FLAKES.map((f) => (
                  <span
                    key={f.id}
                    className="snow-note-dot"
                    style={{
                      left: f.left,
                      width: f.size,
                      height: f.size,
                      animationDelay: f.delay,
                      animationDuration: f.duration,
                    }}
                  />
                ))}
              </div>

              <div className="editorial-note">
                <svg
                  className="editorial-star"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M12 2L14.2 9.2L21.5 11.5L14.2 13.8L12 21L9.8 13.8L2.5 11.5L9.8 9.2L12 2Z"
                    fill="#ffe79e"
                    fillOpacity="0.92"
                  />
                </svg>
                <p className="editorial-wish">
                  May your Christmas sparkle with moments of warmth, laughter &amp; quiet magic.
                </p>
                <div className="editorial-divider" aria-hidden="true" />
                <p className="editorial-sign">With Love, Khushi</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

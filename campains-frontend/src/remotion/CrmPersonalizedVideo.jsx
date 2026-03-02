import React from "react";
import {
  AbsoluteFill,
  Audio,
  Video,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const cardStyle = {
  background: "rgba(11, 18, 32, 0.76)",
  border: "1px solid rgba(255, 255, 255, 0.18)",
  borderRadius: 18,
  padding: "18px 20px",
  backdropFilter: "blur(6px)",
  boxShadow: "0 10px 30px rgba(0, 0, 0, 0.35)",
};

const positionMap = {
  "top-left": { justifyContent: "flex-start", alignItems: "flex-start", textAlign: "left" },
  "top-center": { justifyContent: "flex-start", alignItems: "center", textAlign: "center" },
  "top-right": { justifyContent: "flex-start", alignItems: "flex-end", textAlign: "right" },
  "center-left": { justifyContent: "center", alignItems: "flex-start", textAlign: "left" },
  center: { justifyContent: "center", alignItems: "center", textAlign: "center" },
  "center-right": { justifyContent: "center", alignItems: "flex-end", textAlign: "right" },
  "bottom-left": { justifyContent: "flex-end", alignItems: "flex-start", textAlign: "left" },
  "bottom-center": { justifyContent: "flex-end", alignItems: "center", textAlign: "center" },
  "bottom-right": { justifyContent: "flex-end", alignItems: "flex-end", textAlign: "right" },
};

const CrmPersonalizedVideo = ({
  videoUrl,
  headlineText,
  greetingText,
  offerText,
  contextText,
  goalLabelText,
  goalText,
  codePrefixText,
  personalizedCode,
  overlayPosition = "bottom-center",
  overlayDarkness = 72,
  useTextPanels = true,
  panelOpacity = 76,
  subtitleScript = "",
  showWordSync = true,
  subtitleTimings = [],
  audioUrl,
  audioVolume = 0.75,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const intro = spring({
    frame,
    fps,
    config: {
      damping: 200,
    },
  });

  const topOpacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateRight: "clamp",
  });

  const layout = positionMap[overlayPosition] || positionMap["bottom-center"];
  const panelStyle = useTextPanels
    ? {
        background: `rgba(11, 18, 32, ${Math.max(0.15, Math.min(0.95, panelOpacity / 100))})`,
        border: "1px solid rgba(255, 255, 255, 0.18)",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.35)",
        backdropFilter: "blur(6px)",
        padding: "18px 20px",
      }
    : {
        background: "transparent",
        border: "none",
        boxShadow: "none",
        backdropFilter: "none",
        padding: "0px",
      };
  const overlayStrength = Math.max(0, Math.min(90, overlayDarkness)) / 100;
  const topStop = Math.min(0.35, overlayStrength * 0.22);
  const midStop = Math.min(0.8, overlayStrength * 0.76);
  const bottomStop = Math.min(0.95, overlayStrength * 0.95 + 0.08);
  const textShadow = useTextPanels ? "none" : "0 3px 10px rgba(0,0,0,0.75)";
  const headlineEnd = Math.max(24, Math.floor(durationInFrames * 0.22));
  const offerStart = Math.max(12, Math.floor(durationInFrames * 0.18));
  const offerEnd = Math.max(offerStart + 24, Math.floor(durationInFrames * 0.68));
  const goalStart = Math.max(offerStart + 18, Math.floor(durationInFrames * 0.62));

  const headlineOpacity = interpolate(
    frame,
    [0, 14, headlineEnd - 12, headlineEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const offerOpacity = interpolate(
    frame,
    [offerStart, offerStart + 14, offerEnd - 12, offerEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const goalOpacity = interpolate(
    frame,
    [goalStart, goalStart + 16, durationInFrames - 16, durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const hasTimedSubtitles = Array.isArray(subtitleTimings) && subtitleTimings.length > 0;
  const timedSubtitles = hasTimedSubtitles
    ? subtitleTimings.map((entry, index) => {
        const safeStart = Math.max(0, Number(entry.startSec || 0));
        const guessedEnd = Number.isFinite(Number(entry.endSec))
          ? Number(entry.endSec)
          : safeStart + 0.28;
        const safeEnd = Math.max(safeStart + 0.04, guessedEnd);
        return {
          word: String(entry.word || "").trim(),
          startFrame: Math.max(0, Math.round(safeStart * fps)),
          endFrame: Math.min(durationInFrames, Math.max(1, Math.round(safeEnd * fps))),
          index,
        };
      })
    : [];

  const fallbackWords = subtitleScript
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index, arr) => {
      const ratioStart = index / Math.max(1, arr.length);
      const ratioEnd = (index + 1) / Math.max(1, arr.length);
      return {
        word,
        startFrame: Math.round(ratioStart * durationInFrames),
        endFrame: Math.max(1, Math.round(ratioEnd * durationInFrames)),
        index,
      };
    });

  const subtitleTrack = hasTimedSubtitles ? timedSubtitles : fallbackWords;
  const currentSubtitleIndex = subtitleTrack.findIndex(
    (item) => frame >= item.startFrame && frame < item.endFrame
  );
  const consumedCount = subtitleTrack.filter((item) => frame >= item.startFrame).length;
  const windowStart = Math.max(0, consumedCount - 10);
  const windowEnd = Math.min(subtitleTrack.length, Math.max(windowStart + 1, consumedCount + 4));
  const subtitleWindow = subtitleTrack.slice(windowStart, windowEnd);

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070b", fontFamily: "Segoe UI, sans-serif" }}>
      {audioUrl ? (
        <Audio
          src={audioUrl}
          volume={(f) =>
            interpolate(f, [0, 20, durationInFrames - 20, durationInFrames], [0, audioVolume, audioVolume, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      ) : null}
      {videoUrl ? (
        <Video
          src={videoUrl}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      ) : null}
      <AbsoluteFill
        style={{
          background:
            `linear-gradient(180deg, rgba(8, 15, 34, ${topStop}) 0%, rgba(8, 15, 34, ${midStop}) 60%, rgba(8, 15, 34, ${bottomStop}) 100%)`,
        }}
      />

      <AbsoluteFill
        style={{
          padding: 44,
          color: "white",
          justifyContent: layout.justifyContent,
          alignItems: layout.alignItems,
        }}
      >
        <div
          style={{
            width: "min(88%, 1100px)",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            textAlign: layout.textAlign,
          }}
        >
          <div
            style={{
              ...cardStyle,
              ...panelStyle,
              opacity: headlineOpacity * topOpacity,
              fontSize: 26,
              fontWeight: 700,
              textShadow,
            }}
          >
            {headlineText}
          </div>

          <div
            style={{
              ...cardStyle,
              ...panelStyle,
              opacity: offerOpacity,
              transform: `translateY(${(1 - intro) * 40}px) scale(${0.96 + intro * 0.04})`,
              textShadow,
            }}
          >
            <div style={{ fontSize: 58, fontWeight: 800, marginBottom: 10 }}>{greetingText}</div>
            <div style={{ fontSize: 34, opacity: 0.95, marginBottom: 8 }}>{offerText}</div>
            <div style={{ fontSize: 26, opacity: 0.86 }}>{contextText}</div>
          </div>

          <div
            style={{
              ...cardStyle,
              ...panelStyle,
              opacity: goalOpacity,
              textShadow,
            }}
          >
            <div style={{ fontSize: 22, opacity: 0.85, marginBottom: 6 }}>{goalLabelText}</div>
            <div style={{ fontSize: 30, fontWeight: 700 }}>{goalText || "Customer activation"}</div>
            <div style={{ marginTop: 10, fontSize: 27, fontWeight: 800, color: "#7dd3fc" }}>
              {codePrefixText} {personalizedCode}
            </div>
          </div>
        </div>
      </AbsoluteFill>
      {showWordSync && subtitleTrack.length > 0 ? (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            justifyContent: "flex-end",
            alignItems: "center",
            padding: "0 44px 22px 44px",
          }}
        >
          <div
            style={{
              background: "rgba(6, 10, 18, 0.72)",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: 14,
              padding: "10px 14px",
              maxWidth: "90%",
              lineHeight: 1.38,
              fontSize: 28,
              fontWeight: 700,
              color: "rgba(234,242,252,0.9)",
              textAlign: "center",
            }}
          >
            {subtitleWindow.map((entry) => {
              const isCurrent = entry.index === currentSubtitleIndex;
              const isConsumed = frame >= entry.startFrame;
              return (
                <span
                  key={`${entry.word}-${entry.index}`}
                  style={{
                    marginRight: 8,
                    color: isCurrent
                      ? "#7dd3fc"
                      : isConsumed
                        ? "rgba(234,242,252,0.95)"
                        : "rgba(234,242,252,0.55)",
                  }}
                >
                  {entry.word}
                </span>
              );
            })}
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export default CrmPersonalizedVideo;

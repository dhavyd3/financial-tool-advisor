"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Slider from "@mui/material/Slider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import {
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
  IconVolume,
  IconVolumeOff,
} from "@tabler/icons-react";

import { GraphicsCard } from "@/components/ui/GraphicsCard";

const observerOptions = { root: null, rootMargin: "0px", threshold: 0.6 };

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/**
 * The hero advert with real user controls: play/pause, mute/unmute and a
 * scrubbable timeline. Autoplays muted while in view (SaasAble Hero17
 * behavior) but never auto-resumes after the user pauses. The frame is the
 * template's wide 16:9 landscape card; the source is a native 16:9 file, so
 * `object-fit: cover` fills it exactly with no cropping.
 */
export function AdvertPlayer() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const userPausedRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  // Autoplay muted when scrolled into view, pause when scrolled away —
  // unless the user explicitly paused.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          if (video.paused && !userPausedRef.current) {
            video.play().catch(() => {
              // Autoplay blocked — the user can start it from the controls.
            });
          }
        } else if (!video.paused) {
          video.pause();
        }
      });
    }, observerOptions);

    observer.observe(video);
    return () => observer.unobserve(video);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      video.play().catch(() => {});
    } else {
      userPausedRef.current = true;
      video.pause();
    }
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  }, []);

  const handleSeek = useCallback((_: Event, value: number | number[]) => {
    const video = videoRef.current;
    if (!video) return;
    const t = Array.isArray(value) ? value[0] : value;
    video.currentTime = t;
    setCurrentTime(t);
  }, []);

  return (
    <GraphicsCard
      sx={{
        border: "5px solid",
        borderColor: "grey.300",
        maxWidth: 900,
        mx: "auto",
        // Show controls on hover / while paused; always on touch screens.
        "&:hover .wc-controls, &:focus-within .wc-controls": { opacity: 1 },
        "@media (hover: none)": { "& .wc-controls": { opacity: 1 } },
        ...(!playing && { "& .wc-controls": { opacity: 1 } }),
      }}
    >
      <Box sx={{ position: "relative", aspectRatio: "16 / 9", bgcolor: "common.black" }}>
        <Box
          component="video"
          ref={videoRef}
          playsInline
          loop
          muted
          preload="metadata"
          onClick={togglePlay}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          sx={{
            position: "absolute",
            inset: 0,
            width: 1,
            height: 1,
            objectFit: "cover",
            cursor: "pointer",
          }}
        >
          {/* Web-optimized 16:9 copy first; the browser falls back to the original. */}
          <source src="/advert-web.mp4" type="video/mp4" />
          <source src="/ICEA%20advert.mp4" type="video/mp4" />
        </Box>

        <Stack
          className="wc-controls"
          sx={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            px: 2,
            pb: 1,
            pt: 4,
            gap: 0,
            background:
              "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.65) 100%)",
            opacity: 0,
            transition: "opacity 0.25s ease",
          }}
        >
          <Slider
            aria-label="Video progress"
            size="small"
            value={Math.min(currentTime, duration || 0)}
            max={duration || 0}
            step={0.1}
            onChange={handleSeek}
            sx={{
              color: "#fff",
              py: 1,
              "& .MuiSlider-thumb": {
                width: 12,
                height: 12,
                "&:hover, &.Mui-focusVisible": {
                  boxShadow: "0 0 0 6px rgba(255,255,255,0.16)",
                },
              },
            }}
          />
          <Stack direction="row" sx={{ alignItems: "center", gap: 0.5 }}>
            <IconButton
              size="small"
              aria-label={playing ? "Pause video" : "Play video"}
              onClick={togglePlay}
              sx={{ color: "#fff" }}
            >
              {playing ? (
                <IconPlayerPauseFilled size={20} />
              ) : (
                <IconPlayerPlayFilled size={20} />
              )}
            </IconButton>
            <IconButton
              size="small"
              aria-label={muted ? "Unmute video" : "Mute video"}
              onClick={toggleMute}
              sx={{ color: "#fff" }}
            >
              {muted ? <IconVolumeOff size={20} /> : <IconVolume size={20} />}
            </IconButton>
            <Typography
              variant="caption"
              sx={{ ml: "auto", color: "rgba(255,255,255,0.85)", fontVariantNumeric: "tabular-nums" }}
            >
              {formatTime(currentTime)} / {formatTime(duration)}
            </Typography>
          </Stack>
        </Stack>
      </Box>
    </GraphicsCard>
  );
}

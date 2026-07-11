"use client";

import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { IconLink } from "@tabler/icons-react";

import { ButtonAnimationWrapper } from "@/components/ui/ButtonAnimationWrapper";
import {
  nativeShare,
  platformShareUrl,
  type SharePlatform,
} from "@/lib/share";

// Brand icons live in /public/icons (X uses the twitter badge).
const PLATFORMS: { id: SharePlatform; label: string; icon: string }[] = [
  { id: "whatsapp", label: "WhatsApp", icon: "/icons/whatsapp.png" },
  { id: "telegram", label: "Telegram", icon: "/icons/telegram.png" },
  { id: "facebook", label: "Facebook", icon: "/icons/facebook.png" },
  { id: "x", label: "X", icon: "/icons/twitter.png" },
];

export function ShareBar({
  url,
  text,
  title,
}: {
  url: string;
  text: string;
  title: string;
}) {
  const [canNative, setCanNative] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCanNative(
      typeof navigator !== "undefined" && typeof navigator.share === "function",
    );
  }, []);

  const openPlatform = (p: SharePlatform) => {
    window.open(platformShareUrl(p, { text, url }), "_blank", "noopener,noreferrer");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  const tileSx = {
    borderRadius: 3,
    border: "1px solid",
    borderColor: "divider",
    bgcolor: "grey.100",
    transition: "background-color 0.2s",
    "&:hover": { bgcolor: "grey.200" },
  } as const;

  return (
    <Box>
      {canNative && (
        <ButtonAnimationWrapper style={{ marginBottom: 12 }}>
          <Button
            fullWidth
            variant="contained"
            color="primary"
            onClick={() => nativeShare({ title, text, url })}
          >
            Share my Report Card
          </Button>
        </ButtonAnimationWrapper>
      )}

      <Stack direction="row" sx={{ gap: 1 }}>
        {PLATFORMS.map((p) => (
          <ButtonBase
            key={p.id}
            aria-label={`Share on ${p.label}`}
            onClick={() => openPlatform(p.id)}
            sx={{ ...tileSx, flex: 1, height: 52 }}
          >
            <Box
              component="img"
              src={p.icon}
              alt=""
              sx={{ width: 26, height: 26, objectFit: "contain" }}
            />
          </ButtonBase>
        ))}
      </Stack>

      <ButtonBase
        onClick={copy}
        aria-label="Copy link"
        sx={{ ...tileSx, width: 1, height: 48, gap: 1, mt: 1, color: "text.primary" }}
      >
        <IconLink size={18} />
        <Typography variant="subtitle2">
          {copied ? "Link copied ✓" : "Copy link"}
        </Typography>
      </ButtonBase>

      <Typography
        variant="caption"
        sx={{ display: "block", textAlign: "center", color: "text.secondary", mt: 1.5 }}
      >
        Tapping a platform opens it with your message ready — you choose who to
        send it to. We never auto-send or access your contacts.
      </Typography>
    </Box>
  );
}

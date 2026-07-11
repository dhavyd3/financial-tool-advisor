"use client";

import { useColorScheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import { IconMoon, IconSun } from "@tabler/icons-react";

/** Light/dark switch. Renders a placeholder until the mode is known (pre-mount). */
export function ThemeModeToggle() {
  const { mode, systemMode, setMode } = useColorScheme();

  if (!mode) {
    // Same footprint as the IconButton so the navbar doesn't shift on mount.
    return <Box sx={{ width: 40, height: 40 }} />;
  }

  const resolved = mode === "system" ? (systemMode ?? "light") : mode;
  const next = resolved === "dark" ? "light" : "dark";

  return (
    <IconButton
      aria-label={`Switch to ${next} mode`}
      onClick={() => setMode(next)}
      sx={{ color: "text.primary" }}
    >
      {resolved === "dark" ? <IconSun size={22} /> : <IconMoon size={22} />}
    </IconButton>
  );
}

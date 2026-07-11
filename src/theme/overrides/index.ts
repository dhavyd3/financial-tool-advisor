import type { Theme, Components } from "@mui/material/styles";

import Button from "./Button";
import Chip from "./Chip";
import Container from "./Container";
import IconButton from "./IconButton";
import Link from "./Link";
import OutlinedInput from "./OutlinedInput";
import Switch from "./Switch";

/** Top-level component keys never collide, so a plain spread merges them. */
export default function componentsOverride(theme: Theme): Components {
  return {
    ...Button(theme),
    ...Chip(),
    ...Container(),
    ...IconButton(theme),
    ...Link(theme),
    ...OutlinedInput(theme),
    ...Switch(theme),
  };
}

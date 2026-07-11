"use client";

import type { ReactNode } from "react";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { StackProps } from "@mui/material/Stack";
import type { TypographyProps } from "@mui/material/Typography";

/** SaasAble section header: heading + optional caption pair. */
export function Typeset({
  heading,
  caption,
  stackProps,
  headingProps,
  captionProps,
}: {
  heading: ReactNode;
  caption?: ReactNode;
  stackProps?: StackProps;
  headingProps?: TypographyProps;
  captionProps?: TypographyProps;
}) {
  const { sx, ...rest } = stackProps || {};

  return (
    <Stack {...rest} sx={{ gap: { xs: 1, sm: 1.5 }, ...(sx as object) }}>
      <Typography variant="h2" {...headingProps}>
        {heading}
      </Typography>
      {caption && (
        <Typography
          component="p"
          variant="h6"
          {...captionProps}
          sx={{ color: "text.secondary", ...(captionProps?.sx as object) }}
        >
          {caption}
        </Typography>
      )}
    </Stack>
  );
}

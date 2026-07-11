"use client";

import type { ComponentType } from "react";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { motion } from "framer-motion";
import {
  IconCoins,
  IconHeartHandshake,
  IconHome,
  IconPigMoney,
  IconSchool,
  IconShieldHeart,
} from "@tabler/icons-react";

import { ContainerWrapper } from "@/components/ui/ContainerWrapper";
import { GraphicsCard } from "@/components/ui/GraphicsCard";
import { Typeset } from "@/components/ui/Typeset";
import { SECTION_COMMON_PY } from "@/lib/uiConstants";

type Feature = {
  icon: ComponentType<{ size?: number; stroke?: number }>;
  title: string;
  content: string;
};

const features: Feature[] = [
  {
    icon: IconShieldHeart,
    title: "Protection for life",
    content:
      "Some promises shouldn't come with an expiry date. The right cover protects your family for life — not for a season.",
  },
  {
    icon: IconCoins,
    title: "A guaranteed lump sum",
    content:
      "When the unexpected happens, the people you love receive a guaranteed payout to help them continue forward.",
  },
  {
    icon: IconSchool,
    title: "School fees stay safe",
    content:
      "A stable plan means education never stops — school fees keep getting paid, whatever life brings.",
  },
  {
    icon: IconHome,
    title: "A home that stays home",
    content:
      "The home you worked hard to build should never be at risk because of one emergency or one lost income.",
  },
  {
    icon: IconPigMoney,
    title: "The habit of saving",
    content:
      "An emergency buffer of 3–6 months of expenses is the foundation every other financial goal stands on.",
  },
  {
    icon: IconHeartHandshake,
    title: "A plan you can follow",
    content:
      "Insurance turns good intentions into a promise. Know where you stand today, then improve one pillar at a time.",
  },
];

/** SaasAble Feature20 adaptation: icon benefits grid inside one card. */
export function WhyItMatters() {
  const theme = useTheme();
  const downSM = useMediaQuery(theme.breakpoints.down("sm"));
  const downMD = useMediaQuery(theme.breakpoints.down("md"));

  const columns = downSM ? 1 : downMD ? 2 : 3;

  const elementsInLastRow = features.length % columns || columns;
  const indexOfFirstElementInLastRow = features.length - elementsInLastRow;
  const indicesOfLastElements: number[] = [];
  for (let i = 1; i <= Math.ceil(features.length / columns); i += 1) {
    const lastIndexInRow = i * columns - 1;
    indicesOfLastElements.push(
      lastIndexInRow < features.length ? lastIndexInRow : features.length - 1,
    );
  }

  return (
    <ContainerWrapper sx={{ py: SECTION_COMMON_PY }}>
      <Stack sx={{ gap: { xs: 3, sm: 4, md: 5 } }}>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Typeset
            heading="Why financial stability matters"
            caption="Life doesn't pause for money problems. Here's what a stable financial foundation — and the right insurance — keeps safe."
            stackProps={{ sx: { maxWidth: 1, textAlign: "center", alignItems: "center" } }}
            captionProps={{ sx: { maxWidth: 650 } }}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <GraphicsCard>
            <Box sx={{ p: 3 }}>
              <Grid container>
                {features.map((item, index) => {
                  const FeatureIcon = item.icon;
                  return (
                    <Grid
                      key={index}
                      size={{ xs: 12, sm: 6, md: 4 }}
                      sx={{
                        position: "relative",
                        ...(index < indexOfFirstElementInLastRow && {
                          borderBottom: `1px solid ${theme.vars!.palette.grey[300]}`,
                        }),
                        ...(!indicesOfLastElements.includes(index) && {
                          borderRight: `1px solid ${theme.vars!.palette.grey[300]}`,
                        }),
                      }}
                    >
                      <Stack
                        sx={{
                          gap: { xs: 2, sm: 3 },
                          height: 1,
                          py: { xs: 2, sm: 3, md: 4 },
                          px: { xs: 0, sm: 3, md: 4 },
                        }}
                      >
                        <Avatar sx={{ width: 60, height: 60, bgcolor: "grey.300", color: "primary.main" }}>
                          <motion.div
                            initial={{ opacity: 0, scale: 0.6 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 2, delay: index * 0.1 }}
                            style={{ display: "flex" }}
                          >
                            <FeatureIcon size={28} stroke={1.75} />
                          </motion.div>
                        </Avatar>
                        <Stack sx={{ gap: { xs: 0.5, md: 1 } }}>
                          <motion.div
                            initial={{ opacity: 0, y: 25 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.2 }}
                          >
                            <Typography variant="h4">{item.title}</Typography>
                          </motion.div>
                          <motion.div
                            initial={{ opacity: 0, y: 25 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.3 }}
                          >
                            <Typography sx={{ color: "text.secondary" }}>{item.content}</Typography>
                          </motion.div>
                        </Stack>
                      </Stack>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          </GraphicsCard>
        </motion.div>
      </Stack>
    </ContainerWrapper>
  );
}

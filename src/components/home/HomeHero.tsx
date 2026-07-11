"use client";

import { useRef } from "react";
import NextLink from "next/link";
import { useTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  IconChartRadar,
  IconCoins,
  IconPigMoney,
  IconScale,
  IconShieldCheck,
  IconSparkles,
  IconTargetArrow,
} from "@tabler/icons-react";

import { ContainerWrapper } from "@/components/ui/ContainerWrapper";
import { ButtonAnimationWrapper } from "@/components/ui/ButtonAnimationWrapper";
import { AdvertPlayer } from "./AdvertPlayer";
import { withAlpha } from "@/lib/colorUtils";
import { getBackgroundDots } from "@/lib/getBackgroundDots";
import { SECTION_COMMON_PY } from "@/lib/uiConstants";

const pillarIcons = [IconPigMoney, IconScale, IconShieldCheck, IconTargetArrow, IconCoins];

/** SaasAble Hero17 adaptation: centered copy + the advert video below. */
export function HomeHero({ pillars }: { pillars: string[] }) {
  const theme = useTheme();
  const boxRadius = { xs: 24, sm: 32, md: 40 };

  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const scale = useTransform(scrollYProgress, [0, 0.1, 0.2, 0.4, 0.6], [0.9, 0.92, 0.94, 0.96, 1]);

  return (
    <>
      {/* Dotted backdrop behind navbar + hero, rounded at the bottom */}
      <Box
        sx={{
          height: { xs: 700, sm: 820, md: 920 },
          position: "absolute",
          top: 0,
          left: 0,
          width: 1,
          zIndex: -1,
          borderBottomLeftRadius: boxRadius,
          borderBottomRightRadius: boxRadius,
          ...getBackgroundDots(theme.vars!.palette.grey[300], 2, 35),
          bgcolor: "grey.100",
        }}
      />
      <ContainerWrapper sx={{ py: SECTION_COMMON_PY }}>
        <Box ref={containerRef}>
          <Box sx={{ pb: { xs: 3, sm: 4, md: 5 } }}>
            <Stack sx={{ alignItems: "center", gap: 1.5 }}>
              <motion.div
                initial={{ opacity: 0, scale: 0.6 }}
                whileInView={{ opacity: 1, scale: [0.6, 1.15, 0.95, 1] }}
                animate={{
                  boxShadow: [
                    `0 0 0px ${withAlpha(theme.vars!.palette.primary.dark, 0)}`,
                    `0 0 20px ${withAlpha(theme.vars!.palette.primary.main, 0.8)}`,
                    `0 0 0px ${withAlpha(theme.vars!.palette.primary.dark, 0)}`,
                  ],
                  borderRadius: "74px",
                }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.8, ease: "linear" }}
              >
                <Chip
                  variant="outlined"
                  label="Free · Private · 60 seconds"
                  slotProps={{
                    label: {
                      sx: { py: 0.5, px: 1.5, typography: "caption", color: "text.secondary" },
                    },
                  }}
                  sx={{ bgcolor: "grey.100" }}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.6 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2, ease: "linear" }}
              >
                <Typography variant="h1" align="center" sx={{ maxWidth: 800 }}>
                  Know your Financial Health in one minute
                </Typography>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.3, ease: [0.215, 0.61, 0.355, 1] }}
              >
                <Typography variant="h6" align="center" sx={{ color: "text.secondary", maxWidth: 650 }}>
                  Answer 5 quick questions and get a 0–100 score across the five
                  pillars of financial stability — plus a focused 12-month plan
                  to improve it.
                </Typography>
              </motion.div>
            </Stack>

            <Stack sx={{ alignItems: "center", gap: 2, mt: { xs: 3, sm: 4, md: 5 } }}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                whileHover={{ scale: 1.06 }}
              >
                <ButtonAnimationWrapper>
                  <Button
                    component={NextLink}
                    href="/assess"
                    color="primary"
                    variant="contained"
                    size="large"
                    startIcon={<IconSparkles size={16} stroke={3} />}
                  >
                    Check your score
                  </Button>
                </ButtonAnimationWrapper>
              </motion.div>

              <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap", justifyContent: "center" }}>
                {pillars.map((name, index) => {
                  const PillarIcon = pillarIcons[index] ?? IconChartRadar;
                  return (
                    <motion.div
                      key={name}
                      initial={{ opacity: 0, scale: 0.6 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, delay: index * 0.08, ease: "linear" }}
                    >
                      <Chip
                        label={name}
                        variant="outlined"
                        icon={<PillarIcon size={16} />}
                        slotProps={{ label: { sx: { py: 0.75, px: 1, typography: "caption2" } } }}
                        sx={{ height: 32, px: 1, bgcolor: "grey.100", "& svg": { color: "primary.main" } }}
                      />
                    </motion.div>
                  );
                })}
              </Stack>
            </Stack>
          </Box>

          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            whileInView={{ opacity: 1, scale: 0.9 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.3 }}
            style={{ scale }}
          >
            <AdvertPlayer />
          </motion.div>
        </Box>
      </ContainerWrapper>
    </>
  );
}

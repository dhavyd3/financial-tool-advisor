"use client";

import NextLink from "next/link";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { motion } from "framer-motion";
import { IconRosetteDiscountCheckFilled } from "@tabler/icons-react";

import { ContainerWrapper } from "@/components/ui/ContainerWrapper";
import { GraphicsCard } from "@/components/ui/GraphicsCard";
import { ButtonAnimationWrapper } from "@/components/ui/ButtonAnimationWrapper";
import { SECTION_COMMON_PY } from "@/lib/uiConstants";

const checks = ["Free", "Private", "60 seconds"];

/** SaasAble Cta4 adaptation: the question that starts the assessment. */
export function FinalCta() {
  return (
    <ContainerWrapper sx={{ py: SECTION_COMMON_PY }}>
      <GraphicsCard>
        <Stack
          sx={{
            alignItems: "center",
            textAlign: "center",
            gap: { xs: 2.5, sm: 3 },
            py: { xs: 5, sm: 7, md: 9 },
            px: { xs: 2, sm: 6 },
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Typography variant="h2" sx={{ maxWidth: 620 }}>
              Do you want to know your financial status?
            </Typography>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Stack
              direction="row"
              sx={{ gap: { xs: 1.5, sm: 2.5 }, flexWrap: "wrap", justifyContent: "center" }}
            >
              {checks.map((label) => (
                <Stack key={label} direction="row" sx={{ alignItems: "center", gap: 0.75 }}>
                  <Typography sx={{ display: "flex", color: "primary.main" }} component="span">
                    <IconRosetteDiscountCheckFilled size={18} />
                  </Typography>
                  <Typography variant="caption2" sx={{ color: "text.secondary" }}>
                    {label}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </motion.div>

          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <motion.div whileHover={{ scale: 1.06 }}>
              <ButtonAnimationWrapper>
                <Button
                  component={NextLink}
                  href="/assess"
                  variant="contained"
                  color="primary"
                  size="large"
                >
                  Yes — check my score
                </Button>
              </ButtonAnimationWrapper>
            </motion.div>
          </motion.div>

          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            No sign-up. Your answers stay private, in line with Uganda&apos;s Data
            Protection &amp; Privacy Act (2019).
          </Typography>
        </Stack>
      </GraphicsCard>
    </ContainerWrapper>
  );
}

import type { Metadata } from "next";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { SiteNavbar } from "@/components/ui/SiteNavbar";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { ContainerWrapper } from "@/components/ui/ContainerWrapper";
import { GraphicsCard } from "@/components/ui/GraphicsCard";

export const metadata: Metadata = {
  title: "Privacy Notice",
};

export default function PrivacyPage() {
  return (
    <Box sx={{ position: "relative", overflowX: "hidden" }}>
      <SiteNavbar cta={false} />
      <main>
        <ContainerWrapper sx={{ py: { xs: 2, sm: 3 } }}>
          <Box sx={{ maxWidth: 760, mx: "auto" }}>
            <GraphicsCard sx={{ p: { xs: 3, sm: 5 } }}>
              <Typography variant="h3" component="h1">
                Privacy Notice
              </Typography>
              <Typography variant="caption" sx={{ display: "block", color: "text.secondary", mt: 1 }}>
                Aligned with the Uganda Data Protection &amp; Privacy Act, 2019.
              </Typography>

              <Stack sx={{ gap: 3, mt: 4 }}>
                <Section title="What we collect">
                  Your answers to the 5 assessment questions, the score we
                  compute from them, and — if you arrived from a share link —
                  the referral code that sent you. If you ask to improve your
                  financial status, we also collect the name, phone number and
                  email address you choose to leave, with your separate consent.
                </Section>
                <Section title="Why we collect it">
                  To generate and show your Financial Health report, to credit
                  referrals back to the person who shared with you, and — only
                  if you asked us to — to contact you about improving your
                  financial status. The lawful basis is your explicit consent,
                  which we request before storing anything.
                </Section>
                <Section title="Your consent">
                  We show a clear opt-in before the quiz begins, and a separate
                  opt-in before storing any contact details. Nothing is stored
                  until you tick them. You may simply not proceed if you do not
                  consent.
                </Section>
                <Section title="Sharing">
                  When you share your report, you choose the recipient in
                  WhatsApp, Telegram, Facebook or X. We never auto-send messages
                  or access your contacts — that is a browser privacy boundary
                  we respect.
                </Section>
                <Section title="Retention & your rights">
                  Reports are accessed by their own unique link. Under the Act
                  you have the right to access, correct, or request deletion of
                  your data. Contact the WealthConnect team to exercise these
                  rights.
                </Section>
                <Section title="Storage">
                  In local/demo mode your data is stored on the server running
                  this app. In production it is stored in a Supabase (Postgres)
                  database with row-level security enabled.
                </Section>
              </Stack>
            </GraphicsCard>

            <Stack sx={{ alignItems: "center", mt: 4 }}>
              <Button
                component={NextLink}
                href="/assess"
                variant="contained"
                color="primary"
              >
                Take the check
              </Button>
            </Stack>
          </Box>
        </ContainerWrapper>
      </main>
      <SiteFooter />
    </Box>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box>
      <Typography variant="subtitle1" component="h2">
        {title}
      </Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
        {children}
      </Typography>
    </Box>
  );
}

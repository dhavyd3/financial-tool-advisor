"use client";

import { useState } from "react";
import NextLink from "next/link";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import CircularProgress from "@mui/material/CircularProgress";
import FormControlLabel from "@mui/material/FormControlLabel";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import { GraphicsCard } from "@/components/ui/GraphicsCard";
import { ButtonAnimationWrapper } from "@/components/ui/ButtonAnimationWrapper";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = { fullName?: string; phone?: string; email?: string };

/** Client-side mirror of the server (zod) rules in /api/assess/[id]/contact. */
function validate(fullName: string, phone: string, email: string): FieldErrors {
  const errors: FieldErrors = {};
  if (fullName.trim().length < 2) errors.fullName = "Please enter your full name.";
  if (phone.trim().replace(/[^\d+]/g, "").length < 7)
    errors.phone = "Please enter a valid phone number.";
  if (!EMAIL_RE.test(email.trim())) errors.email = "Please enter a valid email address.";
  return errors;
}

/**
 * Collects the lead's contact details (improve step, "yes"). Requires an
 * explicit contact-consent checkbox (distinct from the quiz storage consent),
 * then POSTs to /api/assess/[id]/contact.
 */
export function ContactForm({
  assessmentId,
  onSuccess,
}: {
  assessmentId: string;
  onSuccess: () => void;
}) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fieldErrors = validate(fullName, phone, email);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0 || !consent) return;

    setSubmitting(true);
    setServerError(null);
    try {
      const res = await fetch(`/api/assess/${assessmentId}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
        }),
      });
      if (!res.ok) throw new Error(`contact failed: ${res.status}`);
      onSuccess();
    } catch {
      setSubmitting(false);
      setServerError("Couldn't save your details. Please try again.");
    }
  };

  return (
    <GraphicsCard sx={{ p: { xs: 3, sm: 4 } }}>
      <Typography variant="h4" component="h2">
        Great — let&apos;s stay in touch
      </Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mt: 1 }}>
        Leave your details and a WealthConnect adviser will help you act on
        your personalised plan.
      </Typography>

      {serverError && (
        <Alert severity="error" sx={{ mt: 2, borderRadius: 4 }}>
          {serverError}
        </Alert>
      )}

      <Stack component="form" onSubmit={submit} noValidate sx={{ gap: 2, mt: 3 }}>
        <TextField
          label="Full name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={Boolean(errors.fullName)}
          helperText={errors.fullName}
          autoComplete="name"
          fullWidth
        />
        <TextField
          label="Phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={Boolean(errors.phone)}
          helperText={errors.phone}
          autoComplete="tel"
          type="tel"
          placeholder="+256 7XX XXX XXX"
          fullWidth
        />
        <TextField
          label="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={Boolean(errors.email)}
          helperText={errors.email}
          autoComplete="email"
          type="email"
          fullWidth
        />

        <FormControlLabel
          control={
            <Checkbox
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              slotProps={{ input: { "aria-label": "Consent to be contacted" } }}
            />
          }
          label={
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              I consent to WealthConnect contacting me about improving my
              financial status, as described in the{" "}
              <Link
                component={NextLink}
                href="/privacy"
                sx={{ color: "primary.main", textDecoration: "underline" }}
              >
                privacy notice
              </Link>
              .
            </Typography>
          }
          sx={{ alignItems: "flex-start", m: 0, gap: 1 }}
        />

        <ButtonAnimationWrapper>
          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="primary"
            disabled={!consent || submitting}
            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {submitting ? "Saving…" : "Show my plan"}
          </Button>
        </ButtonAnimationWrapper>
      </Stack>
    </GraphicsCard>
  );
}

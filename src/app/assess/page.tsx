import type { Metadata } from "next";
import { getRepo } from "@/lib/repo";
import { AssessmentClient } from "@/components/AssessmentClient";

export const metadata: Metadata = {
  title: "Financial Health Check",
};

// The template is loaded server-side and passed to the client flow. Referral
// attribution happens server-side in /api/assess (it reads the wc_ref cookie),
// so nothing sensitive is needed on the client here.
export default async function AssessPage() {
  const template = (await getRepo().getDefaultTemplate()).config;
  return <AssessmentClient template={template} />;
}

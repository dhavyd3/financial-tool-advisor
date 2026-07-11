import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import { WizardSkeleton } from "@/components/assessment/WizardSkeleton";
import { navbarHeight } from "@/components/ui/SiteNavbar";

/** Skeleton shown while navigating from the homepage into the questions. */
export default function AssessLoading() {
  return (
    <Box>
      <Box sx={{ height: navbarHeight }} />
      <Box sx={{ maxWidth: 560, mx: "auto", px: { xs: 2, sm: 0 }, py: { xs: 3, sm: 5 } }}>
        <Stack sx={{ gap: 1, mb: 2.5 }}>
          <Skeleton variant="text" width={120} height={20} />
          <Skeleton variant="rounded" height={8} sx={{ borderRadius: 100 }} />
        </Stack>
        <WizardSkeleton />
      </Box>
    </Box>
  );
}

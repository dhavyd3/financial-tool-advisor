import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import { navbarHeight } from "@/components/ui/SiteNavbar";

/** Skeleton for the report: score ring + radar/plan cards. */
export default function ReportLoading() {
  return (
    <Box>
      <Box sx={{ height: navbarHeight }} />
      <Box sx={{ maxWidth: 1128, mx: "auto", px: { xs: 2, sm: 4 }, py: { xs: 3, sm: 5 } }}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, lg: 6 }}>
            <Stack sx={{ alignItems: "center", gap: 2 }}>
              <Skeleton variant="text" width={180} height={24} />
              <Skeleton variant="circular" width={190} height={190} />
              <Skeleton variant="text" width={240} height={20} />
            </Stack>
            <Skeleton variant="rounded" height={280} sx={{ borderRadius: 6, mt: 4 }} />
          </Grid>
          <Grid size={{ xs: 12, lg: 6 }}>
            <Stack sx={{ gap: 2 }}>
              <Skeleton variant="text" width={200} height={32} />
              <Skeleton variant="rounded" height={110} sx={{ borderRadius: 6 }} />
              <Skeleton variant="rounded" height={110} sx={{ borderRadius: 6 }} />
              <Skeleton variant="rounded" height={110} sx={{ borderRadius: 6 }} />
            </Stack>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}

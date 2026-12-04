import ResearchDashboard from "@/components/ResearchDashboard";
import { Toaster } from "@/components/ui/sonner";

export default function Home() {
  return (
    <>
      <ResearchDashboard />
      <Toaster richColors />
    </>
  );
}

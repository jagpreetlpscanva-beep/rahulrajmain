import { redirect } from "next/navigation";

// Advanced Astro is temporarily disabled — send people back to the dashboard.
export default function Page() {
  redirect("/prescription-pad/dashboard");
}

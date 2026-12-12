import { Metadata } from "next";
import ProjectEstimator from "@/components/sections/ProjectEstimator";

export const metadata: Metadata = {
  title: "Project Cost & Scope Estimator | RelayWorks",
  description:
    "Calculate transparent fixed-scope pricing and timeline for custom Discord bots, Android/KMP apps, AI agents, and backend engineering.",
  alternates: {
    canonical: "https://relayworks.dev/estimate",
  },
};

export default function EstimatePage() {
  return <ProjectEstimator />;
}

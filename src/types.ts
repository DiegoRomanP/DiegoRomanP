import type profileData from "../data/profile.json";
import type statsData from "../data/github-stats.json";

export type Profile = typeof profileData;
export type ProfileProject = Profile["projects"][number];
export type ReadmeShowcase = Profile["readmeShowcase"];
export type ShowcasePillar = ReadmeShowcase["pillars"][number];
export type FeaturedProject = ReadmeShowcase["featuredProjects"][number];
export type EcosystemProject = ReadmeShowcase["ecosystemProjects"][number];
export type StackBadgeGroup = ReadmeShowcase["stackBadgeGroups"][number];
export type StatsSnapshot = typeof statsData;

export type Area = "rag" | "dl" | "auto" | "full";
export type CaseStudy = {
  slug: "lexitrace" | "studyai" | "difusion";
  name: string;
  area: Area;
  tagline: string;
  problem: string;
  solution: string;
  result: string;
  decisions: { title: string; reason: string }[];
  limits: string;
  team: string | null;
  stack: string[];
  repoUrl: string;
  image: { src: string; alt: string };
};
export type WebProject = { name: string; area: Area; summary: string; url: string; liveUrl?: string; team?: string };
export type Capability = { area: Area; title: string; summary: string; evidence: { label: string; href: string }[] };
export type Certificate = { name: string; issuer: string; period: string; tier: "main" | "secondary" };
export type WebContent = {
  hero: { role: string; pitch: string };
  caseStudies: CaseStudy[];
  moreProjects: WebProject[];
  capabilities: Capability[];
  practice: { title: string; period: string; summary: string; href: string }[];
  certificates: Certificate[];
  contact: { email: string; cv: string };
};

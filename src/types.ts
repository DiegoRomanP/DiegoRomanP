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

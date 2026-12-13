import installationData from "./installation-data.json";

export type InstallationPhoto = {
  source: string;
  file: string;
  caption: string;
  stage: string;
  position?: string;
};

export type Installation = {
  id: string;
  title: string;
  category: string;
  description: string;
  detail: string;
  service: string;
  tags: string[];
  photos: InstallationPhoto[];
};

export const installations: Installation[] = installationData;

export const installationFilters = [
  "All installations",
  "Networking",
  "Security",
  "Solar",
] as const;

export function installationAsset(
  installation: Installation,
  photo: InstallationPhoto,
  thumbnail = false,
) {
  return `${import.meta.env.BASE_URL}installations/${installation.id}/${photo.file}${thumbnail ? ".thumb" : ""}.webp`;
}

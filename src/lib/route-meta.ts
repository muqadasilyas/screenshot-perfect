export function pageMetadata(title: string, description: string) {
  return [
    { title: `${title} | DevFlow` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} | DevFlow` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}
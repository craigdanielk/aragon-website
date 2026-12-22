import { collections } from "@/store/collections";
import { GITHUB_URL } from "./site";

export const navItems = collections.map((c) => ({ href: c.href, label: c.short }));

export const navAction = { href: "/consultation", label: "Work with me" };

export const footerGroups = [
  { title: "The store", links: [...collections.map((c) => ({ href: c.href, label: c.name })), { href: "/collections/all", label: "The whole wall" }] },
  {
    title: "How it works",
    links: [
      { href: "/workflows", label: "Workflows" },
      { href: "/architecture", label: "Architecture" },
      { href: "/builds", label: "Repositories" },
      { href: "/open-source", label: "Open source" },
      { href: "/conversations", label: "Conversations with Claude" },
    ],
  },
  {
    title: "Craig",
    links: [
      { href: "/about", label: "About" },
      { href: "/consultation", label: "Work with me" },
      { href: "/brand", label: "Brand kit" },
      { href: GITHUB_URL, label: "GitHub" },
    ],
  },
];

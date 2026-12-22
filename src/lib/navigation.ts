import { GITHUB_URL } from "./site";

export const navItems = [
  { href: "/blog", label: "Writing" },
  { href: "/agents", label: "Agents" },
  { href: "/workflows", label: "Workflows" },
  { href: "/builds", label: "Builds" },
  { href: "/about", label: "About" },
];

export const navAction = { href: "/consultation", label: "Work with me" };

export const footerGroups = [
  {
    title: "Read",
    links: [
      { href: "/blog", label: "Blog" },
      { href: "/conversations", label: "Conversations with Claude" },
      { href: "/architecture", label: "Architecture" },
    ],
  },
  {
    title: "The system",
    links: [
      { href: "/agents", label: "Agents" },
      { href: "/workflows", label: "Workflows" },
      { href: "/builds", label: "Builds" },
      { href: "/open-source", label: "Open source" },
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

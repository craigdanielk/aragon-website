import { StatusTracker } from "./status-tracker";

export const metadata = {
  title: "Build Status | Aurelix",
  description: "Track the status of your Aurelix web build.",
};

export default async function AurelixStatusPage({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  const { id } = await searchParams;
  return <StatusTracker briefId={typeof id === "string" ? id : null} />;
}

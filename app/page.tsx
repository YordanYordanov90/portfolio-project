import type { Metadata } from "next";
import { ProfileCatalogue } from "@/components/profile-catalogue/profile-catalogue";
import { portfolioChatEnabled } from "@/lib/portfolio-chat/enabled";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return <ProfileCatalogue chatEnabled={portfolioChatEnabled()} />;
}
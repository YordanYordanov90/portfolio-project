import { ProfileCatalogue } from "@/components/profile-catalogue/profile-catalogue";
import { PortfolioChatHost } from "@/components/portfolio-chat-host";

export default function Home() {
  return (
    <>
      <ProfileCatalogue />
      {process.env.NODE_ENV === "development" ? <PortfolioChatHost /> : null}
    </>
  );
}

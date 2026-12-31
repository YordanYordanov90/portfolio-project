import { IDENTITY } from "@/lib/profile";
import { SITE_ORIGIN } from "@/lib/site-origin";

type Props = { category: string; title: string; portrait: string };

export function ShareCard({ category, title, portrait }: Props) {
  const host = new URL(SITE_ORIGIN).hostname.replace(/^www\./, "");
  return (
    <div style={{
      width: "100%", height: "100%", display: "flex", flexDirection: "column",
      padding: "64px 80px", color: "#fafafa", backgroundColor: "#080808",
      backgroundImage: "radial-gradient(circle at 85% 0%, #22262a, #080808 68%)",
    }}>
      <div style={{ display: "flex", alignItems: "center", fontSize: 32, color: "#a8d8ff" }}>
        {category}
      </div>
      <div style={{
        display: "flex", alignItems: "center", flex: 1, fontWeight: 700,
        fontSize: title.length > 55 ? 66 : 78, lineHeight: 1.09, letterSpacing: "-2px",
      }}>
        {title}
      </div>
      <div style={{
        display: "flex", alignItems: "center", borderTop: "1px solid #444",
        paddingTop: 32, fontSize: 30,
      }}>
        {/* ImageResponse embeds the local portrait directly in the PNG. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={portrait} width={72} height={72} alt="" style={{ borderRadius: 36, marginRight: 22 }} />
        {title === IDENTITY.name ? IDENTITY.role : IDENTITY.name}
        <span style={{ marginLeft: "auto", color: "#a8d8ff" }}>{host}</span>
      </div>
    </div>
  );
}

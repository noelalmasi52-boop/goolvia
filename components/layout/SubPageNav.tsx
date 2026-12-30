"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import MobileNavMenu from "./MobileNavMenu";

const LINKS = [
  { label: "O nás", href: "/o-nas" },
  { label: "Ponuky", href: "/#zapasy" },
  { label: "Vstupenky", href: "/vstupenky" },
  { label: "Prémiová služba", href: "/premiova-sluzba" },
  { label: "Kontakt", href: "/kontakt" },
];

export default function SubPageNav() {
  const pathname = usePathname();
  const [isMobile, setIsMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    setIsMobile(mq.matches);
    const fn = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const isDark = pathname === "/premiova-sluzba";
  const navBg = isDark ? "#080B0D" : "#F4F1EA";
  const borderColor = scrolled ? (isDark ? "#1e2d40" : "#DDD7C8") : "transparent";
  const linkColor = isDark ? "rgba(247,247,245,0.8)" : "#6F6550";
  const linkActive = isDark ? "#F7F7F5" : "#1A1208";

  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: isMobile ? "1rem 1.2rem" : "1.2rem 3rem",
      background: navBg,
      borderBottom: `1px solid ${borderColor}`,
      transition: "border-color 0.2s, background 0.2s",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
        {isMobile && <MobileNavMenu links={LINKS} activeHref={pathname} />}
        <Link href="/" style={{ textDecoration: "none" }}>
          <span style={{
            fontFamily: "var(--font-antonio)", fontSize: "1.4rem",
            fontWeight: 700, letterSpacing: "0.32em",
            color: "#D8B35A", textTransform: "uppercase",
          }}>
            GOOLVIA
          </span>
        </Link>
      </div>

      {!isMobile && (
        <div style={{ display: "flex", alignItems: "center", gap: "2.4rem" }}>
          {LINKS.map(({ label, href }) => {
            const isActive = pathname === href;
            const isPremium = label === "Prémiová služba";
            if (isPremium) {
              return (
                <Link key={label} href={href} style={{
                  fontFamily: "var(--font-antonio)", fontSize: "0.95rem",
                  letterSpacing: "0.06em", textTransform: "uppercase",
                  textDecoration: "none",
                  color: isActive ? "#1A1208" : isDark ? "#ECC766" : "#8C5E1A",
                  background: isActive ? "#D8B35A" : "transparent",
                  border: "1px solid rgba(216,179,90,0.6)",
                  padding: "5px 13px 4px 10px",
                  borderRadius: "999px",
                  display: "flex", alignItems: "center", gap: "5px",
                  transition: "background 0.2s, color 0.2s",
                }}
                  onMouseEnter={(e) => { const el = e.currentTarget as HTMLElement; if (!isActive) { el.style.background = "#D8B35A"; el.style.color = "#1A1208"; } }}
                  onMouseLeave={(e) => { const el = e.currentTarget as HTMLElement; if (!isActive) { el.style.background = "transparent"; el.style.color = isDark ? "#ECC766" : "#8C5E1A"; } }}
                >
                  <span style={{ fontSize: "0.7rem" }}>★</span>
                  {label}
                </Link>
              );
            }
            return (
              <Link key={label} href={href} style={{
                fontFamily: "var(--font-antonio)", fontSize: "0.95rem",
                letterSpacing: "0.06em", textTransform: "uppercase",
                textDecoration: "none",
                color: isActive ? linkActive : linkColor,
                borderBottom: isActive ? "1px solid #D8B35A" : "1px solid transparent",
                paddingBottom: "3px",
                transition: "color 0.2s",
              }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = linkActive; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = isActive ? linkActive : linkColor; }}
              >
                {label}
              </Link>
            );
          })}
        </div>
      )}

      <Link href="/#zapasy" style={{
        fontFamily: "var(--font-antonio)", fontSize: isMobile ? "0.95rem" : "1.05rem",
        letterSpacing: "0.04em", textDecoration: "none", whiteSpace: "nowrap",
        color: "#15110A", background: "#D8AE3C",
        padding: isMobile ? "8px 14px 6px" : "9px 19px 7px",
        borderRadius: "8px",
        transition: "background 0.2s",
      }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "#E6C058"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "#D8AE3C"; }}
      >
        Zápasy
      </Link>
    </nav>
  );
}

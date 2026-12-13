"use client";

import { useEffect, useRef } from "react";

// Mounted only in the public, signed-out branch. Never inspect session values.
export default function PublicAnalytics() {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const current = marker.current;
    const web = window as Window & {
      __databrewAnalytics?: { destroy(): void };
      "ga-disable-G-7G5MLJZYLP"?: boolean;
    };
    function eligible() {
      try {
        const { origin, pathname, search, hash } = window.location;
        return current?.isConnected && origin === "https://teamyak.vercel.app" && pathname === "/"
          && !hash && (!search || (search === "?databrew_debug=1" &&
            sessionStorage.getItem("databrew_analytics_debug") === "1"))
          && !("teamyak_session_token" in localStorage)
          && !("teamyak_supabase_access_token" in localStorage);
      } catch {
        return false;
      }
    }
    if (!current || !eligible()) return;
    const script = document.createElement("script");
    script.src = "/databrew-analytics.js?v=899128828077";
    script.referrerPolicy = "no-referrer";
    script.async = true;
    current.dataset.databrewPublic = "teamyak";
    function stop() {
      if (!current?.dataset.databrewPublic) return;
      delete current.dataset.databrewPublic;
      web["ga-disable-G-7G5MLJZYLP"] = true;
      web.__databrewAnalytics?.destroy();
      script.remove();
      document.querySelector("#databrew-analytics-preferences")?.remove();
      document.querySelector(".db-analytics-settings")?.remove();
    }
    const recheck = () => { if (!eligible()) stop(); };
    const events = ["storage", "focus", "pageshow", "popstate", "hashchange"];
    for (const event of events) window.addEventListener(event, recheck);
    document.head.appendChild(script);
    return () => {
      for (const event of events) window.removeEventListener(event, recheck);
      stop();
    };
  }, []);
  return <span ref={marker} hidden />;
}

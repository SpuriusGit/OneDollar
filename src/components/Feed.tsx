"use client";

import { useEffect, useState } from "react";

type FeedItem = {
  id: string;
  text: string;
  flag: string;
};

/**
 * Live public activity feed. Polls /api/feed every few seconds so the homepage
 * feels alive: "Someone from Germany just found out."
 */
export default function Feed() {
  const [items, setItems] = useState<FeedItem[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const res = await fetch("/api/feed", { cache: "no-store" });
        const data = await res.json();
        if (active && Array.isArray(data.items)) {
          setItems(data.items);
        }
      } catch {
        // Silently ignore — the feed is a nice-to-have, not critical.
      }
    }

    load();
    const interval = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="w-full max-w-md">
      <p className="mb-3 text-center text-xs uppercase tracking-widest text-neutral-400">
        Live
      </p>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-2 text-sm text-neutral-600"
          >
            <span aria-hidden>{item.flag}</span>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

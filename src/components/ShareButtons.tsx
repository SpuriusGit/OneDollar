"use client";

/**
 * Post-payment share buttons. Spreads the joke (and the curiosity) to
 * X/Twitter, Facebook and Reddit.
 */
export default function ShareButtons() {
  const shareText = "I paid $1 and finally found out what happens.";
  const shareUrl =
    process.env.NEXT_PUBLIC_BASE_URL ??
    (typeof window !== "undefined" ? window.location.origin : "");

  const encodedText = encodeURIComponent(shareText);
  const encodedUrl = encodeURIComponent(shareUrl);

  const links = [
    {
      label: "Share on X",
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
    },
    {
      label: "Share on Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`,
    },
    {
      label: "Share on Reddit",
      href: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedText}`,
    },
  ];

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-base text-neutral-500">{shareText}</p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-black px-5 py-2 text-sm font-medium transition-colors hover:bg-black hover:text-white"
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );
}

export const INVITATION = {
  couple: {
    brideEn: "Miumi",
    groomEn: "Harith",
  },
  date: {
    displayNumeric: "30 . 01 . 2027",
    /** Start of the Nuptial Mass. */
    countdownTarget: "2027-01-30T15:00:00+05:30",
  },
  verse: {
    praise: "Praise be to the Lord!",
    text: "My beloved is mine and I am his",
    reference: "Song of Solomon 2:16",
  },
  parents: {
    bride: "The beloved daughter of Mr. Saman Liyanage and Mrs. Thanuja Jayasekara",
    groom: "The beloved son of Mr. Keerthi Liyana Gunawardena and Mrs. Lakmaline Liyana Gunawardena",
  },
  dateLong: "Saturday, 30th January 2027",
  events: [
    {
      title: "Nuptial Mass",
      time: "3.00 PM",
      venue: "Church of Our Lady of Fatima",
      detail: "",
      city: "Battaramulla",
      mapQuery: "Our Lady of Fatima Church Battaramulla",
    },
    {
      title: "Reception",
      time: "7.00 PM to 12.00 AM",
      venue: "Hotel Grand Mondo",
      detail: "Grand Ballroom · Luxury Banquets",
      city: "Homagama",
      mapQuery: "Hotel Grand Mondo, Homagama, Sri Lanka",
    },
  ],
  rsvpBy: "10th January 2027",
  rsvpContacts: [
    { name: "Bride's Family", phones: ["0777200237", "0774185042"] },
    { name: "Groom's Family", phones: ["0776491283", "0761392286"] },
  ],
  closing: "See you on our big day. Let's celebrate love together!",
};

export const mapLink = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const mapEmbed = (query: string) =>
  `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;

/** 0777200237 -> 077 720 0237 */
export const formatPhone = (phone: string) => phone.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3");

/* ---------------- Guest personalisation ---------------- */

export const PREFIXES = ["Mr.", "Mrs.", "Miss", "Mr. & Mrs.", "Family", "Dear"] as const;
export type Prefix = (typeof PREFIXES)[number];

/**
 * Combine prefix + name. "Dear" is NOT added to the name: the greeting
 * already starts with "Dear", so it only selects the greeting style.
 */
export function buildDisplayName(prefix: Prefix, name: string): string {
  const n = name.trim().replace(/\s+/g, " ");
  if (!n) return "";
  switch (prefix) {
    case "Family":
      return `${n} and Family`;
    case "Dear":
      return n;
    default:
      return `${prefix} ${n}`;
  }
}

/** {baseURL}/{displayName} — slashes stripped, everything URL-encoded. */
export function buildInviteUrl(baseUrl: string, displayName: string): string {
  const safe = displayName.replace(/[/\\?#]/g, " ").replace(/\s+/g, " ").trim();
  return `${baseUrl.replace(/\/$/, "")}/${encodeURIComponent(safe)}`;
}

/** Read the guest's display name from the URL path (or ?to= for old links). */
export function readGuestFromUrl(): string | null {
  const seg = window.location.pathname.replace(/^\/+|\/+$/g, "");
  if (seg && seg.toLowerCase() !== "admin" && !seg.includes("/")) {
    try {
      const name = decodeURIComponent(seg).trim();
      if (name) return name;
    } catch {
      return seg;
    }
  }
  return new URLSearchParams(window.location.search).get("to");
}

export function buildMessage(displayName: string, link: string): string {
  const { brideEn, groomEn } = INVITATION.couple;
  return `Dear ${displayName} ❤️

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${brideEn} & ${groomEn}`;
}

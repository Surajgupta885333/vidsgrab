export const SITE_NAME = "VidsGrab";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://vidsgrab.com";

export const SITE_DESCRIPTION =
  "VidsGrab is the best free YouTube video downloader and Instagram Reels downloader in 2026. Download YouTube videos online free in MP4, MP3, 1080p, 4K. YouTube Shorts downloader free — no signup.";

export const PRIMARY_KEYWORDS = [
  "youtube video downloader",
  "instagram reels downloader",
  "youtube shorts downloader free",
  "download youtube videos online free",
  "free instagram video downloader",
  "youtube to mp3 downloader",
] as const;

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What is the best free YouTube video downloader in 2026?",
    answer:
      "VidsGrab is among the best free YouTube video downloaders in 2026. It lets you download YouTube videos online free in MP4 or MP3, supports YouTube Shorts, and offers qualities from 360p up to 4K — all without registration or software installation.",
  },
  {
    question: "How do I download YouTube videos online for free?",
    answer:
      "To download YouTube videos online free with VidsGrab: copy the video URL, paste it into our downloader, click Get Download Options, then choose your preferred MP4 quality or MP3 audio format and click Download. The file saves directly to your device.",
  },
  {
    question: "Is VidsGrab a YouTube Shorts downloader free tool?",
    answer:
      "Yes. VidsGrab works as a YouTube Shorts downloader free service. Paste any Shorts link, select your quality, and download instantly on desktop or mobile — no account or payment required.",
  },
  {
    question: "Can I use VidsGrab as a YouTube to MP3 downloader?",
    answer:
      "Absolutely. VidsGrab doubles as a YouTube to MP3 downloader. After pasting a YouTube link, select the Audio MP3 option to extract and download the audio track from any video, song, or podcast.",
  },
  {
    question: "How do I download Instagram Reels with VidsGrab?",
    answer:
      "Switch to the Instagram tab, paste the Reel or post URL, click Get Download Options, then pick your format. VidsGrab is a free Instagram video downloader that saves Reels, posts, and carousel media in full quality.",
  },
  {
    question: "Is VidsGrab a free Instagram video downloader?",
    answer:
      "Yes. VidsGrab is a 100% free Instagram video downloader for Reels, IGTV, stories, and photo carousels. No signup, no watermarks added by VidsGrab, and no download limits for personal use.",
  },
  {
    question: "What video qualities and formats does VidsGrab support?",
    answer:
      "VidsGrab supports MP4 video downloads in 360p, 480p, 720p, 1080p HD, and 4K where available. Audio downloads are available as MP3. Instagram content can be saved as MP4 video or JPG/PNG images depending on the post type.",
  },
  {
    question: "Do I need to install software or extensions?",
    answer:
      "No. VidsGrab is a browser-based online video downloader. It works on Chrome, Safari, Firefox, Edge, and mobile browsers without plugins, desktop apps, or browser extensions.",
  },
  {
    question: "Is VidsGrab safe and private to use?",
    answer:
      "VidsGrab does not require login, email, or personal information. We do not store your download history on our servers. Always download content you have rights to and respect YouTube and Instagram terms of service.",
  },
  {
    question: "Can I download YouTube videos on iPhone or Android?",
    answer:
      "Yes. VidsGrab is fully mobile-optimized. Open vidsgrab.com on your iPhone or Android phone, paste a YouTube or Instagram link, and download files directly to your device gallery or downloads folder.",
  },
  {
    question: "Why is VidsGrab faster than other YouTube downloaders?",
    answer:
      "VidsGrab uses optimized video parsing technology to fetch download links quickly. Format options appear within seconds, file sizes are shown upfront, and downloads start immediately when you click — no waiting in queues.",
  },
  {
    question: "Are there download limits on VidsGrab?",
    answer:
      "VidsGrab is free for personal use with no daily download cap for typical users. Download as many YouTube videos, Shorts, or Instagram Reels as you need for offline viewing, provided you comply with copyright laws.",
  },
];

export const YOUTUBE_HOWTO_STEPS = [
  {
    name: "Copy the YouTube video URL",
    text: "Open YouTube on your browser or app. Navigate to the video, Short, or music clip you want. Tap Share and copy the link, or copy the URL from your browser address bar.",
  },
  {
    name: "Open VidsGrab YouTube downloader",
    text: "Go to VidsGrab.com and make sure the YouTube tab is selected at the top of the downloader tool.",
  },
  {
    name: "Paste the link and fetch formats",
    text: "Paste the copied URL into the input box and click the blue Get Download Options button. VidsGrab will analyze the video and display all available quality options with file sizes.",
  },
  {
    name: "Choose your format and quality",
    text: "Select MP4 for video (360p, 720p, 1080p, or 4K) or MP3 for audio-only. Pick the quality that best fits your device storage and playback needs.",
  },
  {
    name: "Download to your device",
    text: "Click the green Download button next to your chosen format. The file saves directly to your computer or phone — no extra steps required.",
  },
];

export const INSTAGRAM_HOWTO_STEPS = [
  {
    name: "Copy the Instagram link",
    text: "Open Instagram and find the Reel, story highlight, post, or carousel you want to save. Tap the three dots or Share icon and select Copy Link.",
  },
  {
    name: "Switch to Instagram on VidsGrab",
    text: "On VidsGrab, click the Instagram tab to activate the free Instagram video downloader mode.",
  },
  {
    name: "Paste URL and get options",
    text: "Paste the Instagram link into the input field and click Get Download Options. VidsGrab will detect videos, Reels, and photos in the post.",
  },
  {
    name: "Select format and download",
    text: "Choose the video MP4 or image format you need and click Download. For carousels, each item is listed separately for individual download.",
  },
];

export const WHY_CHOOSE_BENEFITS = [
  {
    title: "Fastest YouTube Video Downloader",
    description:
      "Download YouTube videos online free in seconds. Our optimized parser delivers format options faster than most competitors, with real file sizes displayed before you commit.",
  },
  {
    title: "YouTube Shorts Downloader Free",
    description:
      "Save vertical Shorts in full quality without watermarks. VidsGrab handles Shorts URLs the same way as regular videos — paste, pick quality, download.",
  },
  {
    title: "YouTube to MP3 Downloader Built-In",
    description:
      "Extract audio from any YouTube video with one click. Perfect for music, podcasts, lectures, and soundtracks — no separate converter needed.",
  },
  {
    title: "Instagram Reels Downloader",
    description:
      "Download Instagram Reels, IGTV, stories, and carousel posts in original resolution. Works on all public Instagram links from any device.",
  },
  {
    title: "Free Instagram Video Downloader",
    description:
      "No subscription, no trial limits. VidsGrab is a completely free Instagram video downloader for personal offline viewing.",
  },
  {
    title: "4K, 1080p & HD Quality Support",
    description:
      "Download YouTube videos in up to 4K Ultra HD and 1080p Full HD when the source video supports it. Always see exact file sizes before downloading.",
  },
  {
    title: "No Signup or Registration",
    description:
      "Start downloading immediately. No email, no account, no credit card. Just paste a link and download — the way a free video downloader should work.",
  },
  {
    title: "Works on All Devices",
    description:
      "Desktop, laptop, tablet, iPhone, and Android — VidsGrab's responsive design ensures a smooth download experience on every screen size.",
  },
  {
    title: "Clean & Ad-Light Download Flow",
    description:
      "Our downloader tool stays free of intrusive ads. Input, toggle, and download buttons are always accessible — ads only appear below your results.",
  },
];

export const SUPPORTED_FORMATS = [
  { platform: "YouTube", format: "MP4 Video", qualities: "360p, 480p, 720p, 1080p, 4K", notes: "Best for offline viewing" },
  { platform: "YouTube", format: "MP3 Audio", qualities: "128–320 kbps", notes: "Music, podcasts, lectures" },
  { platform: "YouTube", format: "YouTube Shorts", qualities: "Up to 1080p", notes: "Vertical short-form video" },
  { platform: "Instagram", format: "MP4 Video", qualities: "Original quality", notes: "Reels, IGTV, video posts" },
  { platform: "Instagram", format: "JPG / PNG", qualities: "Full resolution", notes: "Photos and carousel images" },
  { platform: "Instagram", format: "Carousel", qualities: "Per-item download", notes: "Multi-image/video posts" },
];

export const COMPARISON_ROWS = [
  { feature: "Price", vidsgrab: "100% Free", others: "Often freemium or paid" },
  { feature: "Signup required", vidsgrab: "No", others: "Sometimes yes" },
  { feature: "YouTube 4K support", vidsgrab: "Yes", others: "Limited" },
  { feature: "YouTube to MP3", vidsgrab: "Built-in", others: "Separate tool needed" },
  { feature: "YouTube Shorts", vidsgrab: "Full support", others: "Often broken" },
  { feature: "Instagram Reels", vidsgrab: "Yes", others: "Rarely supported" },
  { feature: "Mobile friendly", vidsgrab: "Fully optimized", others: "Varies" },
  { feature: "Download speed", vidsgrab: "Fast (seconds)", others: "Often slow" },
  { feature: "File size preview", vidsgrab: "Shown upfront", others: "Usually hidden" },
];

export function buildFaqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildWebAppJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_NAME,
    url: SITE_URL,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript. Requires HTML5.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description: SITE_DESCRIPTION,
    featureList: [
      "YouTube video downloader",
      "YouTube Shorts downloader free",
      "YouTube to MP3 downloader",
      "Instagram Reels downloader",
      "Free Instagram video downloader",
      "Download YouTube videos online free",
      "4K and 1080p HD support",
      "No signup required",
    ],
  };
}

export function buildHowToJsonLd(
  name: string,
  description: string,
  steps: { name: string; text: string }[],
  anchor: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    description,
    step: steps.map((step, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: step.name,
      text: step.text,
      url: `${SITE_URL}${anchor}`,
    })),
  };
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.ico`,
    description: SITE_DESCRIPTION,
  };
}

export const ALL_JSON_LD = () => [
  buildOrganizationJsonLd(),
  buildWebAppJsonLd(),
  buildFaqJsonLd(),
  buildHowToJsonLd(
    "How to Download YouTube Videos in 2026",
    "Step-by-step guide to download YouTube videos online free using VidsGrab — the best YouTube video downloader and YouTube Shorts downloader free tool.",
    YOUTUBE_HOWTO_STEPS,
    "#how-to-youtube"
  ),
  buildHowToJsonLd(
    "How to Download Instagram Reels and Stories",
    "Guide to download Instagram Reels, stories, and videos using VidsGrab free Instagram video downloader.",
    INSTAGRAM_HOWTO_STEPS,
    "#how-to-instagram"
  ),
];
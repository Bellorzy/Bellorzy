/** Public profiles of the Foundry, by name as written in the team portal. Leave out what someone does not have. */
type Profiles = { linkedin?: string; instagram?: string; x?: string };

const PEOPLE: Record<string, Profiles> = {
  "Abhishek Goswami": { linkedin: "https://www.linkedin.com/in/abhishekgoswami0720/", instagram: "https://www.instagram.com/abhishekgoswami0720/", x: "https://x.com/abhishekg0720" },
  "Anirudh Kumar": { linkedin: "https://www.linkedin.com/in/anirudhx07/", instagram: "https://www.instagram.com/_anirudhx7/", x: "https://x.com/Ani_kumar0714" },
  "Parv Mishra": { linkedin: "https://www.linkedin.com/in/parv3/", instagram: "https://www.instagram.com/parv.ftw/" },
  "Deepak": { linkedin: "https://www.linkedin.com/in/deepak-962a022a1/", instagram: "https://www.instagram.com/im_deepak.exe/", x: "https://x.com/DeepakMoggs" },
  "Anmol Gola": { linkedin: "https://www.linkedin.com/in/anmolgola66571/", instagram: "https://www.instagram.com/anmolgola.in/", x: "https://x.com/Anmol46503" },
  "Shreyash Shukla": { linkedin: "https://www.linkedin.com/in/shreyash435/" },
  "Dhruv Bhardwaj": { linkedin: "https://www.linkedin.com/in/dhruv1203/", instagram: "https://www.instagram.com/dhruvb_1203/", x: "https://x.com/dhruvb382007" },
};

const NAMES = { linkedin: "LinkedIn", instagram: "Instagram", x: "X" } as const;

/** LinkedIn first, then Instagram, then X. */
export const profilesOf = (name: string) =>
  (Object.keys(NAMES) as (keyof typeof NAMES)[]).flatMap((k) => { const url = PEOPLE[name]?.[k]; return url ? [{ k, label: NAMES[k], url }] : []; });

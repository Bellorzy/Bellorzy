/** Turns what a person typed into plain words: short forms opened up, Hindi and Hinglish turned into English ideas, spelling mended. */

/** Hinglish word → English idea. Spelling is loose: see `key`. */
const HINGLISH: Record<string, string> = Object.fromEntries(Object.entries({
  who: "kaun kon kisne kiska kiski", what: "kya kia", when: "kab", where: "kaha kahan kidhar", why: "kyu kyun kyon", how: "kaise kese kaisa kaisi", "how much": "kitna kitni", "how many": "kitne",
  which: "kaunsa kaunse kaunsi konsa konse konsi", is: "hai h he hain hota hoti hote", was: "tha thi the_ hua hui hue", will: "hoga hogi honge", i: "main mai mein_ hu hoon mujhe muje mujhko", my: "mera meri mere apna apni apne", our: "hamara hamare hamari humare humara hamein hum_",
  you: "tum aap tu aapko tumhe app_", your: "aapka aapki aapke tumhara tumhari tumhare", it: "ye yeh yah isko ise wo woh usko", "of it": "iska iski iske uska uski", "in it": "isme usme ismein", not: "nahi nahin nhi nai", other: "dusre dusra dusri doosre doosra doosri", any: "koi kisi",
  do: "karna karne karni krna krne karu karun karo karte karta karti kare karein kre kr kar karoge karega", did: "kiya kiye kari", make: "banaya banayi banana bana banane banate banwana banwani banwa", become: "bane banu banna banne ban", start: "shuru suru shuruaat chalu", join: "judna jud judne jude jodo", come: "aana aa aau aaun aate aao aaoge aane aye", money: "paisa paise paisey", cost: "lagega lagenge lagte lagta lagti kharcha kharch", free: "muft mufat", get: "milega milegi milta milti milte mil", give: "do_ dena dedo dete doge dijiye", tell: "batao bata btao bataiye bataye batana", about: "bare baare", show: "dikhao dikha dikhana", want: "chahiye chahta chahte chahti", next: "agla agli agle aage", before: "pehle pahle pichla pichle", old: "purana purane", event: "karyakram", name: "naam", mean: "matlab arth", owl: "ullu", in: "me mein mei", from: "se", and: "aur", but: "lekin par", learn: "sikhna seekhna sikhao sikhate seekhte padhna", code: "", work: "kaam", college: "clg", people: "log logo", need: "zarurat jarurat", read: "padh padhe", write: "likhna likhu likhun likhe likho", send: "bhejo bhej", add: "daalu dalu daalna dalna daale", can: "sakta sakti sakte skta skte", knows: "jaanta janta janti aata aati ata ati", for: "liye", people_: "", brother: "bhai bro yaar", only: "sirf bas", everyone: "sabke sab", talk: "baat", question: "sawal swal", run: "chalata chalate chalaya chalati", look: "dekhta dekhna dekhte sambhalta sambhalte sambhal", organise: "karwaya karwana karwa karwate karvana", time: "samay", reply: "jawab", benefit: "fayda faida fayde", thanks: "shukriya dhanyavaad dhanyavad", hello: "namaste namaskar", lost: "haar haare", save_: "", difference: "fark farak", new: "naya naye nayi", human: "insaan insan aadmi", college_: "", why_: "", ok: "theek thik accha acha", sell: "bechte", 
}).flatMap(([en, list]) => list.split(" ").filter(Boolean).map((w) => [w.replace("_", ""), en.replace(/_$/, "")])));
/** How people really type in chats: short, with letters left out. */
const CHAT: Record<string, string> = Object.fromEntries(Object.entries({
  how: "kse ksa ksi", when: "kb", who: "kn kisse", which: "kis", my: "mra mre mri", i: "mje mjhko mko muj", we: "hm hmko hume hame", our: "hmari hmara hmare", you: "ap tm tu tujhe", your: "tmhara tmhare tmhari apka apke apki tera tere teri aapse apse tumse", are: "ho",
  do: "kru kro krlu krdu krdo karlu", earn: "kamau kmau kamaye kmaye kamana",
  money: "pese pesa psa pse", now: "abi abhi ab", until: "tk tak", thing: "chiz cheez chij", something: "kuch kch", talk: "bat bt baat", number: "no nmbr", help: "madad mdd help", look: "dekh dekho dekhna", hello: "hal haal", not: "ni", also: "b", made: "bna bni bana bani", win: "jeeta jeete", year: "saal sal", okay: "chlega chalega", people: "logon", will: "hga", was: "hua", brother: "yr bhai yaar bhaiya", event: "ivent", give: "dedo dedo dijie", add: "jodna", understand: "samajh smjh", today: "aaj aj", tomorrow: "kal",
}).flatMap(([en, list]) => list.split(" ").map((w) => [w, en])));
/** Words that are also English, so they only count as Hinglish when other Hinglish words are near. */
const BOTH = new Set(["the", "do", "me", "he", "h", "is", "main", "par", "bas", "log", "hum", "app", "se", "ban", "mil", "bane", "jude", "to", "bro", "sab", "but", "come", "aa", "tu", "kr", "ye", "wo", "ata", "ati"]);
/** Short words that need other Hinglish around them before they count. */
const LOOSELY = new Set("bat bt no b ap tm kn k h ab hm help hal kal sal tak kis dekh win add hame hume tera jodna ni".split(" "));
const FILLER = new Set("k h_ kuch_ ka ki ke ko ne to bhi hi ji toh wale wala wali kya_ na re".split(" "));
/** Hindi script. Loan words first, then everyday words, in the same loose Roman spelling. */
const HINDI: Record<string, string> = {
  "फाउंडर": "founder", "संस्थापक": "founder", "मालिक": "owner", "सीईओ": "ceo", "सीटीओ": "cto", "बेलॉर्ज़ी": "bellorzy", "बेलॉर्जी": "bellorzy", "बेलोर्ज़ी": "bellorzy", "बेलोर्जी": "bellorzy", "कोडऑर्बिट": "codeorbit", "हैकाथॉन": "hackathon", "हैकथॉन": "hackathon", "इवेंट": "event", "कार्यक्रम": "event", "वर्कशॉप": "workshop", "कार्यशाला": "workshop", "कॉलेज": "college", "छात्र": "students", "स्टूडेंट": "students", "टीम": "team", "कोडिंग": "coding", "प्रोग्रामिंग": "programming", "एंबेसडर": "ambassador", "एम्बेसडर": "ambassador", "राजदूत": "ambassador", "संपर्क": "contact", "सम्पर्क": "contact", "ईमेल": "email", "प्रोजेक्ट": "project", "आर्टिकल": "article", "लेख": "article", "कम्युनिटी": "community", "समुदाय": "community", "रजिस्ट्रेशन": "registration", "पंजीकरण": "registration", "सर्टिफिकेट": "certificate", "प्रमाणपत्र": "certificate", "फीस": "fee", "शुल्क": "fee", "वेबसाइट": "website", "कंपनी": "company", "ग्रुप": "group", "लिंक": "link", "मुफ्त": "free", "मुफ़्त": "free", "लक्ष्य": "goal", "मौसम": "weather", "प्रधानमंत्री": "prime minister", "भारत": "india", "जॉइन": "join", "ज्वाइन": "join", "शामिल": "join", "नाम": "name", "बिना": "without", "उल्लू": "owl", "पार्टनर": "partner", "सदस्य": "member", "पैसे": "money", "पैसा": "money", "नमस्ते": "hello", "धन्यवाद": "thanks", "शुक्रिया": "thanks",
  "कौन": "kaun", "किसने": "kisne", "क्या": "kya", "कब": "kab", "कहाँ": "kaha", "कहां": "kaha", "क्यों": "kyu", "कैसे": "kaise", "कैसा": "kaise", "कितना": "kitna", "कितने": "kitne", "है": "hai", "हैं": "hai", "था": "tha", "थी": "tha", "हुआ": "hua", "होगा": "hoga", "हूँ": "hu", "हूं": "hu", "मैं": "mai", "मुझे": "mujhe", "मेरा": "mera", "मेरे": "mere", "हमारे": "hamare", "हमारा": "hamara", "आप": "aap", "तुम": "tum", "आपसे": "aap", "आपका": "aapka", "आपकी": "aapka", "आपके": "aapka", "यह": "ye", "ये": "ye", "इसे": "ise", "नहीं": "nahi", "दूसरे": "dusre", "करें": "kare", "करेंगे": "karoge", "करना": "karna", "करते": "karte", "करता": "karta", "किया": "kiya", "बनाया": "banaya", "बनें": "bane", "बनना": "banna", "बने": "bane", "शुरू": "shuru", "जुड़ना": "judna", "जुड़ने": "judna", "जुड़": "judna", "आना": "aana", "आ": "aa", "आती": "aati", "आता": "aata", "सकता": "sakta", "सकते": "sakta", "सकती": "sakta", "लगते": "lagte", "लगता": "lagta", "लगेगा": "lagega", "खर्च": "kharch", "खर्चा": "kharch", "मिलेगा": "milega", "बताओ": "batao", "बताइए": "batao", "बारे": "bare", "में": "me", "से": "se", "के": "ke", "का": "ka", "की": "ki", "को": "ko", "और": "aur", "अगला": "agla", "अगली": "agla", "लोग": "log", "मतलब": "matlab", "लिए": "liye", "काम": "kaam", "चाहिए": "chahiye", "सिर्फ": "sirf", "सीखना": "sikhna", "लिखें": "likhe", "लिखूँ": "likhe", "आज": "today",
};
/** Loose spelling, so kahan, kahaan and kaha are one word. */
const key = (w: string) => w.replace(/aa+/g, "a").replace(/ee+/g, "i").replace(/oo+/g, "u").replace(/(.)\1+/g, "$1").replace(/([aeiou])n$/, "$1");
const LOOSE: Record<string, string> = {};
for (const [w, en] of Object.entries(HINGLISH)) LOOSE[key(w)] ??= en;

/** krte and karte have the same consonants. Only for words that start with two of them, and only when one meaning fits. */
const bones = (w: string) => w.replace(/[aeiou]/g, "").replace(/(.)\1+/g, "$1");
const BONES: Record<string, string | null> = {};
for (const [w, en] of Object.entries(HINGLISH)) { const b = bones(w); if (b.length > 1) BONES[b] = b in BONES && BONES[b] !== en ? null : en; }
const typed = (w: string) => CHAT[w] ?? HINGLISH[w] ?? (EN.has(w) ? undefined : LOOSE[key(w)] ?? (/^[^aeiou\W\d]{2}/.test(w) && w.length < 8 ? BONES[bones(w)] ?? undefined : undefined));

const SHORT: Record<string, string> = { dont: "do not", cant: "can not", cannot: "can not", wont: "will not", didnt: "did not", isnt: "is not", arent: "are not", havent: "have not", doesnt: "does not", couldnt: "could not", im: "i am", ive: "i have", id: "id", ill: "i will", whats: "what is", wats: "what is", whos: "who is", wheres: "where is", whens: "when is", hows: "how is", thats: "that is", theres: "there is", youre: "you are", wat: "what", wht: "what", hw: "how", u: "you", ur: "your", r: "are", pls: "please", plz: "please", nxt: "next", abt: "about", evnt: "event", evnts: "events", hackaton: "hackathon", clg: "college", clgs: "colleges", uni: "university", thx: "thanks", thnku: "thanks", thanku: "thanks", thankyou: "thanks", tumlog: "tum log", aaplog: "aap log", ty: "thanks", thnx: "thanks", insta: "instagram", programme: "program", organize: "organise", organized: "organise", organizer: "organiser", organization: "organisation", colour: "color", colours: "colors", dets: "details", info: "information", wanna: "want to", gonna: "going to", registeration: "registration", certi: "certificate", krna: "karna" };
const PHRASES: [RegExp, string][] = [[/let\W?s cook|letscook/g, "letscook"], [/code orbit/g, "codeorbit"], [/co[- ]founder/g, "cofounder"], [/whats app/g, "whatsapp"], [/hack 4 tech|hack for tech/g, "hack4tech"], [/non[- ]tech\w*/g, "nontech"], [/raven x/g, "ravenx"], [/e[- ]mail/g, "email"], [/@brand/g, "bellorzy"], [/google (meet|form|calendar)/g, "online $1"], [/see the unseen/g, "see the unseen tagline"]];

export type Lang = "en" | "hinglish" | "hi";
const squash = (text: string) => text.normalize("NFC").toLowerCase().replace(/[’‘`]/g, "'");

export function wordsOf(text: string): { words: string[]; lang: Lang } {
  let s = squash(text).replace(/(\w)'(\w)/g, (m, a, b, at: number, all: string) => (b === "s" && !/^(what|who|where|when|how|that|there|let|it)$/.test(all.slice(0, at + 1).split(/\W/).at(-1)!) ? `${a} ` : a + b));
  for (const [from, to] of PHRASES) s = s.replace(from, to);
  const hindi = /[\u0900-\u097f]/.test(s);
  const raw = s.split(/[^a-z0-9@\u0900-\u097f]+/).filter(Boolean).flatMap((w) => (HINDI[w] ?? SHORT[w] ?? w).split(" "));
  const sure = raw.filter((w) => !BOTH.has(w) && w.length > 1 && !LOOSELY.has(w) && (typed(w) !== undefined || /^(ka|ki|ke|ko)$/.test(w))).length;
  const mixed = hindi || sure > 1 || (sure === 1 && raw.length < 6);
  const words: string[] = [];
  for (const w of raw) {
    if (/^[\u0900-\u097f]+$/.test(w)) { words.push("zhindi"); continue; }
    if (!mixed) { words.push(w); continue; }
    if (FILLER.has(w)) continue;
    const en = typed(w);
    if (en === undefined) words.push(w); else words.push(...en.split(" "));
  }
  return { words: words.filter((w) => w !== "brother" && w !== "please"), lang: hindi ? "hi" : mixed && sure ? "hinglish" : "en" };
}
/** English words that the loose Hinglish spelling would otherwise catch. */
const EN = new Set("a an the is are was be i you he she it we they do does did can will would should of in on at to for from by with about as or and but not no yes me my your our his her their this that what who when where why how which have has had get go see all any one two new old now then here there so if than more most some many much out up down over free join team name code make start come time work people next only other day way may man men bar bat kit sit set hit log bus boss lot let been being bean seen mean main pen ten den sun son soon moon cab tab job lab hai won too pre pro prior short share shirt age don chat thin tho phil ann dna".split(" "));

/** The same word in its shortest form: workshops, workshop. */
export const stem = (w: string) => w.length < 4 || w[0] === "@" ? w : w.replace(/ies$/, "y").replace(/(ss|us|is)$/, "$1_").replace(/(ch|sh|x)es$/, "$1").replace(/s$/, "").replace(/_$/, "").replace(/(.{3,})ing$/, "$1").replace(/(.{3,})ed$/, "$1").replace(/([bdgmnprt])\1$/, "$1").replace(/(.{3,})e$/, "$1");

/** Ideas that many words share. Each word also counts as its idea. */
const IDEAS: Record<string, string> = Object.fromEntries(Object.entries({
  money: "cost costs fee fees charge charges pay paying paid price prices pricing rate rates money rupees quotation quote expense expensive budget spend payment subscription",
  begin: "start started begin began begins founded found create created establish established launched initiated origin formed born setup",
  college: "college colleges university universities campus institute institution school",
  soon: "next upcoming soon coming planned planning scheduled future",
  code: "code coding coded coder programming programmer program developer",
  make: "make made build built building create created develop developed developers",
  place: "where location venue place city held address",
  time: "when date day month year",
  event: "event events hackathon hackathons workshop workshops session sessions",
  lead: "lead leads leader leaders leadership heads head runs manages incharge charge decisions",
  help: "help guide guidance feedback mentor mentors mentorship review",
  hire: "hiring recruiting recruitment recruit vacancy openings volunteer volunteers volunteering positions roles",
  apply: "apply applying application applicants applications enrol enroll register registration signup",
  person: "someone somebody person people member members",
  aim: "vision mission goal aim ambition dream",
  organise: "organise organised organiser conduct conducted arrange host hosted hosting",
  gain: "benefit benefits perks advantages rewards get gain",
  other: "other another different elsewhere outside",
  new: "beginner beginners newbie fresher never zero basics",
  show: "show see view browse list open",
  work: "duties responsibilities tasks responsible",
}).flatMap(([idea, list]) => list.split(" ").map((w) => [stem(w), `~${idea}`])));
export const ideaOf = (stemmed: string) => IDEAS[stemmed];

/** How many letters apart two words are, counting a swap as one. Stops early past `max`. */
export function apart(a: string, b: string, max = 2): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let two: number[] = [], one = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], two[j - 2] + 1);
    }
    if (Math.min(...row) > max) return max + 1;
    two = one; one = row;
  }
  return one[b.length];
}
export const SMALL = new Set("a an the is are was were be been am i me my you your we our us it its this that of in on at to for from by with as or and do does did can could will would should have has had if so there here any some please tell".split(" "));
export const ASKING = new Set("who what when where why how which".split(" "));

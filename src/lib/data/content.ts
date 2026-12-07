import type { Resource } from "@/lib/types";

export interface ChallengeSpec {
  week: number;
  code: string;
  title: string;
  overview: string;
  objectives: string[];
  deliverables: string[];
  tasks: { id: string; label: string; milestone?: boolean }[];
  resources: string[];
}

export const CHALLENGES: ChallengeSpec[] = [
  {
    week: 1,
    code: "WEEK 1",
    title: "My Learning Dashboard",
    overview: "Kick off the programme by building the tools you will use every week: a personal HTML/CSS dashboard, your first working circuit and the journal that will track your mathematics improvement.",
    objectives: ["Write a complete HTML page with CSS styling", "Build and explain a simulated traffic-light circuit", "Start a mathematics improvement journal from the 30% baseline"],
    deliverables: ["Personal HTML/CSS dashboard", "Simulated traffic-light circuit", "Mathematics improvement journal"],
    tasks: [
      { id: "plan", label: "Sketch the dashboard layout on paper" },
      { id: "html", label: "Write the dashboard HTML structure" },
      { id: "css", label: "Style the dashboard with colours and fonts", milestone: true },
      { id: "circuit", label: "Build the traffic-light circuit in Tinkercad", milestone: true },
      { id: "journal", label: "Record your first mathematics journal entries and mistakes", milestone: true },
      { id: "review", label: "Friday review: screenshot everything and reflect" },
    ],
    resources: ["Tinkercad Circuits", "MDN Web Development", "Mathematics Lab practice questions"],
  },
  {
    week: 2,
    code: "WEEK 2",
    title: "Smart Revision System",
    overview: "Turn your mathematics notes into a revision website, extend your circuit with a pedestrian button, and capture what you are learning about AI.",
    objectives: ["Use lists, tables and sections to organise revision content", "Read a button input and change circuit behaviour", "Explain image recognition in your own words"],
    deliverables: ["Mathematics revision webpage", "Pedestrian traffic-light simulation", "AI learning notes"],
    tasks: [
      { id: "content", label: "Collect worked examples for Week 1–2 maths topics" },
      { id: "site", label: "Build the revision webpage with tables and lists", milestone: true },
      { id: "button", label: "Add a pedestrian button to the traffic light", milestone: true },
      { id: "ai", label: "Write AI learning notes on image recognition", milestone: true },
      { id: "test", label: "Test the webpage on a phone-sized screen" },
    ],
    resources: ["CogLabs", "Tinkercad Circuits", "MDN Web Development"],
  },
  {
    week: 3,
    code: "WEEK 3",
    title: "Robotics Explorer",
    overview: "Showcase your robotics work in a portfolio page, simulate a real sensor and model your first 3D robot.",
    objectives: ["Build a flexbox gallery with semantic HTML", "Trigger outputs from sensor thresholds", "Model a 3D robot body with precise dimensions"],
    deliverables: ["Robotics portfolio webpage", "Sensor simulation", "3D robot model"],
    tasks: [
      { id: "gallery", label: "Create the robotics gallery page with flexbox", milestone: true },
      { id: "sensor", label: "Simulate a light or distance sensor controlling an output", milestone: true },
      { id: "model", label: "Design the 3D robot body in Tinkercad", milestone: true },
      { id: "captions", label: "Write captions explaining each project" },
      { id: "share", label: "Export screenshots and add them to the gallery" },
    ],
    resources: ["Tinkercad 3D", "Thingiverse", "MDN Web Development"],
  },
  {
    week: 4,
    code: "WEEK 4",
    title: "CyberSafe Kenya",
    overview: "Create an awareness website that helps Kenyan families stay safe online, while designing a functional 3D robotics part.",
    objectives: ["Explain phishing, passwords and device safety to a general audience", "Build a responsive multi-page site", "Design a printable sensor holder or chassis"],
    deliverables: ["Cybersecurity awareness website", "3D robotics design", "Cybersecurity notes"],
    tasks: [
      { id: "research", label: "Summarise the top five online threats facing students" },
      { id: "site", label: "Build the responsive awareness website", milestone: true },
      { id: "design", label: "Design the sensor holder or chassis in 3D", milestone: true },
      { id: "notes", label: "Complete the cybersecurity weekly notes", milestone: true },
      { id: "feedback", label: "Ask a family member to review the site for clarity" },
    ],
    resources: ["Cyber.org", "Cisco Networking Academy", "Tinkercad 3D"],
  },
  {
    week: 5,
    code: "WEEK 5",
    title: "My Technology Portfolio",
    overview: "Finish strong: a polished portfolio that presents everything you built, a final robotics simulation, a mathematics progress report and your cybersecurity summary.",
    objectives: ["Combine all HTML and CSS techniques in one site", "Integrate sensors and outputs in a final simulation", "Reflect honestly on mathematics progress using recorded scores"],
    deliverables: ["Improved personal portfolio", "Final robotics simulation", "Mathematics progress report", "Cybersecurity learning summary"],
    tasks: [
      { id: "portfolio", label: "Upgrade the portfolio with all projects linked", milestone: true },
      { id: "simulation", label: "Complete the integrated robotics simulation", milestone: true },
      { id: "report", label: "Generate the mathematics progress report from your recorded scores", milestone: true },
      { id: "summary", label: "Write the cybersecurity learning summary", milestone: true },
      { id: "present", label: "Present the portfolio to family or a teacher" },
    ],
    resources: ["Progress Tracker weekly report", "Tinkercad", "LinkedIn (for future portfolio sharing)"],
  },
];

export const DEFAULT_RESOURCES: Resource[] = [
  { id: "res-tinkercad", title: "Tinkercad", url: "https://www.tinkercad.com/", category: "Robotics", description: "Browser-based circuits and 3D design simulator.", needsConfirmation: false, bookmarked: true, builtIn: true },
  { id: "res-coglabs", title: "CogLabs", url: "https://coglabs.cc/", category: "Robotics", description: "AI robotics designs, image recognition and programming concepts.", needsConfirmation: false, bookmarked: true, builtIn: true },
  { id: "res-thingiverse", title: "Thingiverse", url: "https://www.thingiverse.com/", category: "Robotics", description: "Community library of 3D designs to study and remix.", needsConfirmation: false, bookmarked: false, builtIn: true },
  { id: "res-sciencebuddies", title: "Science Buddies", url: "https://www.sciencebuddies.org/", category: "STEM", description: "Project ideas and guided science and engineering activities.", needsConfirmation: false, bookmarked: false, builtIn: true },
  { id: "res-appinventor", title: "MIT App Inventor", url: "https://appinventor.mit.edu/", category: "Programming", description: "Build mobile apps with visual blocks.", needsConfirmation: false, bookmarked: false, builtIn: true },
  { id: "res-mdn", title: "MDN Web Development", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development", category: "Web Development", description: "The definitive beginner path for HTML, CSS and JavaScript.", needsConfirmation: false, bookmarked: true, builtIn: true },
  { id: "res-cyberorg", title: "Cyber.org", url: "https://cyber.org/", category: "Cybersecurity", description: "K-12 cybersecurity learning resources and challenges.", needsConfirmation: false, bookmarked: false, builtIn: true },
  { id: "res-netacad", title: "Cisco Networking Academy", url: "https://www.netacad.com/", category: "Cybersecurity", description: "Free introductory courses in cybersecurity and networking.", needsConfirmation: false, bookmarked: false, builtIn: true },
  { id: "res-linkedin", title: "LinkedIn", url: "https://www.linkedin.com/", category: "Career", description: "Explore technology careers and follow learning content (for future portfolio sharing).", needsConfirmation: false, bookmarked: false, builtIn: true },
  { id: "res-teacher-math", title: "Teacher-recommended Mathematics resource", url: "", category: "Mathematics", description: "Placeholder — confirm the exact link with your mathematics teacher, then edit this entry.", needsConfirmation: true, bookmarked: false, builtIn: true },
  { id: "res-teacher-robotics", title: "Teacher-recommended Robotics resource", url: "", category: "Robotics", description: "Placeholder — confirm the exact link with your teacher, then edit this entry.", needsConfirmation: true, bookmarked: false, builtIn: true },
  { id: "res-teacher-general", title: "School learning portal / revision materials", url: "", category: "General", description: "Placeholder — add the link your school provides for holiday revision.", needsConfirmation: true, bookmarked: false, builtIn: true },
];

export interface ThreatEntry {
  id: string;
  name: string;
  summary: string;
  signs: string[];
  defence: string[];
}

export const THREAT_LIBRARY: ThreatEntry[] = [
  { id: "phishing", name: "Phishing", summary: "Fake emails, SMS or chats that pretend to be a trusted organisation to steal information.", signs: ["Urgent threats ('your account will be closed today')", "Links whose real address does not match the sender", "Requests for passwords, PINs or M-Pesa codes", "Spelling mistakes and generic greetings"], defence: ["Never click links in unexpected messages — open the official app or website yourself", "Check the sender's full address", "Report and delete suspicious messages"] },
  { id: "social", name: "Social engineering", summary: "Manipulating people (not computers) into breaking security rules, e.g. pretending to be a teacher or relative.", signs: ["Pressure to act quickly or secretly", "Requests that bypass normal procedures", "Flattery or fear used to influence you"], defence: ["Pause and verify through a second channel", "Never share one-time codes with anyone", "Talk to a trusted adult if something feels wrong"] },
  { id: "malware", name: "Malware and ransomware", summary: "Malicious software that damages devices, steals data or locks files for ransom.", signs: ["Devices slowing down or showing strange pop-ups", "Apps you did not install", "Files suddenly renamed or encrypted"], defence: ["Install apps only from official stores", "Keep systems updated", "Back up important files regularly"] },
  { id: "weakpass", name: "Weak and reused passwords", summary: "Short or repeated passwords let attackers who breach one site access all your accounts.", signs: ["Same password on several sites", "Passwords based on names or birthdays", "Passwords shorter than 12 characters"], defence: ["Use long passphrases", "Use a password manager", "Turn on multi-factor authentication"] },
  { id: "wifi", name: "Unsafe Wi-Fi", summary: "Open or poorly configured networks let others watch your traffic or attack your devices.", signs: ["Networks with no password", "Routers still using the default admin password", "Certificate warnings in the browser"], defence: ["Use WPA2/WPA3 at home", "Avoid logging into banking on public Wi-Fi", "Keep router firmware updated"] },
  { id: "phishkits", name: "Phishing kits (e.g. Zphisher)", summary: "Open-source toolkits that generate fake login pages. Learning about them helps defenders recognise cloned pages — using them against people is illegal under Kenya's Computer Misuse and Cybercrimes Act and causes real harm.", signs: ["Login pages on unusual or shortened URLs", "Pages that look right but have no HTTPS padlock or a mismatched domain", "A 'login' that reloads or redirects strangely after you type"], defence: ["Always check the domain before typing credentials", "Use multi-factor authentication so stolen passwords are not enough", "Report cloned pages to the real organisation and to the platform hosting them"] },
];

export interface PhishingExercise {
  id: string;
  channel: "Email" | "SMS" | "Chat";
  from: string;
  subject: string;
  body: string;
  answer: "phishing" | "legitimate";
  explanation: string;
}

/** All messages are fictional and harmless — organisations and links are invented. */
export const PHISHING_EXERCISES: PhishingExercise[] = [
  { id: "p1", channel: "SMS", from: "+254 7XX XXX 001", subject: "", body: "Congratulations! You have won KSh 50,000 in the Safari-Bonanza draw. Send your M-Pesa PIN to 0712-000-000 within 10 minutes to claim.", answer: "phishing", explanation: "No legitimate organisation ever asks for your PIN. Prizes you never entered and a 10-minute deadline are classic pressure tactics." },
  { id: "p2", channel: "Email", from: "library@school-example.ac.ke", subject: "Holiday reading list now available", body: "Dear students, the holiday reading list is attached as a PDF. Visit the library page on the school portal if you prefer to download it. Enjoy your holiday!", answer: "legitimate", explanation: "Calm tone, no urgency, no request for credentials and it directs you to the portal you already use. Still verify attachments if unexpected." },
  { id: "p3", channel: "Email", from: "security-alert@kcb-bank-verify.co", subject: "URGENT: Account suspended", body: "Your account has been suspended due to unusual activity. Verify your identity now at http://kcb-bank-verify.co/login or lose access permanently.", answer: "phishing", explanation: "The domain is not the bank's official domain, the message threatens permanent loss and the link uses plain http. Banks do not verify identity through emailed links." },
  { id: "p4", channel: "Chat", from: "Unknown number", subject: "", body: "Hi, it's your cousin — I lost my phone. Can you send me the 6-digit code that just came to your phone? I need it to recover my account.", answer: "phishing", explanation: "Account recovery codes sent to YOUR phone are for YOUR account. Sharing them lets the attacker take over your WhatsApp or email." },
  { id: "p5", channel: "Email", from: "noreply@tinkercad.com", subject: "Your weekly Tinkercad project summary", body: "You edited 3 circuits this week. Open Tinkercad from your bookmarks to continue. You can change email preferences in your account settings.", answer: "legitimate", explanation: "A routine summary from the real service domain that does not ask you to click an urgent link or share information." },
  { id: "p6", channel: "SMS", from: "KRA-REFUNDS", subject: "", body: "You are eligible for a tax refund of KSh 8,420. Enter your ID number and card details at kra-refund-portal.info to receive payment today.", answer: "phishing", explanation: "Students rarely owe tax, the domain is not an official .go.ke address and card details are never required to receive a refund." },
];

export const CYBER_CHECKLIST: { id: string; label: string; week: number }[] = [
  { id: "c1", label: "I can list five warning signs of a phishing message", week: 1 },
  { id: "c2", label: "I know how to report a suspicious message or page", week: 1 },
  { id: "c3", label: "All my important accounts have unique passphrases", week: 2 },
  { id: "c4", label: "Multi-factor authentication is on for my email", week: 2 },
  { id: "c5", label: "Our home router no longer uses the default password", week: 3 },
  { id: "c6", label: "I avoid logging into sensitive accounts on public Wi-Fi", week: 3 },
  { id: "c7", label: "My phone and computer have automatic updates enabled", week: 4 },
  { id: "c8", label: "I reviewed app permissions and removed unnecessary ones", week: 4 },
  { id: "c9", label: "My important files are backed up", week: 4 },
  { id: "c10", label: "I have a written plan for what to do if an account is hacked", week: 5 },
];

export const MOTIVATION: string[] = [
  "Small daily progress beats occasional big efforts. One session at a time.",
  "A 30% start is a measurement, not a verdict. Every practice question moves the number.",
  "Build something small today — momentum is the most powerful learning tool.",
  "Mistakes recorded are mistakes defeated. Keep the journal honest.",
  "You are not behind. You are exactly where your next session begins.",
  "Engineers debug. Mathematicians retry. Learners keep going.",
  "Consistency this holiday is the quiet advantage you take into Grade 11.",
];

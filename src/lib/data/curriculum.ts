import type { Category } from "@/lib/types";

export interface TrackWeek {
  week: number;
  title: string;
  description: string;
  lessons: string[];
  project?: string;
}

export interface Track {
  id: string;
  title: string;
  category: Category;
  blurb: string;
  links: { label: string; url: string }[];
  weeks: TrackWeek[];
}

export interface MathWeek {
  week: number;
  title: string;
  topics: string[];
  focus: string;
}

export const MATH_PATH: MathWeek[] = [
  { week: 1, title: "Number Foundations", topics: ["Fractions", "Decimals", "Percentages", "Ratios", "Negative numbers"], focus: "Rebuild confidence with the number skills every other topic depends on." },
  { week: 2, title: "Algebra Basics", topics: ["Algebraic expressions", "Simplification", "Substitution"], focus: "Translate words into symbols and simplify with confidence." },
  { week: 3, title: "Equations and Graphs", topics: ["Linear equations", "Formulae", "Coordinate graphs"], focus: "Solve for unknowns and read relationships from graphs." },
  { week: 4, title: "Geometry and Measurement", topics: ["Geometry", "Angles", "Measurement", "Area", "Volume"], focus: "Reason about shapes and apply formulae accurately." },
  { week: 5, title: "Statistics and Revision", topics: ["Statistics", "Data interpretation", "Mixed revision"], focus: "Interpret data and consolidate the whole programme." },
];

export const MATH_TOPICS: string[] = MATH_PATH.flatMap((w) => w.topics);

export const ROBOTICS_TRACKS: Track[] = [
  {
    id: "tinkercad",
    title: "Tinkercad Circuits",
    category: "robotics",
    blurb: "Simulate real electronics in the browser — no physical kit required.",
    links: [{ label: "Open Tinkercad", url: "https://www.tinkercad.com/" }],
    weeks: [
      { week: 1, title: "Basic circuits, LEDs, resistors and breadboards", description: "Learn how current flows and how to build a safe LED circuit on a virtual breadboard.", lessons: ["Create a Tinkercad account and open the Circuits workspace", "Build a battery → resistor → LED circuit and explain why the resistor is needed", "Use the breadboard power rails and rows correctly", "Measure voltage and current with the simulated multimeter"], project: "Build a two-LED circuit with a push button that lights one LED at a time." },
      { week: 2, title: "Automatic traffic-light simulation", description: "Use an Arduino block to sequence red, amber and green LEDs with timed delays.", lessons: ["Wire three LEDs to Arduino digital pins with resistors", "Use code blocks to switch pins HIGH and LOW", "Add realistic timing with delays", "Explain the sequence Kenya uses at junctions"], project: "Simulated traffic light that cycles automatically (Week 1 challenge deliverable)." },
      { week: 3, title: "Sensors and input/output concepts", description: "Read inputs (buttons, light sensors, ultrasonic) and react with outputs.", lessons: ["Identify inputs versus outputs in a system", "Read a push button and a photoresistor", "Use the serial monitor to inspect sensor values", "Trigger an LED or buzzer from a sensor threshold"], project: "Pedestrian crossing: a button request changes the traffic-light sequence." },
      { week: 4, title: "Automatic lighting simulation", description: "Design a light that switches itself on when it gets dark.", lessons: ["Plan the system: sensor → decision → output", "Build the photoresistor voltage divider", "Write the threshold logic and test it", "Add a manual override switch"], project: "Automatic security light simulation with adjustable sensitivity." },
      { week: 5, title: "Integrated robotics simulation", description: "Combine sensors, outputs and logic into a mini robot-style controller.", lessons: ["Combine two sensors and two outputs in one design", "Use a servo motor controlled by sensor input", "Document the circuit with labels and a short write-up", "Record a short demo (screenshots or screen recording)"], project: "Final robotics simulation: an obstacle-aware robot controller." },
    ],
  },
  {
    id: "coglabs",
    title: "CogLabs and AI Robotics",
    category: "robotics",
    blurb: "Explore how robots sense the world and how AI helps them decide what to do.",
    links: [{ label: "Open CogLabs", url: "https://coglabs.cc/" }],
    weeks: [
      { week: 1, title: "Explore CogLabs robot designs", description: "Tour the platform and study how example robots are built.", lessons: ["Explore the CogLabs website and example projects", "Identify the parts of a robot: sensors, controller, actuators", "Write down three robot designs and what problem each solves", "Sketch a robot you would like to build"], project: "AI learning notes: 'What makes a robot intelligent?'" },
      { week: 2, title: "Understand image recognition", description: "Learn how computers turn pictures into predictions.", lessons: ["Explain pixels, features and labels in your own words", "Try a browser-based image classifier demo", "Collect examples of where image recognition is used in Kenya", "Note the limits and errors of recognition systems"], project: "AI learning notes on image recognition (Week 2 deliverable)." },
      { week: 3, title: "Programming concepts and robot responses", description: "Sequences, loops and conditions that control robot behaviour.", lessons: ["Describe sequence, selection and repetition with robot examples", "Write pseudocode for a line-following robot", "Design an if/else decision table for obstacle avoidance", "Test your logic by role-playing the robot"], project: "Flowchart of a robot that responds to three different sensor events." },
      { week: 4, title: "Sensors and image classification", description: "Connect sensor data with classification to make smarter decisions.", lessons: ["Compare distance, light, sound and camera sensors", "Train a simple classifier with your own images (e.g. Teachable Machine)", "Evaluate accuracy and explain false positives", "Plan how a classifier could trigger a robot action"], project: "Sensor + classifier concept with a labelled diagram." },
      { week: 5, title: "Develop an AI-powered robot concept", description: "Bring everything together in one well-explained concept.", lessons: ["Define the problem your robot solves", "List sensors, AI decisions and actions", "Create a one-page concept poster", "Present the concept and record feedback"], project: "AI-powered robot concept document for the portfolio." },
    ],
  },
  {
    id: "design3d",
    title: "3D Design",
    category: "robotics",
    blurb: "Model robot parts in 3D using free browser tools and community designs.",
    links: [
      { label: "Tinkercad 3D", url: "https://www.tinkercad.com/" },
      { label: "Thingiverse", url: "https://www.thingiverse.com/" },
    ],
    weeks: [
      { week: 1, title: "Learn the 3D design interface", description: "Navigate the workplane, camera and basic shapes.", lessons: ["Open the Tinkercad 3D workspace", "Practise orbit, pan and zoom", "Place, resize and rotate basic shapes", "Group and ungroup objects"], project: "A name tag with raised letters." },
      { week: 2, title: "Create geometric objects", description: "Combine solids and holes to create precise parts.", lessons: ["Use holes to cut shapes", "Align objects precisely with the align tool", "Use exact dimensions in millimetres", "Explore three designs on Thingiverse and note how they were built"], project: "A box with a fitted lid." },
      { week: 3, title: "Design a robot body", description: "Model a simple robot body with space for electronics.", lessons: ["Sketch the body on paper with dimensions", "Model the main body shell", "Add cut-outs for wheels or sensors", "Export a screenshot for the portfolio"], project: "3D robot model (Week 3 deliverable)." },
      { week: 4, title: "Design a sensor holder or robot chassis", description: "Create a functional part that could be 3D printed.", lessons: ["Measure a real object (e.g. a sensor) to design around it", "Model a holder with mounting holes", "Check wall thickness and strength", "Document the design decisions"], project: "Sensor holder or chassis (Week 4 deliverable)." },
      { week: 5, title: "Complete conceptual robot structure", description: "Assemble all parts into a full conceptual robot.", lessons: ["Assemble body, chassis and sensor holder", "Add colour and labels", "Render final images from several angles", "Write a short description for the portfolio"], project: "Complete conceptual robot structure." },
    ],
  },
];

export const WEB_TRACKS: Track[] = [
  {
    id: "html",
    title: "HTML",
    category: "web",
    blurb: "Structure web pages with clean, semantic markup.",
    links: [{ label: "MDN: Learn web development", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development" }],
    weeks: [
      { week: 1, title: "Headings, paragraphs, images and links", description: "The building blocks of every web page.", lessons: ["Create a page with a title, h1–h3 headings and paragraphs", "Add an image with meaningful alt text", "Link to three learning resources with <a>", "Validate the page structure (doctype, head, body)"] },
      { week: 2, title: "Lists, tables and webpage sections", description: "Organise information clearly.", lessons: ["Build ordered and unordered lists", "Create a revision timetable table", "Divide the page into header, main and footer sections", "Use ids and classes to label sections"] },
      { week: 3, title: "Forms and semantic HTML", description: "Collect input and describe meaning with semantic tags.", lessons: ["Build a feedback form with labels and inputs", "Use nav, article, section and aside correctly", "Add required fields and basic validation attributes", "Explain why semantic HTML helps accessibility"] },
      { week: 4, title: "Organising webpage content", description: "Plan multi-page sites with consistent navigation.", lessons: ["Create a site map with three pages", "Build a shared navigation bar across pages", "Use figure and figcaption for project images", "Add a footer with contact-free credits"] },
      { week: 5, title: "Combining HTML structures", description: "Bring every structure together in a complete site.", lessons: ["Combine sections, tables, lists and forms in one site", "Check headings follow a logical order", "Test all links and images", "Review the final HTML for errors"] },
    ],
  },
  {
    id: "css",
    title: "CSS",
    category: "web",
    blurb: "Style pages with colour, layout and responsive design.",
    links: [{ label: "MDN: Learn CSS", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development" }],
    weeks: [
      { week: 1, title: "Colours, fonts and backgrounds", description: "Give pages a visual identity.", lessons: ["Link an external stylesheet", "Define a colour palette with CSS variables", "Apply a Google Font to headings and body", "Add gradient and image backgrounds"] },
      { week: 2, title: "Margins, padding and borders", description: "Master the box model.", lessons: ["Draw the box model and label each layer", "Space cards with margin and padding", "Style borders and rounded corners", "Use box-shadow for depth"] },
      { week: 3, title: "Flexbox and layouts", description: "Arrange elements in rows and columns.", lessons: ["Build a navigation bar with flexbox", "Create a card grid with flex-wrap", "Centre content horizontally and vertically", "Explore CSS Grid for a dashboard layout"] },
      { week: 4, title: "Responsive design", description: "Make pages work on phones, tablets and desktops.", lessons: ["Add the viewport meta tag", "Write media queries for two breakpoints", "Use relative units (rem, %, vw)", "Test the page in the browser's device toolbar"] },
      { week: 5, title: "Combining CSS techniques", description: "Polish a complete, consistent design system.", lessons: ["Create reusable utility classes", "Add hover and transition effects", "Ensure colour contrast is readable", "Review and refactor the final stylesheet"] },
    ],
  },
];

export interface WebProjectSpec {
  week: number;
  title: string;
  description: string;
  requirements: string[];
}

export const WEB_PROJECTS: WebProjectSpec[] = [
  { week: 1, title: "Personal Learning Dashboard", description: "A single-page dashboard showing your weekly timetable, goals and links to your learning tools.", requirements: ["Heading with your dashboard name", "Timetable table or list", "Links to Tinkercad, CogLabs and MDN", "Styled with your own colour palette"] },
  { week: 2, title: "Mathematics Revision Website", description: "A revision site that explains the Week 1–2 mathematics topics with worked examples.", requirements: ["One section per topic", "Worked examples using lists", "A revision timetable table", "Consistent spacing using the box model"] },
  { week: 3, title: "Robotics Project Gallery", description: "A gallery showcasing your circuits and 3D designs with screenshots and captions.", requirements: ["Flexbox gallery of project cards", "Figure captions for each screenshot", "Semantic structure (header, main, footer)", "A contact-free 'about this project' form or section"] },
  { week: 4, title: "Cybersecurity Awareness Website", description: "An awareness site teaching friends and family how to stay safe online.", requirements: ["Phishing warning signs page", "Password tips page", "Responsive layout with media queries", "Clear navigation between pages"] },
  { week: 5, title: "Personal Technology Portfolio", description: "A polished portfolio combining everything you built during the programme.", requirements: ["Home, projects and about pages", "Links to all previous projects", "Responsive, accessible design", "Short reflection on what you learned"] },
];

export const CYBER_TRACK: Track = {
  id: "cyber",
  title: "Defensive Cybersecurity",
  category: "cybersecurity",
  blurb: "Awareness, detection and prevention — learn to protect yourself and others.",
  links: [
    { label: "Cyber.org", url: "https://cyber.org/" },
    { label: "Cisco Networking Academy", url: "https://www.netacad.com/" },
  ],
  weeks: [
    { week: 1, title: "Phishing and social engineering awareness", description: "Recognise messages designed to trick people into giving away information.", lessons: ["Define phishing, smishing and vishing with examples", "List five warning signs of a phishing message", "Complete the phishing recognition exercises", "Explain how to report a suspicious message safely"] },
    { week: 2, title: "Password security and multi-factor authentication", description: "Build strong, unique passwords and add a second layer of defence.", lessons: ["Explain why length beats complexity", "Create a passphrase using the password lesson", "Set up multi-factor authentication on one account", "Understand what a password manager does"] },
    { week: 3, title: "Network security and Wi-Fi protection", description: "Keep your home network and devices safe on public networks.", lessons: ["Change the default router password (with a guardian)", "Explain WPA2/WPA3 and why open Wi-Fi is risky", "Describe what a VPN protects and what it does not", "Check which devices are connected to your network"] },
    { week: 4, title: "Device protection and malware prevention", description: "Protect phones and computers from malicious software.", lessons: ["Update the operating system and apps on one device", "Explain the difference between viruses, ransomware and spyware", "Review app permissions on a phone", "Create a backup plan for important files"] },
    { week: 5, title: "Threat identification and incident response", description: "Know what to do when something goes wrong.", lessons: ["Describe the steps of incident response: identify, contain, recover, learn", "Write a response plan for a hacked social media account", "Study how phishing kits such as Zphisher are detected and why using them is illegal and harmful", "Complete the cybersecurity learning summary"] },
  ],
};

export const ALL_TRACKS: Track[] = [...ROBOTICS_TRACKS, ...WEB_TRACKS, CYBER_TRACK];

export function trackById(id: string): Track | undefined {
  return ALL_TRACKS.find((t) => t.id === id);
}

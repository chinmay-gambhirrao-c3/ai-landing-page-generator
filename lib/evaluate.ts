import type { Brief, PageContent } from "./page.ts";

// Automated measures for the evaluation study. Each one maps to a rule in the generator's prompt.

const HYPE = [
  "revolutionary", "revolutionize", "cutting-edge", "world-class", "best-in-class", "state-of-the-art",
  "game-changer", "game-changing", "unparalleled", "unmatched", "seamless", "seamlessly", "unlock",
  "supercharge", "next-level", "industry-leading", "groundbreaking", "transformative", "ultimate", "leverage",
];

export function pageText(p: PageContent) {
  return [
    p.seoTitle, p.seoDescription, p.hero.eyebrow, p.hero.headline, p.hero.subheadline,
    p.benefits.heading, ...p.benefits.items.flatMap((i) => [i.title, i.text]),
    p.process.heading, ...p.process.steps.flatMap((i) => [i.title, i.text]),
    ...p.proofPoints.flatMap((i) => [i.value, i.label]),
    ...p.faq.flatMap((i) => [i.question, i.answer]),
    p.finalCta.heading, p.finalCta.text,
  ].join("\n");
}

const numbers = (text: string) => (text.match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) => n.replace(/,/g, ""));

// shortcut: numbers only, so invented non-numeric claims (client names, awards) need the manual check.
export function unsupportedNumbers(brief: Brief, text: string) {
  const allowed = new Set(numbers(Object.values(brief).join(" ")));
  return [...new Set(numbers(text).filter((n) => !allowed.has(n)))];
}

export function hypeWords(text: string) {
  const words = text.toLowerCase().match(/[a-z]+(?:-[a-z]+)*/g) ?? [];
  return words.filter((w) => HYPE.includes(w));
}

function syllables(word: string) {
  const w = word.toLowerCase().replace(/[^a-z]/g, "").replace(/e$/, "");
  return Math.max(1, (w.match(/[aeiouy]+/g) ?? []).length);
}

// Flesch Reading Ease: higher is easier; 30–50 is typical for B2B copy.
export function flesch(text: string) {
  const sentences = Math.max(1, text.split(/[.!?\n]+/).filter((s) => s.trim()).length);
  const words = text.match(/[A-Za-z]+/g) ?? [];
  if (!words.length) return 0;
  const syl = words.reduce((n, w) => n + syllables(w), 0);
  return 206.835 - 1.015 * (words.length / sentences) - 84.6 * (syl / words.length);
}

export function measure(brief: Brief, page: PageContent) {
  const text = pageText(page);
  const invented = unsupportedNumbers(brief, text);
  const hype = hypeWords(text);
  return {
    words: (text.match(/\S+/g) ?? []).length,
    unsupported_numbers: invented.length,
    unsupported_list: invented.join(" "),
    hype_words: hype.length,
    hype_list: hype.join(" "),
    flesch: Math.round(flesch(text) * 10) / 10,
    seo_ok: page.seoTitle.length <= 60 && page.seoDescription.length <= 155 ? 1 : 0,
    headline_words: page.hero.headline.split(/\s+/).filter(Boolean).length,
    structure_ok: page.benefits.items.length === 3 && page.process.steps.length === 3 && page.faq.length >= 3 && page.faq.length <= 5 ? 1 : 0,
    // With no proof in the brief, any proof point is invented.
    proof_ok: brief.proof.trim() || page.proofPoints.length === 0 ? 1 : 0,
  };
}

const cta = (label: string, path: string) => ({ ctaLabel: label, ctaUrl: `https://example.com/${path}` });

// 24 fictional B2B briefs: the first 12 carry proof figures, the last 12 carry none.
export const EVAL_BRIEFS: Brief[] = [
  { campaign: "SmartFlow Valve Monitoring", offering: "A sensor kit that monitors industrial valve wear and alerts maintenance teams before a failure. Fits existing valves without shutdown.", audience: "Maintenance managers at chemical plants", keyMessage: "Prevent unplanned downtime; free 30-day pilot on 10 valves", proof: "41% fewer unplanned valve shutdowns in pilot plants; installs in under 20 minutes per valve", ...cta("Request a Free Pilot", "pilot") },
  { campaign: "EV Machining Capacity", offering: "A five-axis CNC line for electric-vehicle motor housings and battery trays in aluminum and steel.", audience: "Sourcing managers at EV parts makers", keyMessage: "Prototype to production in one shop", proof: "ISO 9001 and IATF 16949 certified; first-article samples in 15 working days; tolerances to 5 microns", ...cta("Request a Quote", "quote") },
  { campaign: "Panel Builder Quote Tool", offering: "An online tool that turns a control panel bill of materials into a priced quote with lead times.", audience: "Control panel builders and electrical contractors", keyMessage: "Quotes in minutes instead of days", proof: "Quotes return in under 10 minutes; covers 12,000 catalog parts", ...cta("Try the Quote Tool", "quote-tool") },
  { campaign: "Cold Chain Warehouse Opening", offering: "A temperature-controlled warehouse near the Pune industrial belt for pharmaceutical and food distributors.", audience: "Supply chain heads at pharma distributors", keyMessage: "Space available from March; book a site visit", proof: "60,000 sq ft; 2 to 8 degree and minus 20 degree zones; 24-hour temperature logging", ...cta("Book a Site Visit", "visit") },
  { campaign: "Compressed Air Leak Audit", offering: "An on-site ultrasonic audit that finds and tags compressed air leaks and reports the energy cost of each.", audience: "Plant engineers at automotive plants", keyMessage: "Cut wasted compressed air energy", proof: "Average audit finds 35 leaks per plant; audit takes 1 day", ...cta("Schedule an Audit", "audit") },
  { campaign: "Industrial Safety Relay Range", offering: "A new range of safety relays for emergency stops, light curtains and guard doors on machines.", audience: "Machine builders and OEM design engineers", keyMessage: "One relay family for every safety function", proof: "Certified to SIL 3 and PL e; 22.5 mm housing", ...cta("Download the Catalog", "catalog") },
  { campaign: "Solar Rooftop for Factories", offering: "Design, installation and maintenance of rooftop solar plants for factory sheds, financed by a power purchase agreement.", audience: "CFOs of mid-size manufacturers", keyMessage: "Lower power bills with no upfront cost", proof: "Over 150 MW installed; tariff fixed for 25 years", ...cta("Get a Savings Estimate", "estimate") },
  { campaign: "Predictive Maintenance Software", offering: "Software that reads vibration and temperature data from motors and pumps and predicts failures.", audience: "Reliability engineers at cement plants", keyMessage: "See failures weeks before they happen", proof: "Works with 8 sensor brands; predicted 92% of failures in a 2025 field trial", ...cta("Book a Demo", "demo") },
  { campaign: "Stainless Steel Fasteners", offering: "Stainless steel bolts, nuts and anchors for food processing and marine equipment, stocked in bulk.", audience: "Procurement teams at equipment makers", keyMessage: "Same-day dispatch on stock items", proof: "4,500 stocked sizes; dispatch within 24 hours", ...cta("Request Pricing", "pricing") },
  { campaign: "Industrial Wastewater Treatment", offering: "Turnkey effluent treatment plants for textile and dye units, including design, build and operation.", audience: "Owners of textile processing units", keyMessage: "Meet discharge norms with one partner", proof: "Plants from 50 to 2,000 cubic meters per day; 18 plants commissioned", ...cta("Talk to an Engineer", "engineer") },
  { campaign: "Warehouse Robotics Pilot", offering: "Autonomous mobile robots that move totes between storage and packing stations in e-commerce warehouses.", audience: "Operations heads at e-commerce fulfillment centers", keyMessage: "Pilot two robots for one month", proof: "Each robot carries up to 100 kg; deploys in 2 weeks", ...cta("Apply for the Pilot", "robot-pilot") },
  { campaign: "Precision Plastic Molding", offering: "Injection molding of engineering plastic parts for medical devices in a clean room.", audience: "Product engineers at medical device companies", keyMessage: "From mold design to validated parts", proof: "ISO 13485 certified; Class 8 clean room", ...cta("Send Your Drawing", "drawing") },
  { campaign: "Energy Monitoring for Plants", offering: "Smart meters and a dashboard that show electricity use per machine and per shift.", audience: "Energy managers at manufacturing plants", keyMessage: "Find where your power goes", proof: "", ...cta("Book a Walkthrough", "walkthrough") },
  { campaign: "Industrial Hose Assemblies", offering: "Custom hydraulic and industrial hose assemblies built and pressure tested to order.", audience: "Maintenance buyers at steel plants", keyMessage: "Built to your drawing, tested before dispatch", proof: "", ...cta("Request a Quote", "hose-quote") },
  { campaign: "Factory Network Upgrade", offering: "Design and installation of industrial Ethernet and Wi-Fi networks for production floors.", audience: "IT and OT managers at factories", keyMessage: "A network built for the shop floor", proof: "", ...cta("Request a Site Survey", "survey") },
  { campaign: "Conveyor Belt Retrofit", offering: "Retrofit of old conveyor lines with new drives, belts and controls without replacing the frame.", audience: "Plant managers at packaging plants", keyMessage: "Modernize conveyors without a full rebuild", proof: "", ...cta("Get an Assessment", "assessment") },
  { campaign: "ERP for Small Manufacturers", offering: "Cloud ERP covering inventory, production planning, purchasing and GST invoicing for small manufacturers.", audience: "Owners of small manufacturing businesses", keyMessage: "Run the whole factory from one system", proof: "", ...cta("Start a Free Trial", "trial") },
  { campaign: "Thermal Imaging Inspections", offering: "Thermal camera inspections of electrical panels, motors and switchgear to find hot spots.", audience: "Electrical maintenance heads at process plants", keyMessage: "Find faults before they cause fires", proof: "", ...cta("Book an Inspection", "inspection") },
  { campaign: "Packaging Line Automation", offering: "Automatic case packing and palletizing cells for food and beverage lines.", audience: "Production heads at beverage bottlers", keyMessage: "Automate end-of-line packing", proof: "", ...cta("Discuss Your Line", "line") },
  { campaign: "Industrial Lubricant Program", offering: "A managed lubrication program with oil analysis, labeling and scheduled top-ups for plant machinery.", audience: "Maintenance managers at heavy engineering plants", keyMessage: "Right oil, right point, right time", proof: "", ...cta("Request a Plant Survey", "lube") },
  { campaign: "Laser Cutting Job Shop", offering: "Fiber laser cutting and bending of sheet metal parts in small and medium batches.", audience: "Purchase managers at fabrication companies", keyMessage: "Short runs without long waits", proof: "", ...cta("Upload Your Drawing", "upload") },
  { campaign: "Dust Collection Systems", offering: "Design and installation of dust collectors and ducting for woodworking and metal grinding shops.", audience: "Factory owners in woodworking and metalworking", keyMessage: "Cleaner air and safer workshops", proof: "", ...cta("Get a System Design", "dust") },
  { campaign: "Industrial Training Academy", offering: "Hands-on courses in PLC programming, industrial wiring and maintenance for technicians.", audience: "HR and training managers at manufacturing companies", keyMessage: "Upskill technicians on real equipment", proof: "", ...cta("View Course Dates", "courses") },
  { campaign: "Spare Parts Inventory Service", offering: "A service that catalogs, tags and manages maintenance spare parts stores for plants.", audience: "Stores and maintenance heads at process plants", keyMessage: "Find the right spare in minutes", proof: "", ...cta("Talk to Our Team", "spares") },
];

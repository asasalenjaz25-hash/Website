// Content model for ASAS ALENJAZ TECHNICAL WORKS L.L.C
// Every fact here is sourced from "ASAS ALENJAZ PROFILE.2026.pdf".

export const company = {
  legalName: "ASAS ALENJAZ TECHNICAL WORKS L.L.C",
  shortName: "ASAS ALENJAZ",
  brand: "ASAS",
  tagline: "Exceeding expectations and delivering real value",
  established: 2016,
  city: "Dubai",
  country: "United Arab Emirates",
  address: "TADBEER Building, DEIRA, Dubai, UAE",
  email: "asasalenjaz25@gmail.com",
  projectCount: 103,
  certifications: [
    "Dubai Electricity and Water Authority (DEWA)",
    "Dubai Municipality",
    "Civil Defence",
    "Trakhees",
  ],
  contacts: [
    { name: "Engr. Hesham Mohamed", phone: "052 256 4836", tel: "+971522564836" },
    { name: "Engr. Elsayed Youssef", phone: "058 603 9101", tel: "+971586039101" },
  ],
  vision:
    "To be a leader in Fit-Out works in the local market and the customer's most preferred choice, by attaining excellence in quality and timely completed, value-added projects — continually innovating, developing and adopting state-of-the-art technology in methods and materials to enhance productivity.",
  mission:
    "To be the top-most leading company renowned for Excellence, Quality, Performance and Reliability in Fit-Out works in the local market.",
  qualityPolicy:
    "Committed to meeting customer requirements through continual improvement of its Quality Management System, sustaining organisational excellence through visionary leadership and innovative effort.",
  qualityAssurance: [
    "All contractual obligations, specifications and standards.",
    "All statutory regulations and codes of practice.",
    "Providing a well-maintained and clean environment.",
    "Continual improvement in the methods of working.",
  ],
  ehs: [
    "Incorporating EHS considerations in all business decisions.",
    "Complying with the legal requirements with respect to EHS.",
    "Conserving the environment on every site we operate.",
    "Providing a safe and healthy workplace to all employees.",
  ],
  manpower: [
    { role: "MEP Engineers", count: 2 },
    { role: "Electrical, Plumbing & HVAC Foremen", count: 2 },
    { role: "Electrical, Plumbing & HVAC Technicians", count: 12 },
    { role: "Electrical, Plumbing & HVAC Helpers", count: 7 },
    { role: "Bus (14 seats)", count: 1 },
    { role: "Light vehicle (6 seats)", count: 1 },
    { role: "Light vehicles (4 seats)", count: 3 },
  ],
} as const;

export type Vertical = {
  slug: string;
  /** Source template filename in the Repio pack. */
  template: string;
  /** Homepage variant suffix used by the template's CSS (eight, nine, ...). */
  variant: string;
  nav: string;
  title: string;
  h1: string;
  subtitle: string;
  lead: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  /** Service cards rendered into the template's service grid. */
  offerings: { title: string; body: string }[];
  /** Checklist / capability bullets. */
  bullets: string[];
  /** Project references, all real entries from the profile's project list. */
  projects: { name: string; type: string; location: string }[];
  /** Counter stats. */
  stats: { value: string; label: string }[];
  faqs: { q: string; a: string }[];
};

const P = (name: string, type: string, location: string) => ({ name, type, location });

export const verticals: Vertical[] = [
  {
    slug: "electrical-works",
    template: "index.html",
    variant: "eight",
    nav: "Electrical Works",
    title: "Electrical Works",
    h1: "DEWA-approved electrical works across Dubai",
    subtitle: "Electrical Works",
    lead: "ASAS ALENJAZ delivers complete electrical installations for fit-out and new-build projects — from DEWA submission and main distribution boards through to final fix, testing and handover.",
    metaTitle: "Electrical Works Contractor in Dubai | DEWA Approved",
    metaDescription:
      "DEWA-approved electrical contractor in Dubai. Distribution boards, containment, lighting, small power, testing and commissioning for offices, restaurants, villas and warehouses. Established 2016.",
    keywords: [
      "electrical contractor Dubai",
      "DEWA approved electrical works",
      "electrical fit out Dubai",
      "distribution board installation Dubai",
      "electrical testing and commissioning UAE",
    ],
    offerings: [
      { title: "DEWA submissions & approvals", body: "Drawings, load schedules and coordination through DEWA, Dubai Municipality and Trakhees until the connection is energised." },
      { title: "Main & sub distribution boards", body: "Supply, install, label and terminate MDBs, SMDBs and final distribution boards with full circuit schedules." },
      { title: "Containment & cabling", body: "Trunking, tray, conduit and busbar routes, with LV cabling pulled, glanded and terminated to specification." },
      { title: "Lighting & small power", body: "Luminaires, emergency lighting, switching, dimming, sockets and dedicated equipment supplies for every room type." },
      { title: "Earthing & lightning protection", body: "Earth pits, bonding and protective conductors verified by measured loop and continuity results." },
      { title: "Testing, commissioning & handover", body: "Insulation resistance, polarity, RCD and loop testing with as-built drawings and O&M documentation." },
    ],
    bullets: [
      "DEWA, Dubai Municipality, Civil Defence and Trakhees certified",
      "Dedicated MEP engineers on every project",
      "Load schedules and as-built drawings issued at handover",
      "Snag-free final fix with measured test results",
    ],
    projects: [
      P("Atlas Copco Office", "Office", "Al Musaffah, Abu Dhabi"),
      P("Bactiguard AB", "Office", "Dubai Science Park, Dubai"),
      P("MMS – Bay Square", "Office", "Business Bay, Dubai"),
      P("Moby Media FZ", "Office", "Media City, Dubai"),
      P("Home Bond", "Office", "Sheikh Zayed Road, Dubai"),
      P("Rashid Port Building Entrance", "Infrastructure", "Port Rashid, Dubai"),
    ],
    stats: [
      { value: "103", label: "Projects delivered" },
      { value: "2016", label: "Established" },
      { value: "4", label: "Authority approvals" },
      { value: "24", label: "Site personnel" },
    ],
    faqs: [
      { q: "Are you a DEWA-approved electrical contractor?", a: "Yes. ASAS ALENJAZ MEP is certified by Dubai Electricity and Water Authority (DEWA), Dubai Municipality, Civil Defence and Trakhees." },
      { q: "Do you handle the authority submissions?", a: "We prepare and submit the drawings, load schedules and inspection requests, and we attend the authority inspections through to energisation." },
      { q: "Which project types do you cover?", a: "Commercial buildings, residential buildings, villas, offices, restaurants, retail units and warehouses across Dubai and the wider UAE." },
    ],
  },
  {
    slug: "plumbing-works",
    template: "index-2.html",
    variant: "nine",
    nav: "Plumbing Works",
    title: "Plumbing Works",
    h1: "Plumbing and drainage built to pass first inspection",
    subtitle: "Plumbing Works",
    lead: "Potable water, hot water, soil, waste and vent installations executed in PPR, uPVC and copper — pressure tested, certified and handed over with as-built drawings.",
    metaTitle: "Plumbing Works Contractor in Dubai | ASAS ALENJAZ",
    metaDescription:
      "Plumbing and drainage contractor in Dubai. PPR water supply, uPVC drainage, pump sets, water heaters and sanitaryware for villas, restaurants, offices and warehouses. DEWA approved.",
    keywords: [
      "plumbing contractor Dubai",
      "PPR pipe installation Dubai",
      "drainage works Dubai",
      "sanitary installation UAE",
      "plumbing fit out contractor Dubai",
    ],
    offerings: [
      { title: "Potable & hot water networks", body: "PPR and copper distribution with insulated hot-water runs, isolation valves and balanced branches to every outlet." },
      { title: "Soil, waste & vent drainage", body: "uPVC gravity drainage set to correct fall, with floor traps, cleanouts and vent stacks to Dubai Municipality requirements." },
      { title: "Pump sets & pressure systems", body: "Booster sets, transfer pumps, pressure vessels and gauges installed, wired and commissioned to design duty." },
      { title: "Water heaters & plant", body: "Central and local water heaters, calorifiers and associated pipework, valves and safety devices." },
      { title: "Sanitaryware & fittings", body: "WCs, basins, showers, kitchen and pantry equipment connections, sealed and leak-tested." },
      { title: "Pressure testing & certification", body: "Hydrostatic tests, chlorination and flushing records issued as part of the handover pack." },
    ],
    bullets: [
      "PPR, uPVC and copper systems installed by trained technicians",
      "Hydrostatic pressure tests witnessed and recorded",
      "Drainage falls verified before closing ceilings and screeds",
      "Dubai Municipality inspection support included",
    ],
    projects: [
      P("Jeeves Laundry", "Laundry", "Index Tower, Dubai"),
      P("Jeeves Laundry", "Laundry", "Damac Upper Crest, Dubai"),
      P("Jeeves Laundry", "Laundry", "Al Barsha, Dubai"),
      P("I Cleaning", "Laundry", "Jebel Ali, Dubai"),
      P("Bella Cure Salon & Spa", "Salon & Spa", "Mirdif, Dubai"),
      P("Loofah Salon & Spa", "Salon & Spa", "Mirdif, Dubai"),
    ],
    stats: [
      { value: "103", label: "Projects delivered" },
      { value: "21", label: "Plumbing & MEP tradesmen" },
      { value: "100%", label: "Systems pressure tested" },
      { value: "2016", label: "Established" },
    ],
    faqs: [
      { q: "Do you install both water supply and drainage?", a: "Yes. We install potable and hot water distribution, soil, waste and vent drainage, pump sets and all sanitaryware as a single plumbing package." },
      { q: "How is the work certified?", a: "Every system is hydrostatically pressure tested, flushed and chlorinated where applicable, with test records and as-built drawings issued at handover." },
      { q: "Do you work on occupied buildings?", a: "Yes. A large share of our modification and service-block work is carried out in occupied villas and buildings with phased isolations." },
    ],
  },
  {
    slug: "hvac-works",
    template: "index-3.html",
    variant: "ten",
    nav: "HVAC Works",
    title: "HVAC Works",
    h1: "HVAC installation, ducting and air balancing",
    subtitle: "HVAC Works",
    lead: "Split, ducted split, FAHU and chilled-water installations with fabricated ductwork, insulation, diffusers and measured air balancing before handover.",
    metaTitle: "HVAC Contractor in Dubai | AC Installation & Ducting",
    metaDescription:
      "HVAC contractor in Dubai. Split and ducted split AC installation, duct fabrication, insulation, FAHU, exhaust systems and air balancing for restaurants, offices and warehouses.",
    keywords: [
      "HVAC contractor Dubai",
      "AC installation Dubai",
      "duct fabrication Dubai",
      "kitchen exhaust hood Dubai",
      "air balancing testing commissioning UAE",
    ],
    offerings: [
      { title: "Split & ducted split systems", body: "Indoor and outdoor units set, piped, wired, vacuumed and charged, with condensate drainage run to a safe discharge." },
      { title: "Ductwork fabrication & install", body: "GI ductwork fabricated to sizes, supported, sealed and insulated, with access doors at every damper and coil." },
      { title: "Diffusers, grilles & dampers", body: "Supply and return terminals, volume control and fire dampers installed and set to design airflow." },
      { title: "FAHU & fresh air systems", body: "Fresh air handling units, filters and duct routes providing the required outdoor air change rates." },
      { title: "Kitchen & toilet exhaust", body: "Commercial kitchen hoods, grease ducts and toilet exhaust systems for restaurant and café projects." },
      { title: "Testing, balancing & commissioning", body: "Airflow readings taken at every terminal and balanced against the design schedule, then recorded." },
    ],
    bullets: [
      "Ductwork fabricated and installed by our own technicians",
      "Airflow measured and balanced at every terminal",
      "Fire dampers coordinated with Civil Defence requirements",
      "Refrigerant pipework pressure tested and evacuated",
    ],
    projects: [
      P("Jan's Noodles Restaurant", "Restaurant", "Deira, Dubai"),
      P("Fishy Restaurant", "Restaurant", "Jumeirah, Dubai"),
      P("Red Tomato", "Restaurant", "Al Barari, Dubai"),
      P("Projecto ACAI", "Restaurant", "Silicon Oasis, Dubai"),
      P("Masaya Restaurant", "Restaurant", "Musaffah, Abu Dhabi"),
      P("Muzn Café & Restaurant", "Café & Restaurant", "34 Mall, Ajman"),
    ],
    stats: [
      { value: "103", label: "Projects delivered" },
      { value: "12", label: "HVAC & MEP technicians" },
      { value: "2", label: "MEP engineers" },
      { value: "2016", label: "Established" },
    ],
    faqs: [
      { q: "Do you fabricate your own ductwork?", a: "Yes. GI ductwork is fabricated to the approved sizes, then supported, sealed and insulated on site by our own HVAC technicians." },
      { q: "Can you handle commercial kitchen ventilation?", a: "Yes. We have delivered kitchen hood, grease duct and exhaust systems across restaurant, café and cloud-kitchen fit-outs in Dubai, Ajman and Abu Dhabi." },
      { q: "Is air balancing included?", a: "Airflow is measured at every diffuser and grille and balanced against the design schedule, with the readings issued in the handover pack." },
    ],
  },
  {
    slug: "low-current-systems",
    template: "index-5.html",
    variant: "eleven",
    nav: "Low Current Systems",
    title: "Low Current & ELV Systems",
    h1: "Low current systems, wired and commissioned",
    subtitle: "Low Current Works",
    lead: "CCTV, access control, structured cabling, intercom, public address and telecom containment installed as part of the MEP package and commissioned with the main systems.",
    metaTitle: "Low Current & ELV Systems Contractor in Dubai",
    metaDescription:
      "Low current and ELV contractor in Dubai. CCTV, access control, structured data cabling, intercom, public address and SMATV installation and commissioning for offices, retail and villas.",
    keywords: [
      "low current contractor Dubai",
      "ELV systems Dubai",
      "CCTV installation Dubai",
      "structured cabling Dubai",
      "access control installation UAE",
    ],
    offerings: [
      { title: "CCTV & surveillance", body: "Camera positions, NVR/DVR racks, monitors and storage installed, configured and handed over with a recorded live view." },
      { title: "Access control", body: "Card and code readers, maglocks, break-glass units, exit buttons and door controllers wired to the panel." },
      { title: "Structured data cabling", body: "Cat6 and fibre backbones, patch panels, racks and labelled outlets certified by link test." },
      { title: "Intercom & video door entry", body: "Audio and video entry systems for residential buildings, villas and offices." },
      { title: "Public address & background music", body: "Speaker layouts, amplifiers and zoning for restaurants, retail units and offices." },
      { title: "Telecom & SMATV containment", body: "Etisalat/du containment, TV distribution and riser provisions coordinated with the base build." },
    ],
    bullets: [
      "Containment coordinated with electrical and HVAC routes",
      "Every data outlet labelled and link tested",
      "CCTV and access control commissioned before handover",
      "Rack layouts and schematics issued as as-builts",
    ],
    projects: [
      P("Oleg Nastenko Office", "Office", "Opus, Business Bay, Dubai"),
      P("Mr. Mustafa Al Jabli Office", "Office", "Ontario, Business Bay, Dubai"),
      P("301 – Bay Square", "Office", "Business Bay, Dubai"),
      P("302 – Bay Square", "Office", "Business Bay, Dubai"),
      P("403 – Bay Square", "Office", "Business Bay, Dubai"),
      P("209 B3 Studio", "Office", "Studio City, Dubai"),
    ],
    stats: [
      { value: "103", label: "Projects delivered" },
      { value: "4", label: "Authority approvals" },
      { value: "24", label: "Site personnel" },
      { value: "2016", label: "Established" },
    ],
    faqs: [
      { q: "Is low current part of your MEP scope?", a: "Yes. Low current works are one of our four core service lines, delivered alongside electrical, plumbing and HVAC so containment and commissioning are coordinated." },
      { q: "Do you supply the equipment as well?", a: "We can supply and install, or install client-supplied equipment — both routes are covered under the same commissioning process." },
      { q: "Which systems have you delivered?", a: "CCTV, access control, structured cabling, intercom, public address and TV/telecom distribution across offices, retail units, laundries and residential buildings." },
    ],
  },
  {
    slug: "fire-fighting-systems",
    template: "index-6.html",
    variant: "two",
    nav: "Fire Fighting",
    title: "Fire Fighting Systems",
    h1: "Fire fighting systems approved by Civil Defence",
    subtitle: "Fire Fighting Works",
    lead: "Sprinkler, wet riser, fire alarm and extinguisher installations executed to the UAE Fire and Life Safety Code and signed off through Civil Defence inspection.",
    metaTitle: "Fire Fighting & Fire Alarm Contractor in Dubai",
    metaDescription:
      "Fire fighting contractor in Dubai. Sprinkler systems, wet risers, alarm valve assemblies, fire alarm and detection, extinguishers and Civil Defence approval support.",
    keywords: [
      "fire fighting contractor Dubai",
      "Civil Defence approval Dubai",
      "sprinkler installation Dubai",
      "fire alarm system Dubai",
      "wet riser installation UAE",
    ],
    offerings: [
      { title: "Sprinkler systems", body: "Pipework, hangers, heads and flexible drops installed and hydrostatically tested to the approved layout." },
      { title: "Wet risers & landing valves", body: "Riser pipework, landing valves, hose reels and cabinets positioned to the approved fire strategy." },
      { title: "Alarm valve assemblies", body: "Alarm valve sets, water motor gongs, pressure gauges and test-and-drain trim installed and proven." },
      { title: "Fire alarm & detection", body: "Detectors, sounders, break-glass units, panels and interfaces wired, addressed and cause-and-effect tested." },
      { title: "Fire dampers & sealing", body: "Duct fire dampers and penetration fire stopping coordinated with the HVAC and electrical routes." },
      { title: "Civil Defence approvals", body: "Drawing submissions, inspection requests and snag closure through to the Civil Defence completion certificate." },
    ],
    bullets: [
      "Civil Defence certified contractor",
      "Cause-and-effect matrix tested before handover",
      "Sprinkler pipework hydrostatically pressure tested",
      "Fire stopping inspected at every penetration",
    ],
    projects: [
      P("SGN Solutions FZCO", "Warehouse", "Jebel Ali, Dubai"),
      P("Aramex – HDPE Works", "Warehouse", "DIP, Dubai"),
      P("Barg Express", "Warehouse", "DIP, Dubai"),
      P("Mr. Abdulrahman Al Falasi Building G+3+R", "Building", "Al Satwa, Dubai"),
      P("Mr. Zohair Ben Redha Building G+1", "Building", "Al Souk Al Kabeer, Dubai"),
      P("Diamond Plaza Building", "Modification", "Sharjah"),
    ],
    stats: [
      { value: "103", label: "Projects delivered" },
      { value: "4", label: "Authority approvals" },
      { value: "2016", label: "Established" },
      { value: "24", label: "Site personnel" },
    ],
    faqs: [
      { q: "Are you Civil Defence approved?", a: "Yes. ASAS ALENJAZ is certified with Civil Defence, alongside DEWA, Dubai Municipality and Trakhees." },
      { q: "Do you handle the Civil Defence submission?", a: "We prepare the drawings, raise the inspection requests, attend the inspection and close the snags through to the completion certificate." },
      { q: "Can you work on existing systems?", a: "Yes. Modification, extension and re-certification of existing sprinkler and alarm systems is a regular part of our fit-out work." },
    ],
  },
  {
    slug: "joinery-interior-fit-out",
    template: "index-7.html",
    variant: "three",
    nav: "Joinery",
    title: "Joinery & Interior Fit-Out",
    h1: "Bespoke joinery and interior finishes",
    subtitle: "Joinery Works",
    lead: "Reception counters, display units, wall panelling, ceilings and partitions manufactured and installed to drawing, with the MEP services built in rather than bolted on.",
    metaTitle: "Joinery & Interior Fit-Out Contractor in Dubai",
    metaDescription:
      "Joinery and interior fit-out contractor in Dubai. Bespoke reception counters, display joinery, wall panelling, gypsum ceilings, partitions and flooring for retail, offices and restaurants.",
    keywords: [
      "joinery contractor Dubai",
      "interior fit out Dubai",
      "bespoke reception counter Dubai",
      "gypsum ceiling contractor Dubai",
      "shop fit out Dubai",
    ],
    offerings: [
      { title: "Bespoke reception counters", body: "Faceted veneer, solid-surface and upholstered counters with integrated lighting and cable management." },
      { title: "Retail display joinery", body: "Gondolas, wall bays, étagères and cash counters built to the brand's shopfitting standard." },
      { title: "Wall panelling & cladding", body: "Timber slat, veneer, laminate and decorative panel systems fixed to prepared substrates." },
      { title: "Gypsum ceilings & bulkheads", body: "Suspended ceilings, bulkheads, coves and shadow gaps set out around the services and light fittings." },
      { title: "Partitions & glazing", body: "Blockwork, drywall and frameless glass partitions with doors, ironmongery and floor springs." },
      { title: "Flooring & finishes", body: "Tiling, vinyl and engineered timber flooring, skirtings, painting and final decoration." },
    ],
    bullets: [
      "Joinery, civil and MEP delivered under one contract",
      "Shop drawings issued and approved before manufacture",
      "Ceiling and bulkhead set-out coordinated with services",
      "Snag list closed before handover",
    ],
    projects: [
      P("Sarigianni Fur Fashion", "Retail Shop", "Dubai"),
      P("Torino", "Shop", "Al Warqa Mall, Dubai"),
      P("Torino", "Shop", "Aswaq Al Mizhar, Dubai"),
      P("Emarat Optics", "Shop", "Deira, Dubai"),
      P("Crystal", "Shop", "Al Barsha Mall, Dubai"),
      P("Fiore Glasses Kiosk", "Kiosk", "Dubai Outlet Mall"),
    ],
    stats: [
      { value: "103", label: "Projects delivered" },
      { value: "9", label: "Years in fit-out" },
      { value: "4", label: "Authority approvals" },
      { value: "2016", label: "Established" },
    ],
    faqs: [
      { q: "Do you cover civil and joinery as well as MEP?", a: "Yes. Our fit-out scope includes civil, joinery, electrical, HVAC, plumbing, fire fighting and low current systems." },
      { q: "Is joinery manufactured to drawing?", a: "Shop drawings are issued for approval before manufacture, so the installed joinery matches the designer's intent and the site dimensions." },
      { q: "Which retail brands have you fitted out?", a: "Retail work includes Sarigianni Fur Fashion, Torino, Emarat Optics, Crystal, Desco Printing and the Fiore Glasses kiosk at Dubai Outlet Mall." },
    ],
  },
  {
    slug: "civil-works-modifications",
    template: "index-8.html",
    variant: "four",
    nav: "Civil & Modifications",
    title: "Civil Works & Modifications",
    h1: "Civil works, modifications and service blocks",
    subtitle: "Civil Works",
    lead: "Structural modifications, service blocks and villa extensions delivered with the permits in place — over forty modification and service-block projects completed across Dubai and Sharjah.",
    metaTitle: "Civil Works & Building Modification Contractor in Dubai",
    metaDescription:
      "Civil works and modification contractor in Dubai. Villa service blocks, building modifications, extensions, blockwork, plastering and finishing with Dubai Municipality approvals.",
    keywords: [
      "civil works contractor Dubai",
      "villa modification Dubai",
      "service block construction Dubai",
      "building modification approval Dubai",
      "villa extension contractor UAE",
    ],
    offerings: [
      { title: "Villa service blocks", body: "Complete service blocks built, serviced and finished — more than twenty delivered across Oud Al Muteena, Al Satwa and Al Rashidiya." },
      { title: "Building modifications", body: "Layout changes, opening formation, structural alterations and re-servicing of occupied buildings and apartments." },
      { title: "Blockwork & plastering", body: "Blockwork, rendering, screeds and making good ahead of the finishing trades." },
      { title: "Waterproofing & tiling", body: "Wet-area waterproofing, flood testing, screeds and tiling to floors and walls." },
      { title: "Painting & final finishes", body: "Preparation, filling, priming and final decoration to all internal and external surfaces." },
      { title: "Authority permits", body: "Dubai Municipality and Trakhees permit applications, inspections and completion certificates." },
    ],
    bullets: [
      "Over 40 modification and service-block projects completed",
      "Dubai Municipality and Trakhees approvals handled in-house",
      "Works phased around occupied villas and buildings",
      "Waterproofing flood tested before tiling",
    ],
    projects: [
      P("Villa Mr. Marwan Al Falasi G+1+SB", "Residential Villa", "Nad Al Sheba 2nd, Dubai"),
      P("Villa Mr. Mohammad Ben Hammad G+1+SB+M", "Residential Villa", "Al Khawaneej 1st, Dubai"),
      P("Villa Kaltham Ibrahim Hassan", "Service Block", "Oud Al Muteena, Dubai"),
      P("Azizi – Plaza", "Modification", "Al Furjan, Dubai"),
      P("Oceana", "Modification", "Palm Jumeirah, Dubai"),
      P("Villa Ms. Michelle Caroline G+1", "Residential Villa", "Palm Jumeirah, Dubai"),
    ],
    stats: [
      { value: "103", label: "Projects delivered" },
      { value: "40+", label: "Modifications & service blocks" },
      { value: "4", label: "Authority approvals" },
      { value: "2016", label: "Established" },
    ],
    faqs: [
      { q: "Do you obtain the modification permits?", a: "Yes. We prepare and submit the drawings to Dubai Municipality or Trakhees, attend inspections and close out the completion certificate." },
      { q: "Can you build a villa service block?", a: "Service blocks are one of our most repeated scopes — more than twenty completed, mainly in Oud Al Muteena, Al Satwa and Al Rashidiya." },
      { q: "Do you work in Sharjah and Ajman too?", a: "Yes. Completed projects include Diamond Plaza in Sharjah, a G+1 villa in Al Jurina, Sharjah, and retail and café works in Ajman." },
    ],
  },
  {
    slug: "restaurant-cafe-fit-out",
    template: "index-9.html",
    variant: "five",
    nav: "Restaurant Fit-Out",
    title: "Restaurant & Café Fit-Out",
    h1: "Restaurant and café fit-out, permit to opening",
    subtitle: "Restaurant & Café Fit-Out",
    lead: "Kitchen ventilation, grease traps, food-safe finishes and front-of-house joinery delivered as one package, with Dubai Municipality food-safety and Civil Defence approvals closed out.",
    metaTitle: "Restaurant & Café Fit-Out Contractor in Dubai",
    metaDescription:
      "Restaurant and café fit-out contractor in Dubai. Kitchen exhaust hoods, grease traps, food-safe finishes, joinery and MEP with Dubai Municipality and Civil Defence approvals.",
    keywords: [
      "restaurant fit out Dubai",
      "cafe fit out contractor Dubai",
      "commercial kitchen ventilation Dubai",
      "grease trap installation Dubai",
      "food safety approval fit out Dubai",
    ],
    offerings: [
      { title: "Commercial kitchen ventilation", body: "Extract hoods, grease ducts, make-up air and fan sets sized and balanced for the kitchen equipment schedule." },
      { title: "Grease traps & drainage", body: "Grease interceptors, floor gullies and kitchen drainage installed to Dubai Municipality food-safety requirements." },
      { title: "Food-safe finishes", body: "Coved skirtings, washable wall systems, stainless splashbacks and slip-resistant flooring." },
      { title: "Front-of-house joinery", body: "Counters, bars, display units, banquette seating and feature wall cladding." },
      { title: "Kitchen & bar MEP", body: "Dedicated power, water, gas containment and drainage to every item of catering equipment." },
      { title: "Approvals & opening support", body: "Food-safety and Civil Defence submissions, inspections and snag closure ahead of trading." },
    ],
    bullets: [
      "Restaurant and café projects across Dubai, Ajman and Abu Dhabi",
      "Kitchen extract balanced against the equipment schedule",
      "Food-safety inspection support included",
      "Phased programmes to hit the opening date",
    ],
    projects: [
      P("Jan's Noodles Restaurant", "Restaurant", "Deira, Dubai"),
      P("Fishy Restaurant", "Restaurant", "Jumeirah, Dubai"),
      P("Red Tomato", "Restaurant", "Al Barari, Dubai"),
      P("Hotdog Garage", "Café", "Al Awir, Dubai"),
      P("Pop JI", "Café", "Al Nahda Metro Street, Dubai"),
      P("Damac Executive Heights Café & Lounge", "Café & Lounge", "Barsha Heights, Dubai"),
    ],
    stats: [
      { value: "12+", label: "Restaurants & cafés" },
      { value: "103", label: "Projects delivered" },
      { value: "4", label: "Authority approvals" },
      { value: "2016", label: "Established" },
    ],
    faqs: [
      { q: "Can you deliver a restaurant as a single package?", a: "Yes. Civil, joinery, electrical, HVAC, plumbing, fire fighting and low current are all in-house, so one contract covers the whole fit-out." },
      { q: "Do you handle food-safety approval?", a: "We prepare the layouts and details required for Dubai Municipality food-safety review and attend the inspections through to approval." },
      { q: "How do you protect the opening date?", a: "Long-lead items — hoods, fans, grease traps and joinery — are ordered against an approved schedule at the start of the programme." },
    ],
  },
  {
    slug: "ev-charger-installation",
    template: "index-10.html",
    variant: "six",
    nav: "EV Chargers",
    title: "EV Car Charger Installation",
    h1: "EV charger installation for communities and villas",
    subtitle: "EV Charger Installation",
    lead: "DEWA EV Green Charger and private wallbox installations completed across Akoya Oxygen, Dubai Hills, The Sustainable City and private villas — load checked, cabled and commissioned.",
    metaTitle: "EV Charger Installation in Dubai | DEWA Approved",
    metaDescription:
      "EV car charger installation in Dubai. DEWA-approved wallbox and community charger installation, load assessment, cabling and commissioning for villas and residential communities.",
    keywords: [
      "EV charger installation Dubai",
      "DEWA EV green charger",
      "car charger installation villa Dubai",
      "electric vehicle charger contractor UAE",
      "wallbox installation Dubai",
    ],
    offerings: [
      { title: "Load assessment & DEWA", body: "Existing supply checked against the charger rating, with the DEWA application and approval handled for you." },
      { title: "Wallbox installation", body: "Single and three-phase wallboxes mounted, cabled, protected by dedicated RCBO and commissioned." },
      { title: "Community & car park chargers", body: "Multi-bay installations with containment, sub-metering and cable routes coordinated with the community." },
      { title: "Dedicated circuits & protection", body: "New circuits from the distribution board with type-A/B RCD protection and correct cable sizing." },
      { title: "Containment & trenching", body: "Surface and buried routes, ducting and reinstatement between the board and the parking bay." },
      { title: "Testing & handover", body: "Insulation, loop and RCD tests, a live charge session and the certificate issued on completion." },
    ],
    bullets: [
      "DEWA-approved electrical contractor",
      "Installations completed in Akoya Oxygen, Dubai Hills and Sustainable City",
      "Dedicated protected circuit for every charge point",
      "Commissioned with a live charging test",
    ],
    projects: [
      P("Akoya Oxygen", "Car Charger", "Akoya, Dubai"),
      P("Dubai Hills", "Car Charger", "Dubai Hills, Dubai"),
      P("The Sustainable City", "Car Charger", "Dubai"),
      P("Villa Mr. Ahmed Al Falasi", "Car Charger", "Al Rashidiya, Dubai"),
      P("Master Polish Garage", "Garage", "Ajman"),
      P("Daily Taste Market", "Market", "DIP, Dubai"),
    ],
    stats: [
      { value: "4", label: "EV charger communities" },
      { value: "103", label: "Projects delivered" },
      { value: "2016", label: "Established" },
      { value: "24", label: "Site personnel" },
    ],
    faqs: [
      { q: "Do I need DEWA approval for a home EV charger?", a: "Yes, and we handle it. The supply capacity is checked first, then the application is submitted and the installation is certified on completion." },
      { q: "Can you install in a shared community car park?", a: "Yes. We have completed multi-bay installations in Akoya Oxygen, Dubai Hills and The Sustainable City, including containment and sub-metering." },
      { q: "Which chargers can you install?", a: "Single and three-phase wallboxes from any major manufacturer, plus DEWA EV Green Charger connections." },
    ],
  },
  {
    slug: "warehouse-industrial-fit-out",
    template: "index-11.html",
    variant: "seven",
    nav: "Warehouse Fit-Out",
    title: "Warehouse & Industrial Fit-Out",
    h1: "Warehouse and industrial fit-out in Dubai's free zones",
    subtitle: "Warehouse & Industrial",
    lead: "High-bay lighting, power distribution, ventilation and sprinkler coverage for warehouses and light-industrial units in Jebel Ali, DIP and across Dubai's free zones.",
    metaTitle: "Warehouse Fit-Out Contractor in Dubai | Jebel Ali & DIP",
    metaDescription:
      "Warehouse and industrial fit-out contractor in Dubai. High-bay lighting, power distribution, ventilation, sprinklers and office mezzanines in Jebel Ali, DIP and Trakhees zones.",
    keywords: [
      "warehouse fit out Dubai",
      "industrial fit out Jebel Ali",
      "high bay lighting installation Dubai",
      "Trakhees approved contractor Dubai",
      "warehouse office mezzanine Dubai",
    ],
    offerings: [
      { title: "High-bay & task lighting", body: "LED high-bay, linear and emergency lighting laid out to the required lux levels for racking and picking aisles." },
      { title: "Power distribution", body: "Sub-boards, busbar and socket distribution for machinery, compressors, chargers and dock equipment." },
      { title: "Ventilation & extract", body: "Roof and wall-mounted ventilation, extract fans and make-up air for warehouse and production areas." },
      { title: "Sprinkler coverage", body: "Sprinkler extension and modification to match new racking layouts and storage classification." },
      { title: "Office & pantry mezzanines", body: "Fitted-out offices, pantries and toilets within the warehouse envelope, fully serviced." },
      { title: "Trakhees & free-zone approvals", body: "Submissions, inspections and completion certificates through Trakhees and the relevant free-zone authority." },
    ],
    bullets: [
      "Trakhees certified contractor",
      "Completed warehouse projects in Jebel Ali and DIP",
      "Sprinkler layouts revised to suit new racking",
      "Works sequenced around live operations",
    ],
    projects: [
      P("SGN Solutions FZCO", "Warehouse", "Jebel Ali, Dubai"),
      P("Aramex – HDPE Works", "Warehouse", "DIP, Dubai"),
      P("Barg Express", "Warehouse", "DIP, Dubai"),
      P("I Cleaning", "Laundry", "Jebel Ali, Dubai"),
      P("Al Dana Dental Clinic", "Clinic", "Jebel Ali, Dubai"),
      P("Desco Printing", "Shop", "Expo Metro Street, Dubai"),
    ],
    stats: [
      { value: "103", label: "Projects delivered" },
      { value: "4", label: "Authority approvals" },
      { value: "24", label: "Site personnel" },
      { value: "2016", label: "Established" },
    ],
    faqs: [
      { q: "Are you approved for free-zone warehouse work?", a: "Yes. We are certified with Trakhees as well as DEWA, Dubai Municipality and Civil Defence, covering Jebel Ali and other free-zone jurisdictions." },
      { q: "Can you work in an operating warehouse?", a: "Yes. Works are sequenced and isolated zone by zone so storage and dispatch keep running." },
      { q: "Do you modify sprinklers for new racking?", a: "Sprinkler layouts are revised and re-tested to match the new racking height and storage classification, then re-approved by Civil Defence." },
    ],
  },
  {
    slug: "villa-residential-fit-out",
    template: "index-4.html",
    variant: "one",
    nav: "Villa & Residential",
    title: "Villa & Residential Fit-Out",
    h1: "Villa construction, extension and full re-servicing",
    subtitle: "Villa & Residential",
    lead: "G+1, G+1+SB and G+1+SB+M villas built, extended and fully serviced across Al Khawaneej, Nad Al Sheba, Al Barsha, Palm Jumeirah and Oud Al Muteena — over twenty residential villas completed.",
    metaTitle: "Villa & Residential Fit-Out Contractor in Dubai",
    metaDescription:
      "Villa contractor in Dubai. G+1 and G+1+SB villa construction, extensions, service blocks and complete electrical, plumbing and HVAC re-servicing with Dubai Municipality approvals.",
    keywords: [
      "villa contractor Dubai",
      "villa extension Dubai",
      "residential fit out Dubai",
      "villa MEP contractor Dubai",
      "G+1 villa construction Dubai",
    ],
    offerings: [
      { title: "Villa construction", body: "G+1, G+1+SB and G+1+SB+M villas built from substructure to final finishes with all trades in-house." },
      { title: "Extensions & service blocks", body: "Additional rooms, majlis, service blocks and staff accommodation built and connected to the main villa services." },
      { title: "Complete villa MEP", body: "Electrical, plumbing, HVAC and low current installed as one coordinated package, not separate subcontracts." },
      { title: "Kitchens & bathrooms", body: "Wet-area waterproofing, tiling, sanitaryware, joinery and appliance connections." },
      { title: "External works", body: "Boundary walls, driveways, landscaping services, external lighting and EV charge points." },
      { title: "Municipality approvals", body: "Drawing submission, permit issue, inspections and the completion certificate handled end to end." },
    ],
    bullets: [
      "Over 20 residential villas completed across Dubai and Sharjah",
      "Civil, joinery and MEP delivered under one contract",
      "Dubai Municipality permits and inspections handled in-house",
      "Wet areas waterproofed and flood tested before tiling",
    ],
    projects: [
      P("Villa Mr. Marwan Al Falasi G+1+SB", "Residential Villa", "Nad Al Sheba 2nd, Dubai"),
      P("Villa Mr. Zohair Ben Redha G+1+SB+M", "Residential Villa", "Al Barsha, Dubai"),
      P("Villa Mr. Ahmad Lootah G+1+SB", "Residential Villa", "Nad Al Sheba 4th, Dubai"),
      P("Villa Mr. Hammad Al Jafely G+1", "Residential Villa", "Jumeirah Golf Estates, Dubai"),
      P("Villa Sultan Abdulaziz G+1", "Residential Villa", "Al Jurina, Sharjah"),
      P("901 Mina Azizi Penthouse", "Penthouse", "Palm Jumeirah, Dubai"),
    ],
    stats: [
      { value: "20+", label: "Residential villas" },
      { value: "103", label: "Projects delivered" },
      { value: "4", label: "Authority approvals" },
      { value: "2016", label: "Established" },
    ],
    faqs: [
      { q: "Do you build villas from scratch?", a: "Yes. We have delivered G+1, G+1+SB and G+1+SB+M villas, plus penthouse and apartment fit-outs, with civil, joinery and MEP all in-house." },
      { q: "Can you extend an occupied villa?", a: "Yes. Extensions, service blocks and modifications are phased with temporary isolations so the family can remain in the villa." },
      { q: "Who handles the permits?", a: "We do. Drawing submission, permit issue, staged inspections and the completion certificate are all managed by our engineers." },
    ],
  },
];

export const verticalsBySlug = Object.fromEntries(verticals.map((v) => [v.slug, v]));

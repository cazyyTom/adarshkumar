/* ==========================================================================
   Content for the three ribbon sections. Edit only this file to fill them.

   src   path to a photo (.jpg .png .webp) or video (.mp4 .webm) in the assets
         folder, e.g. 'assets/Work_Experience/intern-robot-arm.mp4'.
         Leave '' to show an empty numbered frame.
   title shown in the pill when someone hovers the card in the final grid.
   href  optional link opened when the card is clicked in the grid.

   The first 6 items land in the 3×2 grid; items 7 and 8 only fly past in the
   ribbon. Videos are muted, looped and play only while their card is on screen.
   ========================================================================== */

/* Work experience: each card opens a details view (js/experience-detail.js).
   id        short name used in the link, e.g. #experience/knox
   src       card cover photo or video ('' = dark card with the name only)
   org       one line under the title
   period    dates shown next to it
   summary   short paragraphs
   timeline  optional roles, oldest first
   highlights        optional short list (results, what you did); highlightsTitle names it
   feature           optional callout: { eyebrow, title, text: [paragraphs] }
   tags              optional tools/methods shown as small tags under the title
   links             optional [{ label, href }], opened in a new tab (site, Instagram…)
   media     photos/videos shown in the details view. Videos play muted on a loop.
             Leave src '' to show an empty "coming soon" frame.
               w, h     the file's pixel size, so the frame keeps its shape
                        (landscape and portrait clips are laid out to fit)
               poster   still shown while a video loads
               alt      what it shows, for screen readers
               caption  optional text printed over the bottom of the frame */
export const WORK = [
  {
    id: 'knox',
    title: 'Team Knox',
    src: 'assets/Work_Experience/knox/cover.jpg',
    org: 'ATV team · IIT Roorkee',
    period: '2023 — Present',
    summary: [
      'Team Knox designs, manufactures and races an all-terrain vehicle at eBAJA every year. The work is split across six sub-departments, from braking and steering to powertrain.',
      'I have grown with the team from first-year volunteer to Manufacturing Head. Our run at eBAJA 2026 in Indore ended early after a component failure, and those lessons went straight into this year\'s build.',
    ],
    timeline: [
      { when: '1st year', role: 'Volunteer', text: 'Learned how the club designs, builds and tests a vehicle.' },
      { when: '2nd year', role: 'Executive, Braking', text: 'Worked in the braking department, the start of the dual-circuit braking system (see ATV Braking in Projects).' },
      { when: '3rd year', role: 'Joint Secretary', text: 'Recruited and trained a new team, built a new vehicle from scratch within budget, managed inventory and prepared the team for eBAJA 2026.' },
      { when: '4th year', role: 'Manufacturing Head', text: 'Lead fabrication, machining, welding and assembly of the whole ATV, coordinating 50+ members across 6 sub-departments and guiding juniors.' },
    ],
    links: [
      { label: 'Website', href: 'https://knox.iitr.ac.in/' },
      { label: 'Instagram', href: 'https://www.instagram.com/teamknox.iitr/' },
    ],
    media: [
      { src: 'assets/Work_Experience/knox/clip-01.mp4', poster: 'assets/Work_Experience/knox/clip-01.jpg', w: 1280, h: 720, alt: 'Team Knox ATV driving on campus at night' },
      { src: 'assets/Work_Experience/knox/clip-02.mp4', poster: 'assets/Work_Experience/knox/clip-02.jpg', w: 720, h: 1280, alt: 'Team Knox ATV driving on campus at night' },
      { src: 'assets/Work_Experience/knox/clip-03.mp4', poster: 'assets/Work_Experience/knox/clip-03.jpg', w: 1280, h: 720, alt: 'Team Knox ATV driving on campus at night' },
    ],
  },
  {
    id: 'robocon',
    title: 'Team Robocon IITR',
    src: 'assets/Work_Experience/robocon/cover.jpg',
    org: 'Robotics team · IIT Roorkee',
    period: '2023 — Present',
    summary: [
      'Team Robocon IITR designs and builds robots and rovers for international competitions. My first project, a self-balancing two-wheel robot, was built here, and the lab, with all its machines and equipment, is what got me hooked.',
      'I work mainly on the 6-DOF robotic arm and the Mars rover chassis and wheel frame, from CAD through fabrication, assembly and testing. Alongside the builds, the team runs intro talks, takes part in Srishti and pulls all-nighters to get robots finished.',
    ],
    timeline: [
      { when: '1st year', role: 'Volunteer', text: 'Learned how robots are designed, built and tested, starting with a self-balancing two-wheel robot.' },
      { when: '2nd year onward', role: 'Team Member', text: 'Worked on the robotic arm and the rover chassis and wheel frame, and helped fabricate and assemble rover components.' },
    ],
    highlightsTitle: 'Results',
    highlights: [
      '10th globally at the International Rover Challenge (IRC) 2025',
      '5th globally on our debut at the International Space Drone Challenge (ISDC) 2025',
    ],
    links: [
      { label: 'Website', href: 'https://teamrobocon.iitr.ac.in/' },
      { label: 'Instagram', href: 'https://www.instagram.com/roboconiitr/' },
    ],
    media: [
      { src: 'assets/Work_Experience/robocon/clip-01.mp4', poster: 'assets/Work_Experience/robocon/clip-01.jpg', w: 464, h: 832, alt: 'Team Robocon IITR robot on a test run' },
      { src: 'assets/Work_Experience/robocon/photo-01.jpg', w: 642, h: 681, alt: 'Robotic arm built by Team Robocon IITR' },
      { src: 'assets/Work_Experience/robocon/photo-02.jpg', w: 1280, h: 853, alt: 'Team Robocon IITR robot at a presentation' },
    ],
  },
  {
    id: 'sph-aviation',
    title: 'SPH Aviation',
    src: 'assets/Work_Experience/sph-aviation/cover-01.jpg',
    org: 'R&D Intern · Gurugram',
    period: 'June — August 2026',
    summary: [
      'A two-month, on-site summer internship at SPH Aviation\'s office in Gurugram, which I found off campus. I worked on agricultural drones, from airframe design in SolidWorks to assembling complete UAVs.',
      'It was also my first real look at how a company runs: how work is planned and shared, how employees work day to day, and the culture behind it.',
    ],
    highlightsTitle: 'What I did',
    highlights: [
      'Designed and analysed an agricultural UAV airframe in SolidWorks, balancing strength, weight and performance.',
      'Designed 4+ iterations of an iris-based drone-arm connector to make assembly and disassembly more reliable.',
      'Assembled and integrated 5+ UAV platforms, checking fitment and function across their key subsystems.',
      '3D-printed 7+ types of components for prototyping, fitment checks and drone assemblies.',
    ],
    feature: {
      eyebrow: 'National Drone Summit · 4 July 2026 · The Leela Palace',
      title: 'A long conversation with Miko AI',
      text: [
        'During the internship I attended the National Drone Summit, where I got to talk with people from many companies.',
        'The longest of those conversations was with Miko AI, which makes AI robot toys for children. We went deep into the product: how long a toy like this stays in use, how it is marketed, how to keep a child from getting bored as they grow older, how it is manufactured, and which components go inside it.',
      ],
    },
    media: [
      { src: 'assets/Work_Experience/sph-aviation/photo-01.jpg', w: 1600, h: 1200, alt: 'Agricultural drone frame during assembly' },
      { src: 'assets/Work_Experience/sph-aviation/photo-02.jpg', w: 1200, h: 1600, alt: 'Drone frame and wiring from above' },
      { src: 'assets/Work_Experience/sph-aviation/photo-03.jpg', w: 1200, h: 1600, alt: 'Drone electronics being wired up' },
      { src: 'assets/Work_Experience/sph-aviation/photo-04.jpg', w: 1200, h: 1600, alt: 'Drone flight controller and wiring' },
      { src: 'assets/Work_Experience/sph-aviation/photo-05.jpg', w: 1200, h: 1600, alt: 'Working on a drone during assembly' },
      { src: 'assets/Work_Experience/sph-aviation/photo-06.jpg', w: 1200, h: 1600, alt: 'Drones and parts on the lab bench' },
      { src: 'assets/Work_Experience/sph-aviation/photo-07.jpg', w: 1600, h: 1200, alt: 'Drones in the SPH Aviation lab' },
    ],
  },
  {
    id: 'hec',
    title: 'Team HEC',
    src: 'assets/Work_Experience/hec/cover.jpg',
    org: 'Himalayan Explorers\' Club · IIT Roorkee',
    period: '2024 — Present',
    summary: [
      'The Himalayan Explorers\' Club organises treks, paragliding, skating, rafting and other outdoor activities across Uttarakhand and Himachal Pradesh.',
      'I have led three treks and been part of the management team on 12+ more. HEC is where I learned to lead: managing groups on the trail, planning logistics and routes, and handling risk.',
    ],
    timeline: [
      { when: '2nd year', role: 'Executive', text: '' },
      { when: '3rd year', role: 'Joint Secretary', text: '' },
      { when: '4th year', role: 'Deputy Secretary', text: 'Lead on-ground trek operations (teams, schedules, routes, checkpoints) and manage the club\'s inventory and equipment.' },
    ],
    highlightsTitle: 'On the trail',
    highlights: [
      'Trek leader: Valley of Flowers & Hemkund Sahib, Kedarkantha, and Shargarh & Thini Top',
      'Management team for 12+ treks and outdoor activities',
    ],
    links: [
      { label: 'Website', href: 'https://www.iitr.ac.in/hec/' },
      { label: 'Instagram', href: 'https://www.instagram.com/hec_iit_roorkee/' },
    ],
    media: [], // add trek photos here, like the other entries
  },
  {
    id: 'uba',
    title: 'UBA',
    src: 'assets/Work_Experience/uba/cover-logo.jpg',
    org: 'Unnat Bharat Abhiyan · IIT Roorkee',
    period: '2024 — 2026',
    summary: [
      'Unnat Bharat Abhiyan works on rural development in the five villages it has adopted, through three verticals: self-help groups, education and agriculture. Its initiatives teach villagers skills that earn an income, such as making Holi colours, candles and crochet.',
      'As village coordinator for Rithaura Grunt, I visited homes to understand the village\'s needs and led a team of 20+ people to run initiatives on the ground.',
    ],
    timeline: [
      { when: '1st year', role: 'Volunteer', text: '' },
      { when: '2nd year', role: 'Executive', text: '' },
      { when: '3rd year', role: 'Village Coordinator', text: 'Led 20+ members across 15+ initiatives in Rithaura Grunt, including 5+ livelihood programmes.' },
    ],
    links: [
      { label: 'Website', href: 'https://uba.iitr.ac.in/' },
      { label: 'Instagram', href: 'https://www.instagram.com/uba.iitr/' },
    ],
    media: [
      { src: 'assets/Work_Experience/uba/photo-01.jpg', w: 568, h: 404, alt: 'Handmade crochet keychains' },
      { src: 'assets/Work_Experience/uba/photo-02.jpg', w: 1600, h: 1067, alt: 'Handmade candles and products on a stall' },
      { src: 'assets/Work_Experience/uba/photo-03.jpg', w: 1600, h: 1067, alt: 'A handmade candle in a glass' },
      { src: 'assets/Work_Experience/uba/photo-04.jpg', w: 1600, h: 1067, alt: 'Handmade candles in glasses' },
    ],
  },
];

/* Projects: same fields as WORK above; each card opens a details view (#project/<id>). */
export const PROJECTS = [
  {
    id: 'robotic-arm',
    title: '6-DOF Robotic Arm',
    src: 'assets/Projects/robotic-arm/cover.jpg',
    org: 'Team Robocon IITR',
    period: 'August 2025 — January 2026',
    summary: [
      'A 6-DOF robotic arm for precise motion control and object manipulation, built around a cycloidal drive.',
      'I took it from CAD to a working prototype. Most of the effort went into the joints: tightening tolerances, aligning each axis and cutting backlash until the arm moved accurately and repeatably.',
    ],
    highlightsTitle: 'What I did',
    highlights: [
      'Designed the arm and its cycloidal drive in SolidWorks for precise motion control.',
      'Fabricated and assembled the prototype from 3D-printed parts, refining joint tolerances for a reliable mechanical fit.',
      'Optimised joint alignment and reduced backlash to improve accuracy, stability and repeatability.',
    ],
    tags: ['SolidWorks', 'Cycloidal drive', '3D printing'],
    media: [
      { src: 'assets/Projects/robotic-arm/photo-01.jpg', w: 642, h: 681, alt: 'The 6-DOF robotic arm, built' },
      { src: 'assets/Projects/robotic-arm/render-01.jpg', w: 877, h: 768, alt: 'CAD model of the full arm' },
      { src: 'assets/Projects/robotic-arm/render-02.jpg', w: 1102, h: 711, alt: 'Exploded view of a joint' },
      { src: 'assets/Projects/robotic-arm/render-03.jpg', w: 543, h: 590, alt: 'Bevel-gear wrist joint, CAD' },
      { src: 'assets/Projects/robotic-arm/render-04.jpg', w: 795, h: 697, alt: 'Gripper and gear train, CAD' },
    ],
  },
  {
    id: 'chassis',
    title: 'Chassis & Wheel Frame',
    src: 'assets/Projects/chassis/cover.jpg',
    org: 'Team Robocon IITR · International Rover Challenge',
    period: 'March 2024 — January 2025',
    summary: [
      'The chassis and wheel frame of a Mars rover built by Team Robocon IITR for the International Rover Challenge (IRC). The goal was a frame light enough to save mass but stiff enough to carry the rover over rough ground.',
      'The team went on to rank 10th globally at IRC 2025.',
    ],
    highlightsTitle: 'What I did',
    highlights: [
      'Designed the chassis and wheel frame in SolidWorks, focusing on structural stability and low weight.',
      'Balanced low mass against stiffness in the chassis geometry while keeping it compatible with the wheel-frame assembly.',
      '3D-printed and assembled the parts into a working Mars rover prototype with proper fitment.',
    ],
    tags: ['SolidWorks', '3D printing', 'Mars rover'],
    media: [
      { src: 'assets/Projects/chassis/photo-01.jpg', w: 1280, h: 853, alt: 'The robot chassis on its wheels' },
      { src: 'assets/Projects/chassis/render-01.jpg', w: 1041, h: 802, alt: 'CAD model of the chassis and wheel frame' },
      { src: 'assets/Projects/chassis/render-02.jpg', w: 1075, h: 496, alt: 'Exploded view of the wheel, CAD' },
    ],
  },
  {
    id: 'atv-braking',
    title: 'ATV Braking',
    src: 'assets/Projects/atv-braking/cover.jpg',
    org: 'Team Knox · SAE eBAJA',
    period: 'June 2025 — January 2026',
    summary: [
      'A front-rear split, dual-circuit braking system for Team Knox\'s all-terrain vehicle, designed and fabricated for SAE eBAJA.',
      'In track trials it locked all four wheels at speeds above 40 km/h, confirming the system could stop the vehicle hard and evenly.',
    ],
    highlightsTitle: 'What I did',
    highlights: [
      'Designed a dual-circuit system with separate front and rear circuits, so one failure cannot take out all the brakes.',
      'Selected 8+ brake components and analysed brake bias to balance front and rear braking.',
      'Checked the brake disc in ANSYS for structural deformation and heat.',
      'Fabricated and fitted the system, then proved it on track: four-wheel lock above 40 km/h.',
    ],
    tags: ['SolidWorks', 'ANSYS', 'Brake bias', 'Dual-circuit hydraulics'],
    media: [
      { src: 'assets/Projects/atv-braking/image-01.jpg', w: 862, h: 752, alt: 'Brake disc design, front view' },
      { src: 'assets/Projects/atv-braking/image-02.jpg', w: 757, h: 445, alt: 'Ansys static structural result for the brake disc: total deformation' },
      { src: 'assets/Projects/atv-braking/image-03.jpg', w: 790, h: 465, alt: 'Ansys steady-state thermal result for the brake disc: temperature' },
      { src: 'assets/Projects/atv-braking/image-04.jpg', w: 481, h: 636, alt: 'Brake disc, angled view' },
      { src: 'assets/Projects/atv-braking/image-05.jpg', w: 565, h: 463, alt: 'Brake pedal assembly with twin master cylinders, CAD' },
      { src: 'assets/Projects/atv-braking/image-06.jpg', w: 835, h: 607, alt: 'Balance bar and pedal pivot, CAD' },
      { src: 'assets/Projects/atv-braking/image-07.jpg', w: 1012, h: 568, alt: 'Balance bar assembly, side view' },
      { src: 'assets/Projects/atv-braking/image-08.jpg', w: 682, h: 631, alt: 'Master cylinder, CAD' },
      { src: 'assets/Projects/atv-braking/image-09.jpg', w: 300, h: 555, alt: 'Brake pedal, CAD' },
    ],
  },
  {
    id: 'washing-machine',
    title: 'Portable Washing Machine',
    src: 'assets/Projects/washing-machine/cover.jpg',
    org: 'Mechanical & Industrial Engineering Dept. · IIT Roorkee',
    period: 'February 2026 — May 2026',
    summary: [
      'A portable washing machine that turns an ordinary household bucket into a washer and spin-dryer, using a single motor.',
      'One planetary gearbox does both jobs: a sliding collar shifts the drive between washing and spin-drying, so there is no second motor to carry or pay for.',
    ],
    highlightsTitle: 'What I did',
    highlights: [
      'Designed a single-motor drive with a planetary gearbox and a sliding collar that switches between washing and spin-drying.',
      'Developed a frustum-shaped washer with a toggle latch clamp that locks onto a detachable household bucket.',
      'Designed a 3-valve system for water inlet, drainage and two-way air venting to prevent vacuum and overpressure.',
      'Selected off-the-shelf parts, such as a 12 V solenoid inlet valve and a Rhino IG32 planetary geared motor.',
    ],
    tags: ['Planetary gearbox', 'Mechanism design', 'Product design'],
    media: [
      { src: 'assets/Projects/washing-machine/render-01.jpg', w: 870, h: 798, alt: 'CAD model of the washing drum and housing' },
      { src: 'assets/Projects/washing-machine/render-02.jpg', w: 641, h: 540, alt: 'Drum and base, CAD' },
      { src: 'assets/Projects/washing-machine/render-03.jpg', w: 941, h: 672, alt: 'Drive and gear assembly, CAD' },
      { src: 'assets/Projects/washing-machine/render-04.jpg', w: 623, h: 597, alt: 'Agitator hub, CAD' },
      { src: 'assets/Projects/washing-machine/render-05.jpg', w: 670, h: 417, alt: 'Planetary gear drive inside the drum, CAD' },
      { src: 'assets/Projects/washing-machine/render-06.jpg', w: 587, h: 328, alt: 'Perforated drum base, CAD' },
      { src: 'assets/Projects/washing-machine/spec-01.jpg', w: 812, h: 297, alt: 'Spec sheet: 12 V solenoid inlet valve' },
      { src: 'assets/Projects/washing-machine/spec-02.jpg', w: 802, h: 347, alt: 'Spec sheet: Rhino IG32 planetary geared motor' },
    ],
  },
  {
    id: 'profilometer',
    title: 'Profilometer',
    src: 'assets/Projects/profilometer/cover.jpg',
    org: 'Precision instrument',
    period: 'In progress',
    summary: [
      'A device that measures how rough a surface is and builds a 3D profile of it at the micron level.',
      'At this scale every bit of play shows up in the data, so precision drove every decision. Two stepper motors on lead screws move the sensor across the part, AS5600 encoders close the loop on their position, and an Arduino Uno runs it all.',
    ],
    highlightsTitle: 'What I did',
    highlights: [
      'Built the frame from 3030 V-slot aluminium extrusion.',
      'Drove the axes with two stepper motors on lead screws, with AS5600 encoders for closed-loop control.',
      'Used press fits to remove backlash and unwanted play from the mechanism.',
      'Designed and 3D-printed the motor and sensor mounts.',
    ],
    tags: ['Arduino Uno', 'AS5600 encoders', 'Stepper motors', '3030 V-slot', '3D printing'],
    media: [
      { src: 'assets/Projects/profilometer/photo-01.jpg', w: 1200, h: 1600, alt: 'The profilometer frame, built' },
      { src: 'assets/Projects/profilometer/render-01.jpg', w: 867, h: 751, alt: 'CAD model of the profilometer' },
      { src: 'assets/Projects/profilometer/render-02.jpg', w: 917, h: 782, alt: 'Gantry axis with lead screw and motors, CAD' },
      { src: 'assets/Projects/profilometer/render-03.jpg', w: 710, h: 736, alt: 'Aluminium extrusion frame, CAD' },
      { src: 'assets/Projects/profilometer/render-04.jpg', w: 392, h: 322, alt: 'Stepper motor and lead screw drive, CAD' },
      { src: 'assets/Projects/profilometer/render-05.jpg', w: 767, h: 662, alt: 'Sensor mount, CAD' },
      { src: 'assets/Projects/profilometer/render-06.jpg', w: 582, h: 498, alt: 'Laser sensor in its mount, CAD' },
      { src: 'assets/Projects/profilometer/render-07.jpg', w: 1010, h: 672, alt: 'optoNCDT laser displacement sensor, CAD' },
    ],
  },
];

/* Machines & Tools: photos in assets/Machines_Tools (credits in CREDITS.md there).
   The title is printed on the photo itself. Leave href '' so a click does nothing.
   The first 6 land in the grid; add more rows and they fly past in the ribbon. */
export const MACHINES = [
  { title: '3D Printer',            src: 'assets/Machines_Tools/3d-printer.jpg',   href: '' },
  { title: 'Metal Laser Cutting',   src: 'assets/Machines_Tools/laser-cutter.jpg', href: '' },
  { title: 'Lathe',                 src: 'assets/Machines_Tools/lathe.jpg',        href: '' },
  { title: 'Welding',               src: 'assets/Machines_Tools/welding.jpg',      href: '' },
  { title: 'Drill Press',           src: 'assets/Machines_Tools/drill-press.jpg',  href: '' },
  { title: 'Hand Drill & Angle Grinder', src: 'assets/Machines_Tools/hand-power-tools.jpg', href: '' },
];

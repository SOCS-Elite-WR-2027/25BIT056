/* =====================================================================
   Progressa — Realistic Seed Dataset
   ===================================================================== */

window.PROGRESSA_SEED = {
  initiatives: [
    {
      id: "init-1",
      title: "Riverside Urban Canopy Drive",
      description: "Planting 600 native shade trees along the Riverside greenway and installing drip irrigation to reduce urban heat islands.",
      category: "Environment",
      status: "On Track",
      lead: "Priya Nair",
      location: "Riverside Ward 4",
      budget: 24000,
      spent: 16800,
      targetDate: "2027-02-20",
      volunteerGoal: 45,
      milestones: [
        { id: "m-101", title: "Complete soil testing across 6 park zones", dueDate: "2026-11-15", completed: true },
        { id: "m-102", title: "Procure 600 native saplings from municipal nursery", dueDate: "2026-12-05", completed: true },
        { id: "m-103", title: "Install drip irrigation lines along East trail", dueDate: "2026-12-18", completed: true },
        { id: "m-104", title: "Host weekend community planting rally", dueDate: "2027-01-12", completed: false },
        { id: "m-105", title: "Mulch, stake & tag newly planted trees", dueDate: "2027-02-10", completed: false }
      ],
      comments: [
        { id: "c-1", author: "Priya Nair", text: "Irrigation lines passed pressure testing today. Ready for the January planting weekend!", date: "2026-12-20" },
        { id: "c-2", author: "Devon Brooks", text: "Local high school eco-club confirmed 18 student volunteers for Phase 2.", date: "2026-12-14" }
      ]
    },
    {
      id: "init-2",
      title: "Eastside After-School Coding Lab",
      description: "Equipping the Eastside library with 20 refurbished workstations and running free weekly coding and robotics workshops for youth.",
      category: "Education",
      status: "On Track",
      lead: "Marcus Chen",
      location: "Eastside Library",
      budget: 18500,
      spent: 14200,
      targetDate: "2027-01-30",
      volunteerGoal: 16,
      milestones: [
        { id: "m-201", title: "Source & refurbish 20 laptops with Linux", dueDate: "2026-11-20", completed: true },
        { id: "m-202", title: "Upgrade library Wi-Fi router & power strips", dueDate: "2026-12-02", completed: true },
        { id: "m-203", title: "Publish 12-week beginner curriculum", dueDate: "2026-12-12", completed: true },
        { id: "m-204", title: "Run mentor onboarding orientation", dueDate: "2027-01-04", completed: false }
      ],
      comments: [
        { id: "c-3", author: "Marcus Chen", text: "All 20 workstations are imaged and tested. First cohort has 34 registered students.", date: "2026-12-21" }
      ]
    },
    {
      id: "init-3",
      title: "Safe Crosswalks & Bike Lanes",
      description: "Repainting high-visibility crosswalks, adding solar flashing beacons, and marking protected bike lanes around 3 elementary schools.",
      category: "Infrastructure",
      status: "At Risk",
      lead: "Elena Gomez",
      location: "Central School District",
      budget: 42000,
      spent: 19500,
      targetDate: "2027-01-15",
      volunteerGoal: 25,
      milestones: [
        { id: "m-301", title: "Traffic safety audit with parent council", dueDate: "2026-11-10", completed: true },
        { id: "m-302", title: "Receive municipal paint & beacon permits", dueDate: "2026-12-08", completed: false },
        { id: "m-303", title: "Paint crosswalks at Oak & Maple Ave", dueDate: "2026-12-28", completed: false },
        { id: "m-304", title: "Install 6 solar pedestrian beacons", dueDate: "2027-01-12", completed: false }
      ],
      comments: [
        { id: "c-4", author: "Elena Gomez", text: "Permit approval is delayed by 10 days due to council review backlog. Escalated to ward office.", date: "2026-12-19" }
      ]
    },
    {
      id: "init-4",
      title: "Neighborhood Mobile Health Clinic",
      description: "Monthly pop-up clinic providing free blood pressure screenings, nutrition counseling, and flu vaccinations for seniors.",
      category: "Health",
      status: "Completed",
      lead: "Dr. Aisha Patel",
      location: "Northgate Plaza",
      budget: 15000,
      spent: 14450,
      targetDate: "2026-12-15",
      volunteerGoal: 18,
      milestones: [
        { id: "m-401", title: "Partner with 2 local clinics & pharmacy", dueDate: "2026-10-15", completed: true },
        { id: "m-402", title: "Purchase portable screening kits & tents", dueDate: "2026-11-01", completed: true },
        { id: "m-403", title: "Distribute multilingual flyers to senior homes", dueDate: "2026-11-18", completed: true },
        { id: "m-404", title: "Complete 4 weekend clinic sessions", dueDate: "2026-12-14", completed: true }
      ],
      comments: [
        { id: "c-5", author: "Dr. Aisha Patel", text: "We served 286 residents across four sessions — 22% above our original goal!", date: "2026-12-16" }
      ]
    },
    {
      id: "init-5",
      title: "OpenCivic Issue Map Portal",
      description: "A lightweight neighborhood portal letting residents report broken streetlights, potholes, and park maintenance with live resolution tracking.",
      category: "Civic Tech",
      status: "Planning",
      lead: "Rohan Kulkarni",
      location: "City-Wide",
      budget: 9500,
      spent: 1200,
      targetDate: "2027-03-30",
      volunteerGoal: 12,
      milestones: [
        { id: "m-501", title: "Interview 15 residents on reporting friction", dueDate: "2026-12-22", completed: true },
        { id: "m-502", title: "Design accessible mobile wireframes", dueDate: "2027-01-18", completed: false },
        { id: "m-503", title: "Build prototype & ward API sync", dueDate: "2027-02-22", completed: false },
        { id: "m-504", title: "Pilot launch in Wards 2 and 4", dueDate: "2027-03-20", completed: false }
      ],
      comments: [
        { id: "c-6", author: "Rohan Kulkarni", text: "User interviews highlighted photo upload and SMS status alerts as top priorities.", date: "2026-12-22" }
      ]
    },
    {
      id: "init-6",
      title: "Zero-Waste Farmers Market",
      description: "Transitioning the Sunday farmers market to reusable tote stations, compost drop-offs, and plastic-free vendor packaging.",
      category: "Environment",
      status: "On Track",
      lead: "Hannah Kim",
      location: "Old Town Square",
      budget: 11200,
      spent: 7600,
      targetDate: "2027-02-10",
      volunteerGoal: 22,
      milestones: [
        { id: "m-601", title: "Onboard 28 market vendors to compostable policy", dueDate: "2026-11-28", completed: true },
        { id: "m-602", title: "Build 3 sorting & compost collection stations", dueDate: "2026-12-16", completed: true },
        { id: "m-603", title: "Distribute 500 branded cloth tote bags", dueDate: "2027-01-20", completed: false },
        { id: "m-604", title: "Publish Q1 waste diversion impact report", dueDate: "2027-02-08", completed: false }
      ],
      comments: [
        { id: "c-7", author: "Hannah Kim", text: "First compost pickup diverted 140 kg of organic waste from the landfill.", date: "2026-12-18" }
      ]
    }
  ],
  volunteers: [
    { id: "v-1", name: "Priya Nair", role: "Lead Arborist", hours: 46, initiativeId: "init-1" },
    { id: "v-2", name: "Devon Brooks", role: "Youth Outreach", hours: 28, initiativeId: "init-1" },
    { id: "v-3", name: "Marcus Chen", role: "Curriculum Lead", hours: 52, initiativeId: "init-2" },
    { id: "v-4", name: "Sofia Rossi", role: "Python Mentor", hours: 31, initiativeId: "init-2" },
    { id: "v-5", name: "Elena Gomez", role: "Safety Coordinator", hours: 38, initiativeId: "init-3" },
    { id: "v-6", name: "Liam O'Connor", role: "Site Surveyor", hours: 19, initiativeId: "init-3" },
    { id: "v-7", name: "Dr. Aisha Patel", role: "Medical Director", hours: 64, initiativeId: "init-4" },
    { id: "v-8", name: "Nadia Mansour", role: "Patient Intake", hours: 34, initiativeId: "init-4" },
    { id: "v-9", name: "Rohan Kulkarni", role: "Civic Developer", hours: 24, initiativeId: "init-5" },
    { id: "v-10", name: "Hannah Kim", role: "Sustainability Lead", hours: 41, initiativeId: "init-6" },
    { id: "v-11", name: "Tomas Novak", role: "Compost Logistics", hours: 27, initiativeId: "init-6" }
  ],
  activities: [
    { id: "a-1", type: "milestone", text: "<strong>Rohan Kulkarni</strong> completed user interviews for <strong>OpenCivic Issue Map Portal</strong>", time: "2 hours ago" },
    { id: "a-2", type: "comment", text: "<strong>Marcus Chen</strong> posted an update on <strong>Eastside After-School Coding Lab</strong>", time: "1 day ago" },
    { id: "a-3", type: "milestone", text: "<strong>Priya Nair</strong> marked drip irrigation complete on <strong>Riverside Urban Canopy Drive</strong>", time: "2 days ago" },
    { id: "a-4", type: "risk", text: "<strong>Safe Crosswalks & Bike Lanes</strong> flagged as At Risk awaiting permits", time: "3 days ago" },
    { id: "a-5", type: "complete", text: "<strong>Neighborhood Mobile Health Clinic</strong> reached 100% completion", time: "6 days ago" }
  ]
};

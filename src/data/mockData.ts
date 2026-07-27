import { Task, ModuleGrade, ProjectGroup, ContextualNudge, StudentProfile, ClassScheduleSlot, AppNotification } from '../types';

export const INITIAL_PROFILE: StudentProfile = {
  name: "Alex Tan",
  studentId: "23049182",
  diploma: "Diploma in Information Technology",
  institution: "Republic Polytechnic",
  gpa: 3.84,
  cumulativeGpa: 3.78,
  streakDays: 7,
  chargeLevel: 88,
  attendanceRate: 98.2,
  todaysClass: {
    code: "C235",
    name: "IT Security & Architecture",
    venue: "E62A Lab 4",
    time: "08:30 AM - 12:30 PM",
    status: "ongoing",
    attendanceMarked: true,
  }
};

const now = new Date();

const hoursFromNow = (h: number) => {
  const d = new Date(now.getTime() + h * 3600 * 1000);
  return d.toISOString();
};

export const INITIAL_TASKS: Task[] = [
  {
    id: "task-1",
    moduleCode: "C235",
    moduleName: "IT Security & Architecture",
    title: "Daily Reflection (RJ 4): RSA Key Exchange & JWT Vulnerabilities",
    type: "RJ",
    dueDate: hoursFromNow(4), // Due in 4 hours!
    estimatedMinutes: 35,
    completed: false,
    priority: "critical",
    weight: 5,
    notes: "Include problem breakdown diagram from morning problem statement.",
    subtasks: [
      { id: "st-1", title: "Summarize 6D Problem Solving Steps for RSA", completed: true },
      { id: "st-2", title: "Draft vulnerability remediation code snippet", completed: false },
      { id: "st-3", title: "Submit on LEO portal before 23:59", completed: false }
    ]
  },
  {
    id: "task-2",
    moduleCode: "C208",
    moduleName: "UI/UX & Frontend Architecture",
    title: "CA2 Phase 1: High-Fidelity Tactical Dashboard Wireframe",
    type: "CA",
    dueDate: hoursFromNow(18), // Due tomorrow morning
    estimatedMinutes: 60,
    completed: false,
    priority: "high",
    weight: 20,
    notes: "Focus on dark mode color tokens, WCAG AA contrast ratios & typography scales.",
    subtasks: [
      { id: "st-4", title: "Export SVG icons and layout tokens from Figma", completed: true },
      { id: "st-5", title: "Verify mobile responsiveness breakpoints", completed: false }
    ]
  },
  {
    id: "task-3",
    moduleCode: "B216",
    moduleName: "Agile Software Development",
    title: "Sprint 2 Backlog Grooming & User Story Refinement",
    type: "Group",
    dueDate: hoursFromNow(30),
    estimatedMinutes: 40,
    completed: false,
    priority: "normal",
    weight: 15,
    notes: "Assign story points for Nexus group project backlog.",
    subtasks: [
      { id: "st-6", title: "Map 5 core user stories to Nexus Kanban board", completed: false }
    ]
  },
  {
    id: "task-4",
    moduleCode: "E101",
    moduleName: "Enterprise Cloud Computing",
    title: "Lab 5: Terraform Infrastructure as Code Provisioning",
    type: "Lab",
    dueDate: hoursFromNow(44),
    estimatedMinutes: 50,
    completed: false,
    priority: "normal",
    weight: 10,
    subtasks: [
      { id: "st-7", title: "Test HCL script on local sandbox", completed: false },
      { id: "st-8", title: "Capture execution logs screenshot", completed: false }
    ]
  },
  {
    id: "task-5",
    moduleCode: "C235",
    moduleName: "IT Security & Architecture",
    title: "Quiz 3: Modern Cryptographic Protocols",
    type: "Quiz",
    dueDate: hoursFromNow(72),
    estimatedMinutes: 20,
    completed: true,
    priority: "normal",
    weight: 10,
    subtasks: []
  }
];

export const INITIAL_MODULES: ModuleGrade[] = [
  {
    code: "C235",
    name: "IT Security & Architecture",
    creditUnits: 4,
    currentPercentage: 86.4,
    letterGrade: "A",
    targetGrade: "A",
    targetMessage: "Maintain ≥ 78% on remaining 3 Daily Reflections to secure A final grade.",
    components: [
      { id: "c1", name: "Daily Reflections (RJ 1-10)", weight: 30, score: 26.5, maxScore: 30 },
      { id: "c2", name: "Continuous Assessment 1 (CA1)", weight: 25, score: 22.0, maxScore: 25 },
      { id: "c3", name: "Continuous Assessment 2 (CA2)", weight: 25, score: 21.5, maxScore: 25 },
      { id: "c4", name: "Team Participation & 6D", weight: 20, score: 16.4, maxScore: 20 },
    ],
    radarStats: {
      rjQuality: 92,
      ca1Score: 88,
      ca2Score: 86,
      teamParticipation: 90,
      attendance: 100,
    }
  },
  {
    code: "C208",
    name: "UI/UX & Frontend Architecture",
    creditUnits: 4,
    currentPercentage: 81.0,
    letterGrade: "B+",
    targetGrade: "A",
    targetMessage: "Requires minimum 84% on upcoming CA2 Phase 1 submission to cross into A grade boundary.",
    components: [
      { id: "c5", name: "Daily Reflections (RJ 1-10)", weight: 30, score: 24.0, maxScore: 30 },
      { id: "c6", name: "CA1 Figma Prototype", weight: 25, score: 20.5, maxScore: 25 },
      { id: "c7", name: "CA2 React Architecture", weight: 25, score: null, maxScore: 25 },
      { id: "c8", name: "Class Engagement", weight: 20, score: 16.0, maxScore: 20 },
    ],
    radarStats: {
      rjQuality: 80,
      ca1Score: 82,
      ca2Score: 78,
      teamParticipation: 84,
      attendance: 96,
    }
  },
  {
    code: "B216",
    name: "Agile Software Development",
    creditUnits: 4,
    currentPercentage: 89.2,
    letterGrade: "A",
    targetGrade: "A",
    targetMessage: "Solid buffer (+6.2%). Maintain regular commit logs for Nexus team project.",
    components: [
      { id: "c9", name: "Daily Reflections", weight: 30, score: 28.0, maxScore: 30 },
      { id: "c10", name: "Scrum Milestone 1", weight: 30, score: 27.2, maxScore: 30 },
      { id: "c11", name: "Group Final Deliverable", weight: 40, score: null, maxScore: 40 },
    ],
    radarStats: {
      rjQuality: 95,
      ca1Score: 91,
      ca2Score: 90,
      teamParticipation: 96,
      attendance: 98,
    }
  },
  {
    code: "E101",
    name: "Enterprise Cloud Computing",
    creditUnits: 4,
    currentPercentage: 77.5,
    letterGrade: "B",
    targetGrade: "B+",
    targetMessage: "To reach B+, secure at least 82% on Lab 5 & Terraform Assessment.",
    components: [
      { id: "c12", name: "Daily Reflections", weight: 30, score: 22.5, maxScore: 30 },
      { id: "c13", name: "AWS Cloud Lab Assessments", weight: 30, score: 23.0, maxScore: 30 },
      { id: "c14", name: "Final Architecture Case Study", weight: 40, score: null, maxScore: 40 },
    ],
    radarStats: {
      rjQuality: 75,
      ca1Score: 77,
      ca2Score: 80,
      teamParticipation: 78,
      attendance: 95,
    }
  }
];

export const WEEKLY_SCHEDULE: ClassScheduleSlot[] = [
  {
    id: "slot-1",
    day: "Monday",
    code: "C235",
    name: "IT Security & Architecture",
    venue: "E62A Lab 4 (Block E Level 6)",
    time: "08:30 AM - 12:30 PM",
    lecturer: "Dr. Raymond Wong",
  },
  {
    id: "slot-2",
    day: "Tuesday",
    code: "C208",
    name: "UI/UX & Frontend Architecture",
    venue: "W402 Seminar Room (Block W Level 4)",
    time: "08:30 AM - 12:30 PM",
    lecturer: "Ms. Michelle Lee",
  },
  {
    id: "slot-3",
    day: "Wednesday",
    code: "B216",
    name: "Agile Software Development",
    venue: "N108 Innovation Lab (Block N Level 1)",
    time: "01:30 PM - 05:30 PM",
    lecturer: "Mr. Bernard Tan",
  },
  {
    id: "slot-4",
    day: "Thursday",
    code: "E101",
    name: "Enterprise Cloud Computing",
    venue: "E51B AWS Cloud Sandbox Lab",
    time: "08:30 AM - 12:30 PM",
    lecturer: "Dr. Angela Chia",
  },
  {
    id: "slot-5",
    day: "Friday",
    code: "G101",
    name: "RP Problem-Based Learning Mentorship",
    venue: "Agora Hall 2 & Student Hub",
    time: "02:00 PM - 04:00 PM",
    lecturer: "Mr. David Seow",
  },
];

export const INITIAL_GROUPS: ProjectGroup[] = [
  {
    id: "grp-1",
    moduleCode: "B216",
    projectName: "Nexus: Smart Campus Logistics App",
    finalDueDate: hoursFromNow(120),
    lecturerMonitored: true,
    lecturerName: "Mr. Bernard Tan (Lecturer)",
    members: [
      { id: "m1", name: "Alex Tan (You)", role: "Code Lead", avatar: "AT", heatScore: 92, status: "focused" },
      { id: "m2", name: "Sarah Lim", role: "Researcher", avatar: "SL", heatScore: 88, status: "online" },
      { id: "m3", name: "Darren Ong", role: "Slides", avatar: "DO", heatScore: 74, status: "idle" },
      { id: "m4", name: "Marcus Roy", role: "Presenter", avatar: "MR", heatScore: 81, status: "online" },
    ],
    chatMessages: [
      {
        id: "msg-1",
        senderName: "Sarah Lim",
        senderRole: "Researcher",
        senderAvatar: "SL",
        content: "Hey team! I completed the 10 student user interview summaries. Uploaded to the Nexus Kanban board.",
        timestamp: "Yesterday 04:15 PM"
      },
      {
        id: "msg-2",
        senderName: "Alex Tan (You)",
        senderRole: "Code Lead",
        senderAvatar: "AT",
        content: "Nice work Sarah! I'm linking those research findings into our Gemini syllabus API backend now.",
        timestamp: "Yesterday 04:20 PM"
      },
      {
        id: "msg-3",
        senderName: "Mr. Bernard Tan (Lecturer)",
        senderRole: "Lecturer / Observer",
        senderAvatar: "BT",
        isLecturer: true,
        content: "Great teamwork Sarah and Alex! Excellent alignment with RP 6D problem solving framework. +2 active participation marks recorded.",
        timestamp: "Yesterday 04:45 PM",
        gradedPoint: "+2 Participation Marks Recorded"
      },
      {
        id: "msg-4",
        senderName: "Marcus Roy",
        senderRole: "Presenter",
        senderAvatar: "MR",
        content: "Thanks Mr. Tan! Darren, let me know once slide 4 is ready so I can rehearse the 5-minute pitch script.",
        timestamp: "Today 09:10 AM"
      }
    ],
    tasks: [
      {
        id: "kt-1",
        title: "Conduct RP student user interview synthesis (10 responses)",
        assigneeName: "Sarah Lim",
        assigneeRole: "Researcher",
        status: "done",
        dueDate: hoursFromNow(-12),
        weight: 15,
        description: "Summarize top 3 pain points with current SNApp navigation."
      },
      {
        id: "kt-2",
        title: "Build Express backend API for Gemini syllabus parser",
        assigneeName: "Alex Tan (You)",
        assigneeRole: "Code Lead",
        status: "in_progress",
        dueDate: hoursFromNow(12),
        weight: 25,
        description: "Implement server side route /api/parse-syllabus with JSON response schema."
      },
      {
        id: "kt-3",
        title: "Design slide deck 6D problem solving framework (12 slides)",
        assigneeName: "Darren Ong",
        assigneeRole: "Slides",
        status: "backlog",
        dueDate: hoursFromNow(36),
        weight: 20,
        description: "Use GRIND tactical obsidian dark theme design guidelines."
      },
      {
        id: "kt-4",
        title: "Prepare 5-minute presentation script & Q&A prep",
        assigneeName: "Marcus Roy",
        assigneeRole: "Presenter",
        status: "review",
        dueDate: hoursFromNow(24),
        weight: 20,
        description: "Ensure exact coverage of continuous assessment rubrics."
      }
    ]
  },
  {
    id: "grp-2",
    moduleCode: "C208",
    projectName: "Tactical HUD Component Library",
    finalDueDate: hoursFromNow(200),
    lecturerMonitored: false,
    members: [
      { id: "m1", name: "Alex Tan (You)", role: "Code Lead", avatar: "AT", heatScore: 92, status: "focused" },
      { id: "m5", name: "Chloe Teo", role: "Researcher", avatar: "CT", heatScore: 85, status: "online" }
    ],
    chatMessages: [
      {
        id: "msg-5",
        senderName: "Chloe Teo",
        senderRole: "Researcher",
        senderAvatar: "CT",
        content: "Alex, mapped out the color tokens for dark mode radar charts. Let's sync during Tuesday seminar.",
        timestamp: "Today 10:00 AM"
      }
    ],
    tasks: [
      {
        id: "kt-5",
        title: "Map custom SVG radar chart coordinates for GPA Vault",
        assigneeName: "Alex Tan (You)",
        assigneeRole: "Code Lead",
        status: "done",
        dueDate: hoursFromNow(-4),
        weight: 30,
      }
    ]
  }
];

export const INITIAL_NUDGES: ContextualNudge[] = [
  {
    id: "nudge-1",
    timeWindow: "12:30 PM - 02:15 PM (1h 45m gap)",
    context: "Post C235 Lab free window before afternoon C208 Seminar",
    recommendation: "You have a 1h 45m window. Spending 35 mins on C235 RJ4 now keeps your evening 100% free.",
    targetTaskId: "task-1",
    acknowledged: false,
    minutesSaved: 35
  },
  {
    id: "nudge-2",
    timeWindow: "04:30 PM - 06:00 PM",
    context: "Focus Block before evening team sync",
    recommendation: "Knock out 2 subtasks on B216 Sprint Backlog to reach 90% Heat Level today.",
    targetTaskId: "task-3",
    acknowledged: false,
    minutesSaved: 40
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "notif-1",
    title: "CRITICAL DEADLINE ALERT",
    message: "C235 Daily Reflection (RJ 4) is due in 4 hours! Tap to draft 6D reflection.",
    type: "deadline",
    timestamp: "10 mins ago",
    read: false,
    actionTab: "grind"
  },
  {
    id: "notif-2",
    title: "LECTURER PARTICIPATION MARK AWARDED",
    message: "Mr. Bernard Tan awarded +2 active participation marks in Nexus Group Chat.",
    type: "mark",
    timestamp: "1 hour ago",
    read: false,
    actionTab: "nexus"
  },
  {
    id: "notif-3",
    title: "ATTENDANCE CONFIRMED",
    message: "Recorded present for C235 IT Security & Architecture at E62A Lab 4.",
    type: "attendance",
    timestamp: "2 hours ago",
    read: true,
    actionTab: "grind"
  },
  {
    id: "notif-4",
    title: "TEAM TASK ASSIGNED",
    message: "Sarah Lim assigned 'Build Express backend API' to you in Nexus project.",
    type: "task",
    timestamp: "Yesterday",
    read: true,
    actionTab: "nexus"
  }
];


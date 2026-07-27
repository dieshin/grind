export type TaskType = 'RJ' | 'CA' | 'Lab' | 'Quiz' | 'Group';
export type TaskPriority = 'critical' | 'high' | 'normal';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'deadline' | 'mark' | 'task' | 'system' | 'attendance';
  timestamp: string;
  read: boolean;
  actionTab?: 'grind' | 'vault' | 'nexus';
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  moduleCode: string;
  moduleName: string;
  title: string;
  type: TaskType;
  dueDate: string; // ISO string
  estimatedMinutes: number;
  completed: boolean;
  priority: TaskPriority;
  weight?: number; // e.g. 10%
  subtasks: SubTask[];
  notes?: string;
}

export interface AssessmentComponent {
  id: string;
  name: string;
  weight: number; // e.g. 20 for 20%
  score: number | null; // e.g. 85 or null if pending
  maxScore: number;
}

export interface ModuleGrade {
  code: string; // e.g. C235
  name: string; // e.g. Mobile App Development
  creditUnits: number; // e.g. 4
  currentPercentage: number;
  letterGrade: string; // e.g. 'A'
  targetGrade: string; // e.g. 'A'
  targetMessage: string; // e.g. "To secure an A, you need at least 76% on CA3 Reflection"
  components: AssessmentComponent[];
  radarStats: {
    rjQuality: number; // 0-100
    ca1Score: number;
    ca2Score: number;
    teamParticipation: number;
    attendance: number;
  };
}

export interface TeamMember {
  id: string;
  name: string;
  role: 'Researcher' | 'Slides' | 'Presenter' | 'Code Lead' | 'Documentation';
  avatar: string;
  heatScore: number; // 0-100
  status: 'online' | 'focused' | 'idle';
}

export interface KanbanTask {
  id: string;
  title: string;
  assigneeName: string;
  assigneeRole: string;
  status: 'backlog' | 'in_progress' | 'review' | 'done';
  dueDate: string;
  weight: number;
  description?: string;
}

export interface ClassScheduleSlot {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  code: string; // e.g. C235
  name: string; // e.g. IT Security & Architecture
  venue: string; // e.g. E62A Lab 4
  time: string; // e.g. 08:30 AM - 12:30 PM
  lecturer: string; // e.g. Dr. Raymond Wong
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderRole: string;
  senderAvatar: string;
  isLecturer?: boolean;
  content: string;
  timestamp: string;
  gradedPoint?: string; // e.g. "+2 Participation Marks Awarded"
}

export interface ProjectGroup {
  id: string;
  moduleCode: string;
  projectName: string;
  finalDueDate: string;
  members: TeamMember[];
  tasks: KanbanTask[];
  chatMessages: ChatMessage[];
  lecturerMonitored?: boolean;
  lecturerName?: string;
}

export interface ContextualNudge {
  id: string;
  timeWindow: string; // "11:30 AM - 1:30 PM (2h gap)"
  context: string; // "Gap between C235 Lab & C208 Seminar"
  recommendation: string; // "Spending 40 minutes on C235 RJ4 now keeps your evening 100% free."
  targetTaskId: string;
  acknowledged: boolean;
  minutesSaved: number;
}

export interface StudentProfile {
  name: string;
  studentId: string;
  diploma: string;
  institution: string;
  gpa: number;
  cumulativeGpa: number;
  streakDays: number;
  chargeLevel: number; // 0 to 100
  attendanceRate: number; // e.g. 98.4%
  isLoggedIn?: boolean;
  todaysClass: {
    code: string;
    name: string;
    venue: string;
    time: string;
    status: 'upcoming' | 'ongoing' | 'completed';
    attendanceMarked: boolean;
  };
}

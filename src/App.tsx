import React, { useState } from 'react';
import { HeaderHUD } from './components/HeaderHUD';
import { TheGrind } from './components/TheGrind';
import { TheVault } from './components/TheVault';
import { TheNexus } from './components/TheNexus';
import { BottomNav, ZoneTab } from './components/BottomNav';
import { DropZoneModal } from './components/DropZoneModal';
import { RJDraftModal } from './components/RJDraftModal';
import { ScheduleModal } from './components/ScheduleModal';
import { FocusHubModal } from './components/FocusHubModal';
import { AuthModal } from './components/AuthModal';
import { CalendarModal } from './components/CalendarModal';
import { NotificationModal } from './components/NotificationModal';
import { INITIAL_PROFILE, INITIAL_TASKS, INITIAL_MODULES, INITIAL_GROUPS, INITIAL_NUDGES, WEEKLY_SCHEDULE, INITIAL_NOTIFICATIONS } from './data/mockData';
import { Task, ModuleGrade, ProjectGroup, ContextualNudge, StudentProfile, ClassScheduleSlot, AppNotification } from './types';
import { AddonsHub } from './addons/AddonsHub';

export default function App() {
  const [profile, setProfile] = useState<StudentProfile>(INITIAL_PROFILE);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [modules, setModules] = useState<ModuleGrade[]>(INITIAL_MODULES);
  const [groups, setGroups] = useState<ProjectGroup[]>(INITIAL_GROUPS);
  const [nudges, setNudges] = useState<ContextualNudge[]>(INITIAL_NUDGES);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [activeTab, setActiveTab] = useState<ZoneTab>('grind');

  // Modals state
  const [isDropZoneOpen, setIsDropZoneOpen] = useState<boolean>(false);
  const [isRJDraftOpen, setIsRJDraftOpen] = useState<boolean>(false);
  const [isScheduleOpen, setIsScheduleOpen] = useState<boolean>(false);
  const [isFocusHubOpen, setIsFocusHubOpen] = useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState<boolean>(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);

  const [rjModuleCode, setRjModuleCode] = useState<string>('C235');
  const [rjTopic, setRjTopic] = useState<string>('');

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleClearNotifications = () => {
    setNotifications([]);
  };

  const handleNotificationClick = (notif: AppNotification) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
    if (notif.actionTab) {
      setActiveTab(notif.actionTab);
    }
    setIsNotificationsOpen(false);
  };

  const handleAddTaskFromCalendar = (dateStr: string, title: string, moduleCode: string) => {
    const newTask: Task = {
      id: `task-cal-${Date.now()}`,
      moduleCode: moduleCode.toUpperCase(),
      type: 'CA',
      title,
      dueDate: `${dateStr}T23:59:00.000Z`,
      estimatedMinutes: 45,
      completed: false,
      subtasks: [
        { id: `st-cal-1`, title: 'Draft outline & research references', completed: false },
        { id: `st-cal-2`, title: 'Final submission check', completed: false },
      ],
      priority: 'normal',
      notes: `Added from Academic Calendar for ${dateStr}`,
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  // Handle task completion and charge level boost
  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const nextCompleted = !t.completed;
          return {
            ...t,
            completed: nextCompleted,
            subtasks: t.subtasks.map((st) => ({ ...st, completed: nextCompleted })),
          };
        }
        return t;
      })
    );

    setProfile((prev) => ({
      ...prev,
      chargeLevel: Math.min(100, prev.chargeLevel + 4),
    }));
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const updatedSubtasks = t.subtasks.map((st) =>
            st.id === subtaskId ? { ...st, completed: !st.completed } : st
          );
          const allDone = updatedSubtasks.every((st) => st.completed);
          return {
            ...t,
            completed: allDone,
            subtasks: updatedSubtasks,
          };
        }
        return t;
      })
    );

    setProfile((prev) => ({
      ...prev,
      chargeLevel: Math.min(100, prev.chargeLevel + 2),
    }));
  };

  const handleOpenRJDraft = (moduleCode: string, topic: string) => {
    setRjModuleCode(moduleCode);
    setRjTopic(topic);
    setIsRJDraftOpen(true);
  };

  const handleTasksParsed = (newParsedTasks: Task[]) => {
    setTasks((prev) => [...newParsedTasks, ...prev]);
    setProfile((prev) => ({
      ...prev,
      chargeLevel: Math.min(100, prev.chargeLevel + 10),
    }));
  };

  const handleAcknowledgeNudge = (nudgeId: string) => {
    setNudges((prev) =>
      prev.map((n) => (n.id === nudgeId ? { ...n, acknowledged: true } : n))
    );
    setProfile((prev) => ({
      ...prev,
      chargeLevel: Math.min(100, prev.chargeLevel + 5),
    }));
  };

  const handleAddTask = (newTask: Task) => {
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleMarkAttendance = () => {
    setProfile((prev) => ({
      ...prev,
      attendanceRate: Math.min(100, prev.attendanceRate + 0.2),
      chargeLevel: Math.min(100, prev.chargeLevel + 5),
      todaysClass: {
        ...prev.todaysClass,
        attendanceMarked: true,
      },
    }));
  };

  const handleSelectActiveVenue = (slot: ClassScheduleSlot) => {
    setProfile((prev) => ({
      ...prev,
      todaysClass: {
        code: slot.code,
        name: slot.name,
        venue: slot.venue,
        time: slot.time,
        status: 'ongoing',
        attendanceMarked: false,
      },
    }));
  };

  const pending48hCount = tasks.filter((t) => {
    if (t.completed) return false;
    const diffMs = new Date(t.dueDate).getTime() - new Date().getTime();
    return Math.max(0, Math.round(diffMs / (1000 * 3600))) <= 48;
  }).length;

  return (
    <div className="min-h-screen bg-[#0A0C10] text-slate-100 font-sans pb-24 selection:bg-[#38BDF8] selection:text-[#0A0C10]">
      
      {/* Top Header HUD */}
      <HeaderHUD
        profile={profile}
        unreadNotificationsCount={notifications.filter((n) => !n.read).length}
        onOpenDropZone={() => setIsDropZoneOpen(true)}
        onMarkAttendance={handleMarkAttendance}
        onOpenSchedule={() => setIsScheduleOpen(true)}
        onOpenFocusHub={() => setIsFocusHubOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenCalendar={() => setIsCalendarOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
      />

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {activeTab === 'grind' && (
          <TheGrind
            tasks={tasks}
            nudges={nudges}
            onToggleTask={handleToggleTask}
            onToggleSubtask={handleToggleSubtask}
            onOpenRJDraft={handleOpenRJDraft}
            onOpenDropZone={() => setIsDropZoneOpen(true)}
            onAcknowledgeNudge={handleAcknowledgeNudge}
            onAddTask={handleAddTask}
            onOpenSchedule={() => setIsScheduleOpen(true)}
            onOpenFocusHub={() => setIsFocusHubOpen(true)}
          />
        )}

        {activeTab === 'vault' && (
          <TheVault modules={modules} profile={profile} />
        )}

        {activeTab === 'nexus' && (
          <TheNexus
            groups={groups}
            onUpdateGroups={setGroups}
            studentName={profile.name}
          />
        )}
      </main>

      {/* Stripped-Down 3-Zone Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        pending48hCount={pending48hCount}
      />

      {/* Drop Zone AI Syllabus Parser Modal */}
      <DropZoneModal
        isOpen={isDropZoneOpen}
        onClose={() => setIsDropZoneOpen(false)}
        onTasksParsed={handleTasksParsed}
      />

      {/* RP 6D Daily Reflection Helper Modal */}
      <RJDraftModal
        isOpen={isRJDraftOpen}
        onClose={() => setIsRJDraftOpen(false)}
        defaultModuleCode={rjModuleCode}
        defaultTopic={rjTopic}
      />

      {/* Weekly Schedule & Classroom Venue Switcher */}
      <ScheduleModal
        isOpen={isScheduleOpen}
        onClose={() => setIsScheduleOpen(false)}
        weeklySchedule={WEEKLY_SCHEDULE}
        currentProfile={profile}
        onSelectActiveVenue={handleSelectActiveVenue}
      />

      {/* All-in-One Focus Hub (Pomodoro + Music Synth + Notes) */}
      <FocusHubModal
        isOpen={isFocusHubOpen}
        onClose={() => setIsFocusHubOpen(false)}
      />

      {/* Student Account Login / Register Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentProfile={profile}
        onUpdateProfile={setProfile}
      />

      {/* Academic Timeline & Calendar Modal */}
      <CalendarModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        tasks={tasks}
        weeklySchedule={WEEKLY_SCHEDULE}
        groups={groups}
        onAddTaskToDate={handleAddTaskFromCalendar}
      />

      {/* GRIND Add-on Pack: flashcards, GPA forecast, badges, slot finder, time analytics, risk radar */}
      <AddonsHub
        tasks={tasks}
        modules={modules}
        groups={groups}
        profile={profile}
        weeklySchedule={WEEKLY_SCHEDULE}
      />

      {/* Real-time Notifications Center Modal */}
      <NotificationModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        onMarkAllAsRead={handleMarkAllNotificationsRead}
        onClearAll={handleClearNotifications}
        onNotificationClick={handleNotificationClick}
      />

    </div>
  );
}

import React, { useState } from 'react';
import { ProjectGroup, KanbanTask, TeamMember, ChatMessage } from '../types';
import { Users, Sparkles, Plus, X, AlertCircle, Loader2, MessageSquare, Send, Eye, Award, Check, FolderPlus, UserPlus, Pencil, Trash2 } from 'lucide-react';

const TEAM_ROLES: TeamMember['role'][] = ['Code Lead', 'Researcher', 'Slides', 'Presenter', 'Documentation'];
const MEMBER_STATUSES: TeamMember['status'][] = ['online', 'focused', 'idle'];

// "Rachel Tan" -> "RT"; falls back to the first two characters for single words.
const initialsFrom = (name: string): string => {
  const words = name.trim().replace(/\(.*?\)/g, '').split(/\s+/).filter(Boolean);
  if (words.length === 0) return '??';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
};

interface TheNexusProps {
  groups: ProjectGroup[];
  onUpdateGroups: (updatedGroups: ProjectGroup[]) => void;
  studentName?: string;
}

export const TheNexus: React.FC<TheNexusProps> = ({ groups, onUpdateGroups, studentName = 'You' }) => {
  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id || 'grp-1');
  const [activeTab, setActiveTab] = useState<'kanban' | 'chat'>('kanban');
  const [showAiModal, setShowAiModal] = useState<boolean>(false);
  const [showTaskModal, setShowTaskModal] = useState<boolean>(false);
  const [showNewProjectModal, setShowNewProjectModal] = useState<boolean>(false);

  // New Project State
  const [newProjectModule, setNewProjectModule] = useState<string>('C335');
  const [newProjectName, setNewProjectName] = useState<string>('');
  const [newProjectLecturer, setNewProjectLecturer] = useState<string>('Dr. Raymond Wong');
  const [newProjectMonitored, setNewProjectMonitored] = useState<boolean>(true);

  // AI Delegation modal state
  const [briefInput, setBriefInput] = useState<string>('');
  const [isDelegating, setIsDelegating] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Manual Task state
  const [newTitle, setNewTitle] = useState<string>('');
  const [newAssignee, setNewAssignee] = useState<string>('');

  // Group Chat state
  const [chatInput, setChatInput] = useState<string>('');

  // Team member add/edit modal. `editingMemberId` null means we're adding.
  const [showMemberModal, setShowMemberModal] = useState<boolean>(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [memberName, setMemberName] = useState<string>('');
  const [memberRole, setMemberRole] = useState<TeamMember['role']>('Researcher');
  const [memberAvatar, setMemberAvatar] = useState<string>('');
  const [memberHeat, setMemberHeat] = useState<string>('80');
  const [memberStatus, setMemberStatus] = useState<TeamMember['status']>('online');
  const [memberError, setMemberError] = useState<string | null>(null);

  const activeGroup = groups.find((g) => g.id === selectedGroupId) || groups[0];

  if (!activeGroup) return null;

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    const newGroupId = `grp-${Date.now()}`;
    const defaultMembers: TeamMember[] = [
      { id: `m-${Date.now()}-1`, name: `${studentName} (You)`, role: 'Code Lead', avatar: 'YOU', heatScore: 90, status: 'focused' },
      { id: `m-${Date.now()}-2`, name: 'Rachel Tan', role: 'Researcher', avatar: 'RT', heatScore: 85, status: 'online' },
      { id: `m-${Date.now()}-3`, name: 'Jason Lee', role: 'Slides', avatar: 'JL', heatScore: 78, status: 'idle' },
      { id: `m-${Date.now()}-4`, name: 'Siti Nur', role: 'Presenter', avatar: 'SN', heatScore: 82, status: 'online' },
    ];

    const initialMessages: ChatMessage[] = [
      {
        id: `msg-init-${Date.now()}`,
        senderName: 'System',
        senderRole: 'RP Project Hub',
        senderAvatar: 'SYS',
        content: `New project group created for ${newProjectModule}: ${newProjectName}. Group Chat (GC) and Kanban board active!`,
        timestamp: 'Just now',
      },
    ];

    if (newProjectMonitored) {
      initialMessages.push({
        id: `msg-init-lec-${Date.now()}`,
        senderName: `${newProjectLecturer} (Lecturer)`,
        senderRole: 'Lecturer / Observer',
        senderAvatar: 'LEC',
        isLecturer: true,
        content: `Welcome team! I will be observing your communication & milestone progress here for continuous assessment marks.`,
        timestamp: 'Just now',
      });
    }

    const newGroupObj: ProjectGroup = {
      id: newGroupId,
      moduleCode: newProjectModule.trim().toUpperCase(),
      projectName: newProjectName.trim(),
      finalDueDate: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
      lecturerMonitored: newProjectMonitored,
      lecturerName: `${newProjectLecturer} (Lecturer)`,
      members: defaultMembers,
      chatMessages: initialMessages,
      tasks: [
        {
          id: `kt-init-1`,
          title: `Setup project repository and 6D problem outline`,
          assigneeName: `${studentName} (You)`,
          assigneeRole: 'Code Lead',
          status: 'backlog',
          dueDate: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
          weight: 20,
          description: `Initial setup for ${newProjectName}`,
        },
      ],
    };

    onUpdateGroups([...groups, newGroupObj]);
    setSelectedGroupId(newGroupId);
    setNewProjectName('');
    setShowNewProjectModal(false);
  };

  const patchActiveGroup = (patch: Partial<ProjectGroup>) => {
    onUpdateGroups(groups.map((g) => (g.id === activeGroup.id ? { ...g, ...patch } : g)));
  };

  const openAddMember = () => {
    setEditingMemberId(null);
    setMemberName('');
    setMemberRole('Researcher');
    setMemberAvatar('');
    setMemberHeat('80');
    setMemberStatus('online');
    setMemberError(null);
    setShowMemberModal(true);
  };

  const openEditMember = (member: TeamMember) => {
    setEditingMemberId(member.id);
    setMemberName(member.name);
    setMemberRole(member.role);
    setMemberAvatar(member.avatar);
    setMemberHeat(String(member.heatScore));
    setMemberStatus(member.status);
    setMemberError(null);
    setShowMemberModal(true);
  };

  const handleSaveMember = (e: React.FormEvent) => {
    e.preventDefault();
    const name = memberName.trim();
    if (!name) {
      setMemberError('Member name is required.');
      return;
    }

    const clash = activeGroup.members.some(
      (m) => m.id !== editingMemberId && m.name.trim().toLowerCase() === name.toLowerCase()
    );
    if (clash) {
      setMemberError(`${name} is already on this team.`);
      return;
    }

    const heat = Number(memberHeat);
    if (!Number.isFinite(heat) || heat < 0 || heat > 100) {
      setMemberError('Participation must be between 0 and 100.');
      return;
    }

    const avatar = (memberAvatar.trim() || initialsFrom(name)).slice(0, 3).toUpperCase();

    if (editingMemberId) {
      const previous = activeGroup.members.find((m) => m.id === editingMemberId);
      const updatedMembers = activeGroup.members.map((m) =>
        m.id === editingMemberId ? { ...m, name, role: memberRole, avatar, heatScore: heat, status: memberStatus } : m
      );
      // Kanban cards store the assignee by name/role rather than by id, so a
      // rename here has to be carried across to any task they already own.
      const updatedTasks = previous
        ? activeGroup.tasks.map((t) =>
            t.assigneeName === previous.name ? { ...t, assigneeName: name, assigneeRole: memberRole } : t
          )
        : activeGroup.tasks;
      patchActiveGroup({ members: updatedMembers, tasks: updatedTasks });
    } else {
      const newMember: TeamMember = {
        id: `m-${Date.now()}`,
        name,
        role: memberRole,
        avatar,
        heatScore: heat,
        status: memberStatus,
      };
      patchActiveGroup({ members: [...activeGroup.members, newMember] });
    }

    setShowMemberModal(false);
  };

  const handleDeleteMember = (member: TeamMember) => {
    if (activeGroup.members.length <= 1) {
      window.alert('A project needs at least one team member.');
      return;
    }
    const owned = activeGroup.tasks.filter((t) => t.assigneeName === member.name).length;
    const warning = owned > 0
      ? `\n\n${owned} Kanban task${owned === 1 ? '' : 's'} assigned to them will be reassigned to ${
          activeGroup.members.find((m) => m.id !== member.id)!.name
        }.`
      : '';
    if (!window.confirm(`Remove ${member.name} from ${activeGroup.projectName}?${warning}`)) return;

    const remaining = activeGroup.members.filter((m) => m.id !== member.id);
    const fallback = remaining[0];
    // Never leave a task pointing at someone who is no longer on the team.
    const updatedTasks = activeGroup.tasks.map((t) =>
      t.assigneeName === member.name ? { ...t, assigneeName: fallback.name, assigneeRole: fallback.role } : t
    );
    patchActiveGroup({ members: remaining, tasks: updatedTasks });
  };

  const handleMoveTaskStatus = (taskId: string, newStatus: KanbanTask['status']) => {
    const updatedTasks = activeGroup.tasks.map((t) =>
      t.id === taskId ? { ...t, status: newStatus } : t
    );

    const updatedGroupList = groups.map((g) =>
      g.id === activeGroup.id ? { ...g, tasks: updatedTasks } : g
    );

    onUpdateGroups(updatedGroupList);
  };

  const handleAiDelegate = async () => {
    if (!briefInput.trim()) return;

    setIsDelegating(true);
    setAiError(null);

    try {
      const response = await fetch('/api/nexus-delegate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectName: activeGroup.projectName,
          projectBrief: briefInput,
          members: activeGroup.members.map((m) => ({ name: m.name, role: m.role })),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to auto-delegate tasks.");
      }

      const generatedKanban: KanbanTask[] = data.data.kanbanTasks.map((kt: any, idx: number) => ({
        id: `kt-${Date.now()}-${idx}`,
        title: kt.title,
        assigneeName: kt.assigneeName || activeGroup.members[idx % activeGroup.members.length].name,
        assigneeRole: kt.assigneeRole || activeGroup.members[idx % activeGroup.members.length].role,
        status: (kt.status as any) || 'backlog',
        dueDate: new Date(Date.now() + (kt.dueDateOffsetHours || 48) * 3600 * 1000).toISOString(),
        weight: kt.weight || 20,
        description: kt.description || "AI-delegated role task",
      }));

      const updatedGroupList = groups.map((g) =>
        g.id === activeGroup.id ? { ...g, tasks: [...g.tasks, ...generatedKanban] } : g
      );

      onUpdateGroups(updatedGroupList);
      setShowAiModal(false);
      setBriefInput('');
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "Failed to delegate tasks");
    } finally {
      setIsDelegating(false);
    }
  };

  const handleAddManualTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const assigneeObj = activeGroup.members.find((m) => m.name === newAssignee) || activeGroup.members[0];

    const newTask: KanbanTask = {
      id: `kt-manual-${Date.now()}`,
      title: newTitle,
      assigneeName: assigneeObj.name,
      assigneeRole: assigneeObj.role,
      status: 'backlog',
      dueDate: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
      weight: 15,
    };

    const updatedGroupList = groups.map((g) =>
      g.id === activeGroup.id ? { ...g, tasks: [...g.tasks, newTask] } : g
    );

    onUpdateGroups(updatedGroupList);
    setNewTitle('');
    setShowTaskModal(false);
  };

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const myMember = activeGroup.members.find((m) => m.name.includes("You") || m.name.includes(studentName)) || activeGroup.members[0];

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderName: myMember ? myMember.name : `${studentName} (You)`,
      senderRole: myMember ? myMember.role : 'Code Lead',
      senderAvatar: myMember ? myMember.avatar : 'YOU',
      content: chatInput.trim(),
      timestamp: 'Just now',
    };

    const updatedMessages = [...(activeGroup.chatMessages || []), newMsg];

    const updatedGroupList = groups.map((g) =>
      g.id === activeGroup.id ? { ...g, chatMessages: updatedMessages } : g
    );

    onUpdateGroups(updatedGroupList);
    setChatInput('');
  };

  const handleToggleLecturerMonitor = () => {
    const updatedGroupList = groups.map((g) =>
      g.id === activeGroup.id
        ? {
            ...g,
            lecturerMonitored: !g.lecturerMonitored,
            lecturerName: g.lecturerName || 'Dr. Raymond Wong (Lecturer)',
          }
        : g
    );

    onUpdateGroups(updatedGroupList);
  };

  const handleSimulateLecturerMarking = () => {
    const lecturerMsg: ChatMessage = {
      id: `msg-lec-${Date.now()}`,
      senderName: activeGroup.lecturerName || 'Dr. Raymond Wong (Lecturer)',
      senderRole: 'Lecturer / Observer',
      senderAvatar: 'LEC',
      isLecturer: true,
      content: 'Good initiative! Clear communication on project milestone & subtask ownership. Recorded +2 active class participation marks.',
      timestamp: 'Just now',
      gradedPoint: '+2 Class Participation Marks Recorded',
    };

    const updatedMessages = [...(activeGroup.chatMessages || []), lecturerMsg];

    const updatedGroupList = groups.map((g) =>
      g.id === activeGroup.id ? { ...g, chatMessages: updatedMessages } : g
    );

    onUpdateGroups(updatedGroupList);
  };

  const columns: { id: KanbanTask['status']; label: string; color: string }[] = [
    { id: 'backlog', label: 'BACKLOG', color: 'border-slate-700' },
    { id: 'in_progress', label: 'IN PROGRESS', color: 'border-[#38BDF8]' },
    { id: 'review', label: 'TEAM REVIEW', color: 'border-amber-500' },
    { id: 'done', label: 'COMPLETED', color: 'border-emerald-500' },
  ];

  return (
    <div className="space-y-6 font-mono-tactical">
      
      {/* Top Controls: Group Selector & View Tabs */}
      <div className="rounded-md border border-[#38BDF8]/30 bg-[#13161F] p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#1C2538] border border-[#38BDF8]/30 text-[#38BDF8]">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-xs text-slate-400 font-bold">SELECT TEAM PROJECT:</label>
              <select
                value={selectedGroupId}
                onChange={(e) => setSelectedGroupId(e.target.value)}
                className="rounded-md border border-[#2A3245] bg-[#0E1017] p-1.5 text-xs font-bold text-slate-100 focus:border-[#38BDF8]"
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>{g.moduleCode} — {g.projectName}</option>
                ))}
              </select>

              <button
                onClick={() => setShowNewProjectModal(true)}
                className="flex items-center gap-1 rounded-md bg-[#1E283D] px-2.5 py-1.5 text-xs font-bold text-[#38BDF8] border border-[#38BDF8]/30 hover:bg-[#2A3855] transition-all"
                title="Add a new project with its own Group Chat & Kanban board"
              >
                <FolderPlus className="h-3.5 w-3.5" />
                <span>+ NEW PROJECT</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              RP Team Collaboration & Isolated Group Chats (GC)
            </p>
          </div>
        </div>

        {/* View Switcher: Kanban vs Group Chat */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="flex rounded-md bg-[#0E1017] p-1 border border-[#2A3245] flex-1 md:flex-initial">
            <button
              onClick={() => setActiveTab('kanban')}
              className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-all ${
                activeTab === 'kanban'
                  ? 'bg-[#1E283D] text-[#38BDF8] border border-[#38BDF8]/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>KANBAN TASKS</span>
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-all relative ${
                activeTab === 'chat'
                  ? 'bg-[#1E283D] text-[#38BDF8] border border-[#38BDF8]/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>GROUP CHAT (GC)</span>
              {activeGroup.lecturerMonitored && (
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping absolute -top-0.5 -right-0.5" />
              )}
            </button>
          </div>

          <button
            onClick={() => setShowAiModal(true)}
            className="flex items-center gap-1.5 rounded-md border border-[#38BDF8]/60 bg-[#1E283D] px-3 py-2 text-xs font-bold text-[#38BDF8] hover:bg-[#2A3958] transition-all"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span className="hidden sm:inline">AI DELEGATE BRIEFS</span>
          </button>
        </div>
      </div>

      {/* Team Roster Strip */}
      <div className="rounded-md border border-[#2A3245] bg-[#0E1017] p-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">
              TEAM MEMBERS & ROLES ({activeGroup.members.length} SYNCED)
            </span>
            <button
              onClick={openAddMember}
              className="flex items-center gap-1 rounded-md border border-[#38BDF8]/40 bg-[#1E283D] px-2 py-1 text-[10px] font-bold text-[#38BDF8] hover:bg-[#2A3958] transition-all"
            >
              <UserPlus className="h-3 w-3" />
              <span>ADD MEMBER</span>
            </button>
          </div>
          <span className="text-[10px] text-slate-400">
            LECTURER MONITORING: <strong className={activeGroup.lecturerMonitored ? "text-emerald-400" : "text-amber-400"}>
              {activeGroup.lecturerMonitored ? "ACTIVE (GRADED)" : "OFF"}
            </strong>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {activeGroup.members.map((member) => (
            <div key={member.id} className="group rounded-md border border-[#2A3245] bg-[#13161F] p-2.5 flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#182032] border border-[#38BDF8]/30 text-xs font-bold text-[#38BDF8]">
                {member.avatar}
              </div>
              <div className="overflow-hidden flex-1 min-w-0">
                <span className="text-xs font-bold text-slate-100 block truncate">{member.name}</span>
                <span className="text-[10px] text-[#38BDF8] block font-semibold">{member.role}</span>
                <span className="text-[9px] text-slate-400">
                  Participation: {member.heatScore}%
                </span>
              </div>
              <div className="flex shrink-0 flex-col gap-0.5">
                <button
                  onClick={() => openEditMember(member)}
                  aria-label={`Edit ${member.name}`}
                  title={`Edit ${member.name}`}
                  className="rounded-md p-1 text-slate-500 hover:bg-[#1E283D] hover:text-[#38BDF8] transition-colors"
                >
                  <Pencil className="h-3 w-3" />
                </button>
                <button
                  onClick={() => handleDeleteMember(member)}
                  aria-label={`Remove ${member.name}`}
                  title={`Remove ${member.name}`}
                  className="rounded-md p-1 text-slate-500 hover:bg-red-950/60 hover:text-red-300 transition-colors"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* TAB 1: KANBAN BOARD */}
      {activeTab === 'kanban' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-400 font-bold">TASK BOARD ({activeGroup.tasks.length} TOTAL)</span>
            <button
              onClick={() => setShowTaskModal(true)}
              className="flex items-center gap-1 rounded-md border border-slate-700 bg-[#181B26] px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>ADD TASK</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {columns.map((col) => {
              const colTasks = activeGroup.tasks.filter((t) => t.status === col.id);

              return (
                <div key={col.id} className="rounded-md border border-[#2A3245] bg-[#13161F] p-3 space-y-3 min-h-[350px]">
                  
                  {/* Column Header */}
                  <div className={`flex items-center justify-between border-b-2 pb-2 ${col.color}`}>
                    <span className="text-xs font-bold text-slate-200 uppercase">
                      {col.label}
                    </span>
                    <span className="rounded-md bg-[#1E2638] px-1.5 py-0.5 text-[10px] text-[#38BDF8] font-bold">
                      {colTasks.length}
                    </span>
                  </div>

                  {/* Tasks List */}
                  <div className="space-y-2.5">
                    {colTasks.length === 0 ? (
                      <div className="py-8 text-center text-[11px] text-slate-600">
                        No tasks in {col.label}
                      </div>
                    ) : (
                      colTasks.map((task) => (
                        <div
                          key={task.id}
                          className="rounded-md border border-[#2A3245] bg-[#0E1017] p-3 space-y-2 shadow-sm hover:border-slate-700 transition-all"
                        >
                          <div className="flex items-center justify-between">
                            <span className="rounded-md bg-[#182030] px-1.5 py-0.5 text-[9px] font-bold text-[#38BDF8] border border-[#38BDF8]/30 uppercase">
                              {task.assigneeRole}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {task.weight}% Weight
                            </span>
                          </div>

                          <p className="text-xs font-bold text-slate-200 leading-snug">
                            {task.title}
                          </p>

                          {task.description && (
                            <p className="text-[11px] text-slate-400 line-clamp-2">
                              {task.description}
                            </p>
                          )}

                          <div className="flex items-center justify-between border-t border-[#1E2638] pt-2 text-[10px] text-slate-400">
                            <span className="text-slate-300 font-semibold">{task.assigneeName}</span>

                            {/* Column Status Move Buttons */}
                            <div className="flex gap-1">
                              {col.id !== 'backlog' && (
                                <button
                                  onClick={() => handleMoveTaskStatus(task.id, col.id === 'done' ? 'review' : col.id === 'review' ? 'in_progress' : 'backlog')}
                                  className="px-1.5 py-0.5 rounded-md bg-[#181B26] hover:bg-[#202535] text-slate-300"
                                  title="Move Left"
                                >
                                  ←
                                </button>
                              )}
                              {col.id !== 'done' && (
                                <button
                                  onClick={() => handleMoveTaskStatus(task.id, col.id === 'backlog' ? 'in_progress' : col.id === 'in_progress' ? 'review' : 'done')}
                                  className="px-1.5 py-0.5 rounded-md bg-[#1E283D] text-[#38BDF8] hover:bg-[#2A3855]"
                                  title="Move Right"
                                >
                                  →
                                </button>
                              )}
                            </div>
                          </div>

                        </div>
                      ))
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: GROUP CHAT & LECTURER MONITORING */}
      {activeTab === 'chat' && (
        <div className="rounded-md border border-[#2A3245] bg-[#13161F] p-4 space-y-4">
          
          {/* Lecturer Observer Control Banner */}
          <div className="rounded-md border border-[#38BDF8]/30 bg-[#0E1017] p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-950 border border-emerald-700/60 text-emerald-400">
                <Eye className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-100">LECTURER PARTICIPATION MONITORING</span>
                  <span className={`px-2 py-0.5 text-[9px] font-bold rounded-md ${
                    activeGroup.lecturerMonitored ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                  }`}>
                    {activeGroup.lecturerMonitored ? 'MONITORING ACTIVE' : 'PRIVATE STUDENT CHAT'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {activeGroup.lecturerName || 'Dr. Raymond Wong'} is {activeGroup.lecturerMonitored ? 'observing chat to award class participation & 6D teamwork marks' : 'not currently added to this chat'}.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleToggleLecturerMonitor}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-all border ${
                  activeGroup.lecturerMonitored
                    ? 'bg-amber-950/60 text-amber-300 border-amber-700/60 hover:bg-amber-900'
                    : 'bg-emerald-950/60 text-emerald-300 border-emerald-700/60 hover:bg-emerald-900'
                }`}
              >
                {activeGroup.lecturerMonitored ? 'PAUSE MONITORING' : 'ADD LECTURER TO GC'}
              </button>

              {activeGroup.lecturerMonitored && (
                <button
                  onClick={handleSimulateLecturerMarking}
                  className="rounded-md bg-[#1E283D] px-3 py-1.5 text-xs font-bold text-[#38BDF8] border border-[#38BDF8]/30 hover:bg-[#2A3958]"
                  title="Simulate lecturer reviewing teamwork & adding participation marks"
                >
                  <Award className="h-3.5 w-3.5 inline mr-1" />
                  <span>SIMULATE +2 MARKS</span>
                </button>
              )}
            </div>
          </div>

          {/* Chat Messages Feed */}
          <div className="space-y-3 max-h-[400px] overflow-y-auto p-2 bg-[#0E1017] rounded-md border border-[#2A3245]">
            {(activeGroup.chatMessages || []).length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-10">No messages in project group chat yet. Send a message below!</p>
            ) : (
              activeGroup.chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-3 rounded-md border space-y-1.5 ${
                    msg.isLecturer
                      ? 'bg-emerald-950/40 border-emerald-700/60 text-slate-100'
                      : msg.senderName.includes("You")
                      ? 'bg-[#182236] border-[#38BDF8]/30 text-slate-100 ml-6 sm:ml-12'
                      : 'bg-[#13161F] border-[#2A3245] text-slate-200 mr-6 sm:mr-12'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-[#2A3245]/60 pb-1 text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <span className={`font-bold ${msg.isLecturer ? 'text-emerald-400' : 'text-[#38BDF8]'}`}>
                        {msg.senderName}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">({msg.senderRole})</span>
                    </div>
                    <span className="text-[10px] text-slate-500">{msg.timestamp}</span>
                  </div>

                  <p className="text-xs leading-relaxed">{msg.content}</p>

                  {msg.gradedPoint && (
                    <div className="inline-flex items-center gap-1.5 rounded-md bg-emerald-900/80 px-2 py-0.5 text-[10px] font-bold text-emerald-200 border border-emerald-600/80">
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span>{msg.gradedPoint}</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Chat Input Box */}
          <form onSubmit={handleSendChatMessage} className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Type team update or question for lecturer..."
              className="flex-1 rounded-md border border-[#2A3245] bg-[#0E1017] p-2.5 text-xs text-slate-100 focus:border-[#38BDF8] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!chatInput.trim()}
              className="flex items-center gap-1.5 rounded-md bg-[#1E283D] px-4 py-2.5 text-xs font-bold text-[#38BDF8] border border-[#38BDF8]/30 hover:bg-[#2A3958] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              <span>SEND</span>
            </button>
          </form>

        </div>
      )}

      {/* AI Role Delegation Modal */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-md border border-[#38BDF8]/30 bg-[#0E1017] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#2A3245] pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
                <Sparkles className="h-4 w-4 text-[#38BDF8]" />
                <span>NEXUS AI ROLE DELEGATION</span>
              </div>
              <button onClick={() => setShowAiModal(false)} className="text-slate-400 hover:text-slate-200">
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Paste your team project brief or assignment instructions below. Gemini AI will analyze the requirements and delegate sub-tasks across your team's assigned roles (<span className="text-[#38BDF8]">Researcher, Slides, Presenter, Code Lead</span>).
            </p>

            <textarea
              value={briefInput}
              onChange={(e) => setBriefInput(e.target.value)}
              placeholder="e.g. Build a campus logistics web app with React frontend, Express API backend, slide deck for 5-min presentation, and 10 user interview summaries..."
              rows={5}
              className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-3 text-xs text-slate-100 placeholder-slate-600 focus:border-[#38BDF8] focus:outline-none"
            />

            {aiError && (
              <div className="flex items-center gap-2 rounded-md border border-red-900/60 bg-red-950/40 p-2 text-xs text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                <span>{aiError}</span>
              </div>
            )}

            <button
              onClick={handleAiDelegate}
              disabled={isDelegating || !briefInput.trim()}
              className="w-full flex items-center justify-center gap-2 rounded-md border border-[#38BDF8]/60 bg-[#1E283D] py-2.5 text-xs font-bold text-[#38BDF8] hover:bg-[#2A3855] disabled:opacity-50"
            >
              {isDelegating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#38BDF8]" />
                  <span>DELEGATING TASKS ACROSS TEAM ROLES...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-[#38BDF8]" />
                  <span>DELEGATE TASKS TO NEXUS KANBAN</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Manual Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <form onSubmit={handleAddManualTask} className="w-full max-w-md rounded-md border border-[#2A3245] bg-[#0E1017] p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-[#2A3245] pb-2">
              <span className="text-xs font-bold text-slate-100">ADD KANBAN TEAM TASK</span>
              <button type="button" onClick={() => setShowTaskModal(false)} className="text-slate-400 text-xs">CANCEL</button>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Task Title:</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Draft 6D problem statement slide"
                className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs text-slate-100"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Assignee:</label>
              <select
                value={newAssignee}
                onChange={(e) => setNewAssignee(e.target.value)}
                className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs text-slate-100"
              >
                {activeGroup.members.map((m) => (
                  <option key={m.id} value={m.name}>{m.name} ({m.role})</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full rounded-md bg-[#1E283D] py-2 text-xs font-bold text-[#38BDF8] border border-[#38BDF8]/30 hover:bg-[#2A3855]"
            >
              ADD TO BACKLOG
            </button>
          </form>
        </div>
      )}

      {/* Add / Edit Team Member Modal */}
      {showMemberModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <form onSubmit={handleSaveMember} className="w-full max-w-md rounded-md border border-[#38BDF8]/30 bg-[#0E1017] p-5 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between border-b border-[#2A3245] pb-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
                {editingMemberId ? <Pencil className="h-4 w-4 text-[#38BDF8]" /> : <UserPlus className="h-4 w-4 text-[#38BDF8]" />}
                <span>{editingMemberId ? 'EDIT TEAM MEMBER' : 'ADD TEAM MEMBER'}</span>
              </div>
              <button type="button" onClick={() => setShowMemberModal(false)} className="text-slate-400 hover:text-slate-200">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Member Name</label>
              <input
                type="text"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                placeholder="e.g. Rachel Tan"
                autoFocus
                className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Role</label>
                <select
                  value={memberRole}
                  onChange={(e) => setMemberRole(e.target.value as TeamMember['role'])}
                  className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs text-slate-100 focus:border-[#38BDF8] focus:outline-none"
                >
                  {TEAM_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Status</label>
                <select
                  value={memberStatus}
                  onChange={(e) => setMemberStatus(e.target.value as TeamMember['status'])}
                  className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs text-slate-100 focus:border-[#38BDF8] focus:outline-none"
                >
                  {MEMBER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Avatar Initials</label>
                <input
                  type="text"
                  value={memberAvatar}
                  onChange={(e) => setMemberAvatar(e.target.value)}
                  placeholder={memberName ? initialsFrom(memberName) : 'auto'}
                  maxLength={3}
                  className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Participation %</label>
                <input
                  type="number" min="0" max="100" step="any"
                  value={memberHeat}
                  onChange={(e) => setMemberHeat(e.target.value)}
                  className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs text-slate-100 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
            </div>

            {memberError && (
              <p className="rounded-md border border-red-900/60 bg-red-950/40 p-2 text-[11px] text-red-300">{memberError}</p>
            )}

            <p className="text-[10px] text-slate-500">
              Leave avatar blank to derive initials from the name automatically.
            </p>

            <button
              type="submit"
              className="w-full rounded-md bg-[#1E283D] py-2.5 text-xs font-bold text-[#38BDF8] border border-[#38BDF8]/50 hover:bg-[#2A3855] transition-all"
            >
              {editingMemberId ? 'SAVE CHANGES' : 'ADD TO TEAM'}
            </button>
          </form>
        </div>
      )}

      {/* New Project & Isolated GC Modal */}
      {showNewProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <form onSubmit={handleCreateProject} className="w-full max-w-md rounded-md border border-[#38BDF8]/30 bg-[#0E1017] p-5 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between border-b border-[#2A3245] pb-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
                <FolderPlus className="h-4 w-4 text-[#38BDF8]" />
                <span>CREATE NEW PROJECT & GROUP CHAT (GC)</span>
              </div>
              <button type="button" onClick={() => setShowNewProjectModal(false)} className="text-slate-400 text-xs">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Module Code:</label>
              <input
                type="text"
                value={newProjectModule}
                onChange={(e) => setNewProjectModule(e.target.value)}
                placeholder="e.g. C335"
                required
                className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs text-slate-100 focus:border-[#38BDF8]"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Project Title / Theme:</label>
              <input
                type="text"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                placeholder="e.g. Mobile UX Prototype for RP Library"
                required
                className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs text-slate-100 focus:border-[#38BDF8]"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Lecturer / Supervisor Observer:</label>
              <input
                type="text"
                value={newProjectLecturer}
                onChange={(e) => setNewProjectLecturer(e.target.value)}
                placeholder="e.g. Dr. Raymond Wong"
                className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs text-slate-100 focus:border-[#38BDF8]"
              />
            </div>

            <div className="flex items-center gap-2 rounded-md bg-[#13161F] p-2.5 border border-[#2A3245]">
              <input
                type="checkbox"
                id="lecMonitored"
                checked={newProjectMonitored}
                onChange={(e) => setNewProjectMonitored(e.target.checked)}
                className="rounded-md accent-[#38BDF8]"
              />
              <label htmlFor="lecMonitored" className="text-xs text-slate-200 font-semibold cursor-pointer">
                Add lecturer to Group Chat for participation marks (+2)
              </label>
            </div>

            <p className="text-[10px] text-slate-400">
              * Automatically provisions 4 default student roles (Code Lead, Researcher, Slides, Presenter) & dedicated GC.
            </p>

            <button
              type="submit"
              className="w-full rounded-md bg-[#1E283D] py-2.5 text-xs font-bold text-[#38BDF8] border border-[#38BDF8]/50 hover:bg-[#2A3855] transition-all"
            >
              INITIALIZE PROJECT & OPEN GC
            </button>
          </form>
        </div>
      )}

    </div>
  );
};

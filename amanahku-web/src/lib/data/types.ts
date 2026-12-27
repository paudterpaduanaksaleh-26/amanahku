import type { RankStatus, RankTierConfig } from '@/lib/domain/rank';

export type Role = 'owner' | 'guardian' | 'child';

export type TaskStatus = 'todo' | 'pending' | 'approved' | 'rejected';
export type RedemptionStatus = 'pending' | 'approved' | 'rejected' | 'fulfilled';
export type PrayerName = 'subuh' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';
export type PrayerStatus = 'belum' | 'sudah' | 'qadha' | 'berhalangan';
export type AgendaStatus = 'direncanakan' | 'selesai' | 'sebagian' | 'dilewati';

export interface Family {
  id: string;
  name: string;
  timezone: string;
  pairingCode: string;
  baselineUntil: string;
  city: string;
  prayerCityId: string;
}

export interface AvatarConfig {
  skin: string;
  hairStyle: 'short' | 'side' | 'curly' | 'hijab' | 'long' | 'cap';
  hairColor: string;
  expression: 'happy' | 'grin' | 'cool' | 'calm' | 'star';
  accessory: 'none' | 'peci' | 'glasses' | 'sunglasses' | 'crown' | 'headphone';
  shirtColor: string;
  bgColor: string;
}

export interface ParentMemo {
  id: string;
  memberId: string; // 'all' atau memberId anak
  message: string;
  authorName: string;
  createdAt: string;
}

export interface Member {
  id: string;
  familyId: string;
  role: Role;
  name: string;
  email?: string;
  password?: string;
  pin?: string;
  birthYear?: number;
  avatarColor: string;
  avatarUrl?: string;
  avatarConfig?: AvatarConfig;
  active: boolean;
}

export interface Task {
  id: string;
  title: string;
  points: number;
  weekdays: number[];
  requiresApproval: boolean;
  active: boolean;
  memberIds: string[];
}

export interface TaskInstance {
  id: string;
  taskId: string;
  taskTitle: string;
  memberId: string;
  memberName: string;
  date: string;
  status: TaskStatus;
  points: number;
  autoApproved: boolean;
  rejectionReason?: string;
  submittedAt?: string;
}

export interface Reward {
  id: string;
  title: string;
  costPoints: number;
  category: string;
  active: boolean;
}

export interface RewardProposal {
  id: string;
  memberId: string;
  memberName: string;
  title: string;
  category: string;
  note?: string;
  status: 'pending' | 'approved' | 'rejected';
  assignedCostPoints?: number;
  rejectionReason?: string;
  createdAt: string;
}

export interface Redemption {
  id: string;
  rewardId: string;
  rewardTitle: string;
  memberId: string;
  memberName: string;
  costSnapshot: number;
  status: RedemptionStatus;
  rejectionReason?: string;
  createdAt: string;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  amount: number;
  source: 'task' | 'planner' | 'redeem' | 'refund' | 'adjustment' | 'journal' | 'violation';
  refId?: string;
  note: string;
  createdAt: string;
}

export interface ViolationLog {
  id: string;
  memberId: string;
  memberName: string;
  title: string;
  xpPenalty: number;
  pointsPenalty: number;
  note?: string;
  recordedBy: string;
  date: string;
}

export interface HabitItem {
  id: string;
  memberId: string;
  title: string;
  time: string; // HH:MM (dipakai jika tidak terhubung ke jadwal sholat)
  stars: number;
  linkedPrayer?: PrayerName;
  completedDates: string[];
}

export interface DailyJournal {
  id: string;
  memberId: string;
  memberName: string;
  date: string;
  activities: string;
  schoolLearnings: string;
  schoolChallenges: string;
  status: 'submitted' | 'reviewed';
  parentComment?: string;
  rewardPoints?: number;
  reviewedBy?: string;
  createdAt: string;
}

export interface PlannerBlock {
  id: string;
  memberId: string;
  date: string;
  startTime: string;
  endTime: string;
  activity: string;
  category: 'belajar' | 'ibadah' | 'olahraga' | 'membaca' | 'lainnya';
  targetValue?: number;
  targetUnit?: string;
  status: AgendaStatus;
  actualValue?: number;
  parentComment?: string;
}

export interface PrayerTimes {
  date: string;
  subuh: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
}

export interface PrayerLog {
  memberId: string;
  date: string;
  prayer: PrayerName;
  status: PrayerStatus;
  congregation: boolean;
}

export interface QuranLog {
  id: string;
  memberId: string;
  memberName: string;
  date: string;
  mode: 'iqra' | 'quran';
  volumeOrSurah: string;
  startPos: number;
  endPos: number;
  signedBy?: string;
}

export interface ScreenSession {
  id: string;
  memberId: string;
  memberName: string;
  date: string;
  startedAt: string;
  startedAtMs?: number;
  endedAt?: string;
  needsReview: boolean;
  minutes: number;
}

export interface ScreenTimeRequest {
  id: string;
  memberId: string;
  memberName: string;
  date: string;
  requestedMinutes: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Agreement {
  version: number;
  rules: string[];
  signedMemberIds: string[];
  updatedAt: string;
}

export interface PrayerReminderSettings {
  enabled: boolean;
  minutesBefore: 0 | 5 | 10 | 15;
  prayers: Record<PrayerName, boolean>;
}

export interface WeeklyTrendPoint {
  day: string;
  tasksDone: number;
  screenMinutes: number;
}

export interface ChildSummary {
  member: Member;
  balance: number;
  prayerStreak: number;
  plannerStreak: number;
  prayerDoneToday: number;
  prayerStatuses: Record<PrayerName, PrayerStatus>;
  tasksDoneToday: number;
  tasksTotalToday: number;
  screenUsedMinutes: number;
  screenQuotaMinutes: number;
  lastQuran: string;
  rank: RankStatus;
}

export interface AppState {
  family: Family;
  members: Member[];
  pairedDevice: boolean;
  currentUserId: string | null;
  tasks: Task[];
  taskInstances: TaskInstance[];
  rewards: Reward[];
  rewardProposals: RewardProposal[];
  redemptions: Redemption[];
  ledger: LedgerEntry[];
  violations: ViolationLog[];
  habits: HabitItem[];
  journals: DailyJournal[];
  plannerBlocks: PlannerBlock[];
  prayerTimes: PrayerTimes;
  prayerLastSyncedAt?: string;
  prayerReminder: PrayerReminderSettings;
  rankTiers: RankTierConfig[];
  prayerLogs: PrayerLog[];
  quranLogs: QuranLog[];
  screenQuotaMinutes: number;
  screenTimeRequests: ScreenTimeRequest[];
  screenSessions: ScreenSession[];
  parentMemos: ParentMemo[];
  agreement: Agreement;
  weeklyTrend: WeeklyTrendPoint[];
}

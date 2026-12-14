import type { AttendanceStatus, UserRole, UserStatus } from '../types/index.ts';

interface StoredUser {
  id: string;
  name: string;
  email: string;
  rollNo: string | null;
  password: string;
  role: UserRole;
  phone: string;
  status: UserStatus;
  createdAt: string;
}

interface StoredClass {
  id: string;
  name: string;
  section: string;
  academicYear: string;
  createdAt: string;
}

interface StoredSubject {
  id: string;
  name: string;
  code: string;
  classId: string;
  teacherId: string;
}

interface StoredEnrollment {
  studentId: string;
  classId: string;
}

interface StoredStudentAttendance {
  id: string;
  studentId: string;
  subjectId: string;
  classId: string;
  date: string;
  status: AttendanceStatus;
  remarks: string;
  markedBy: string;
  updatedAt: string;
}

interface StoredTeacherAttendance {
  id: string;
  teacherId: string;
  date: string;
  status: AttendanceStatus;
  checkIn: string;
  checkOut: string;
  remarks: string;
}

interface StoredDatabase {
  users: StoredUser[];
  classes: StoredClass[];
  subjects: StoredSubject[];
  enrollments: StoredEnrollment[];
  studentAttendance: StoredStudentAttendance[];
  teacherAttendance: StoredTeacherAttendance[];
  settings: {
    minAttendanceThreshold: number;
    instituteName: string;
  };
}

const DB_KEY = 'campuspulse_static_db_v1';
const SESSION_KEY = 'campuspulse_static_session_v1';

export class LocalApiError extends Error {
  public readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function getTodayStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

function getCurrentMonthStr(): string {
  return getTodayStr().slice(0, 7);
}

function getCurrentTimeStr(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function shiftDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function calcPct(present: number, late: number, total: number): number {
  if (!total) return 0;
  return Number((((present + late) / total) * 100).toFixed(1));
}

function createSeedDatabase(): StoredDatabase {
  const nowIso = new Date().toISOString();

  const users: StoredUser[] = [
    {
      id: 'usr_admin_1',
      name: 'Dr. Tariq Mahmood',
      email: 'admin@campuspulse.edu',
      rollNo: null,
      password: 'Password123!',
      role: 'admin',
      phone: '+92 300 1110001',
      status: 'active',
      createdAt: nowIso,
    },
    {
      id: 'usr_teacher_1',
      name: 'Dr. Ayesha Khan',
      email: 'ayesha@campuspulse.edu',
      rollNo: null,
      password: 'Password123!',
      role: 'teacher',
      phone: '+92 300 2220001',
      status: 'active',
      createdAt: nowIso,
    },
    {
      id: 'usr_teacher_2',
      name: 'Prof. Bilal Ahmed',
      email: 'bilal@campuspulse.edu',
      rollNo: null,
      password: 'Password123!',
      role: 'teacher',
      phone: '+92 300 2220002',
      status: 'active',
      createdAt: nowIso,
    },
    {
      id: 'usr_student_1',
      name: 'Hamza Yousafzai',
      email: 'hamza@campuspulse.edu',
      rollNo: 'BSSE-2026-001',
      password: 'Password123!',
      role: 'student',
      phone: '+92 301 3330001',
      status: 'active',
      createdAt: nowIso,
    },
    {
      id: 'usr_student_2',
      name: 'Sana Afridi',
      email: 'sana@campuspulse.edu',
      rollNo: 'BSSE-2026-002',
      password: 'Password123!',
      role: 'student',
      phone: '+92 301 3330002',
      status: 'active',
      createdAt: nowIso,
    },
    {
      id: 'usr_student_3',
      name: 'Usman Khattak',
      email: 'usman@campuspulse.edu',
      rollNo: 'BSSE-2026-003',
      password: 'Password123!',
      role: 'student',
      phone: '+92 301 3330003',
      status: 'active',
      createdAt: nowIso,
    },
    {
      id: 'usr_student_4',
      name: 'Zainab Gul',
      email: 'zainab@campuspulse.edu',
      rollNo: 'BSCS-2026-001',
      password: 'Password123!',
      role: 'student',
      phone: '+92 301 3330004',
      status: 'active',
      createdAt: nowIso,
    },
    {
      id: 'usr_student_5',
      name: 'Fawad Ali',
      email: 'fawad@campuspulse.edu',
      rollNo: 'BSCS-2026-002',
      password: 'Password123!',
      role: 'student',
      phone: '+92 301 3330005',
      status: 'active',
      createdAt: nowIso,
    },
  ];

  const classes: StoredClass[] = [
    {
      id: 'cls_1',
      name: 'BS Software Engineering',
      section: 'A',
      academicYear: '2026',
      createdAt: nowIso,
    },
    {
      id: 'cls_2',
      name: 'BS Computer Science',
      section: 'B',
      academicYear: '2026',
      createdAt: nowIso,
    },
  ];

  const subjects: StoredSubject[] = [
    {
      id: 'sub_1',
      name: 'Data Structures & Algorithms',
      code: 'CS-201',
      classId: 'cls_1',
      teacherId: 'usr_teacher_1',
    },
    {
      id: 'sub_2',
      name: 'Database Systems',
      code: 'SE-204',
      classId: 'cls_1',
      teacherId: 'usr_teacher_2',
    },
    {
      id: 'sub_3',
      name: 'Operating Systems',
      code: 'CS-301',
      classId: 'cls_2',
      teacherId: 'usr_teacher_1',
    },
  ];

  const enrollments: StoredEnrollment[] = [
    { studentId: 'usr_student_1', classId: 'cls_1' },
    { studentId: 'usr_student_2', classId: 'cls_1' },
    { studentId: 'usr_student_3', classId: 'cls_1' },
    { studentId: 'usr_student_4', classId: 'cls_2' },
    { studentId: 'usr_student_5', classId: 'cls_2' },
  ];

  const studentAttendance: StoredStudentAttendance[] = [];
  for (let d = 7; d >= 1; d--) {
    const date = shiftDate(d);
    const statusesForCls1: AttendanceStatus[] =
      d % 3 === 0 ? ['present', 'absent', 'late'] : ['present', 'present', 'absent'];
    ['usr_student_1', 'usr_student_2', 'usr_student_3'].forEach((sid, idx) => {
      const status = sid === 'usr_student_3' && d <= 4 ? 'absent' : statusesForCls1[idx];
      studentAttendance.push({
        id: makeId('att'),
        studentId: sid,
        subjectId: 'sub_1',
        classId: 'cls_1',
        date,
        status,
        remarks: status === 'absent' ? 'Unexcused absence' : '',
        markedBy: 'usr_teacher_1',
        updatedAt: nowIso,
      });
    });

    ['usr_student_4', 'usr_student_5'].forEach((sid, idx) => {
      studentAttendance.push({
        id: makeId('att'),
        studentId: sid,
        subjectId: 'sub_3',
        classId: 'cls_2',
        date,
        status: idx === 1 && d % 2 === 0 ? 'late' : 'present',
        remarks: '',
        markedBy: 'usr_teacher_1',
        updatedAt: nowIso,
      });
    });
  }

  const teacherAttendance: StoredTeacherAttendance[] = [];
  for (let d = 5; d >= 1; d--) {
    const date = shiftDate(d);
    teacherAttendance.push(
      {
        id: makeId('tatt'),
        teacherId: 'usr_teacher_1',
        date,
        status: 'present',
        checkIn: '08:25',
        checkOut: '15:30',
        remarks: '',
      },
      {
        id: makeId('tatt'),
        teacherId: 'usr_teacher_2',
        date,
        status: d === 2 ? 'late' : 'present',
        checkIn: d === 2 ? '09:10' : '08:30',
        checkOut: '15:20',
        remarks: '',
      }
    );
  }

  return {
    users,
    classes,
    subjects,
    enrollments,
    studentAttendance,
    teacherAttendance,
    settings: {
      minAttendanceThreshold: 75,
      instituteName: 'CampusPulse Institute',
    },
  };
}

function readDb(): StoredDatabase {
  try {
    const raw = window.localStorage.getItem(DB_KEY);
    if (raw) {
      return JSON.parse(raw) as StoredDatabase;
    }
  } catch {
    // Re-seed if corrupted
  }
  const seed = createSeedDatabase();
  window.localStorage.setItem(DB_KEY, JSON.stringify(seed));
  return seed;
}

function writeDb(db: StoredDatabase) {
  window.localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function getSessionUserId(): string | null {
  try {
    return window.localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

function setSessionUserId(userId: string | null) {
  if (userId) {
    window.localStorage.setItem(SESSION_KEY, userId);
  } else {
    window.localStorage.removeItem(SESSION_KEY);
  }
}

function sanitizeUser(u: StoredUser) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    rollNo: u.rollNo,
    role: u.role,
    phone: u.phone,
    status: u.status,
  };
}

function requireAuth(db: StoredDatabase, roles?: UserRole[]): StoredUser {
  const uid = getSessionUserId();
  if (!uid) throw new LocalApiError(401, 'Authentication required');
  const user = db.users.find((u) => u.id === uid && u.status === 'active');
  if (!user) throw new LocalApiError(401, 'Session expired. Please sign in again.');
  if (roles && !roles.includes(user.role)) {
    throw new LocalApiError(403, 'You do not have permission for this action');
  }
  return user;
}

function paginate<T>(items: T[], params: URLSearchParams) {
  const page = Math.max(1, Number(params.get('page') || 1));
  const limit = Math.max(1, Math.min(100, Number(params.get('limit') || 20)));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  return {
    data: items.slice(start, start + limit),
    pagination: { total, page, limit, totalPages },
  };
}

export async function handleLocalApiRequest<T = unknown>(
  endpoint: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const [pathname, queryStr = ''] = endpoint.split('?');
  const params = new URLSearchParams(queryStr);
  const body = (options.body || {}) as Record<string, unknown>;
  const db = readDb();

  // Health & Bootstrap
  if (pathname === '/api/health' && method === 'GET') {
    return {
      success: true,
      status: 'ok',
      database: { connected: true, state: 'local-browser' },
    } as T;
  }

  if (pathname === '/api/auth/bootstrap-status' && method === 'GET') {
    const hasAdmin = db.users.some((u) => u.role === 'admin');
    return { success: true, needsBootstrap: !hasAdmin } as T;
  }

  if (pathname === '/api/auth/public-classes' && method === 'GET') {
    return {
      success: true,
      data: db.classes.map((c) => ({
        id: c.id,
        name: c.name,
        section: c.section,
        academicYear: c.academicYear,
      })),
    } as T;
  }

  // Auth routes
  if (pathname === '/api/auth/refresh' && method === 'POST') {
    const uid = getSessionUserId();
    const user = uid ? db.users.find((u) => u.id === uid && u.status === 'active') : null;
    if (!user) throw new LocalApiError(401, 'No refresh session found');
    return {
      success: true,
      accessToken: `local_${user.id}`,
      user: sanitizeUser(user),
    } as T;
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    const identifier = String(body.identifier || '').trim();
    const password = String(body.password || '');
    const user = db.users.find(
      (u) =>
        u.email.toLowerCase() === identifier.toLowerCase() ||
        (u.rollNo && u.rollNo.toUpperCase() === identifier.toUpperCase())
    );
    if (!user || user.password !== password) {
      throw new LocalApiError(401, 'Invalid credentials');
    }
    if (user.status !== 'active') {
      throw new LocalApiError(403, 'Your account is inactive.');
    }
    setSessionUserId(user.id);
    return {
      success: true,
      accessToken: `local_${user.id}`,
      user: sanitizeUser(user),
    } as T;
  }

  if (pathname === '/api/auth/register' && method === 'POST') {
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const role = String(body.role || 'student') as UserRole;
    const rollNo = body.rollNo ? String(body.rollNo).trim().toUpperCase() : null;
    const phone = body.phone ? String(body.phone).trim() : '';
    const classId = body.classId ? String(body.classId).trim() : '';

    if (name.length < 2) throw new LocalApiError(400, 'Name must be at least 2 characters');
    if (!email.includes('@')) throw new LocalApiError(400, 'Valid email is required');
    if (password.length < 6) throw new LocalApiError(400, 'Password must be at least 6 characters');
    if (!['admin', 'teacher', 'student'].includes(role)) {
      throw new LocalApiError(400, 'Invalid role');
    }
    if (role === 'student' && !rollNo) {
      throw new LocalApiError(400, 'Roll Number is required for student accounts');
    }
    if (db.users.some((u) => u.email === email)) {
      throw new LocalApiError(409, 'Email is already registered');
    }
    if (rollNo && db.users.some((u) => u.rollNo === rollNo)) {
      throw new LocalApiError(409, 'Roll Number is already registered');
    }

    const newUser: StoredUser = {
      id: makeId('usr'),
      name,
      email,
      rollNo: role === 'student' ? rollNo : null,
      password,
      role,
      phone,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    db.users.unshift(newUser);
    if (role === 'student' && classId && db.classes.some((c) => c.id === classId)) {
      db.enrollments.push({ studentId: newUser.id, classId });
    }
    writeDb(db);
    setSessionUserId(newUser.id);
    return {
      success: true,
      accessToken: `local_${newUser.id}`,
      user: sanitizeUser(newUser),
    } as T;
  }

  if (pathname === '/api/auth/bootstrap-admin' && method === 'POST') {
    if (db.users.some((u) => u.role === 'admin')) {
      throw new LocalApiError(403, 'Initial admin setup already completed');
    }
    const admin: StoredUser = {
      id: makeId('usr'),
      name: String(body.name || 'Admin').trim(),
      email: String(body.email || '').trim().toLowerCase(),
      rollNo: null,
      password: String(body.password || ''),
      role: 'admin',
      phone: String(body.phone || ''),
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    db.users.unshift(admin);
    writeDb(db);
    setSessionUserId(admin.id);
    return {
      success: true,
      accessToken: `local_${admin.id}`,
      user: sanitizeUser(admin),
    } as T;
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    setSessionUserId(null);
    return { success: true, message: 'Signed out successfully' } as T;
  }

  if (pathname === '/api/auth/change-password' && method === 'POST') {
    const actor = requireAuth(db);
    const currentPassword = String(body.currentPassword || '');
    const newPassword = String(body.newPassword || '');
    if (actor.password !== currentPassword) {
      throw new LocalApiError(400, 'Current password is incorrect');
    }
    if (newPassword.length < 6) {
      throw new LocalApiError(400, 'New password must be at least 6 characters');
    }
    actor.password = newPassword;
    writeDb(db);
    return { success: true, message: 'Password updated successfully' } as T;
  }

  // Settings
  if (pathname === '/api/settings' && method === 'GET') {
    requireAuth(db);
    return { success: true, data: db.settings } as T;
  }

  if (pathname === '/api/settings' && method === 'PUT') {
    requireAuth(db, ['admin']);
    if (body.minAttendanceThreshold !== undefined) {
      db.settings.minAttendanceThreshold = Math.max(
        1,
        Math.min(100, Number(body.minAttendanceThreshold))
      );
    }
    if (body.instituteName !== undefined) {
      db.settings.instituteName = String(body.instituteName).trim() || db.settings.instituteName;
    }
    writeDb(db);
    return { success: true, data: db.settings } as T;
  }

  // Users
  if (pathname === '/api/users' && method === 'GET') {
    requireAuth(db, ['admin']);
    let filtered = [...db.users];
    const role = params.get('role');
    const status = params.get('status');
    const search = (params.get('search') || '').trim().toLowerCase();

    if (role && ['admin', 'teacher', 'student'].includes(role)) {
      filtered = filtered.filter((u) => u.role === role);
    }
    if (status && ['active', 'inactive'].includes(status)) {
      filtered = filtered.filter((u) => u.status === status);
    }
    if (search) {
      filtered = filtered.filter(
        (u) =>
          u.name.toLowerCase().includes(search) ||
          u.email.toLowerCase().includes(search) ||
          (u.rollNo && u.rollNo.toLowerCase().includes(search)) ||
          u.phone.toLowerCase().includes(search)
      );
    }

    const mapped = filtered.map((u) => ({
      ...sanitizeUser(u),
      classes:
        u.role === 'student'
          ? db.enrollments
              .filter((e) => e.studentId === u.id)
              .map((e) => db.classes.find((c) => c.id === e.classId))
              .filter((c): c is StoredClass => Boolean(c))
          : [],
      createdAt: u.createdAt,
    }));

    return { success: true, ...paginate(mapped, params) } as T;
  }

  if (pathname === '/api/users' && method === 'POST') {
    requireAuth(db, ['admin']);
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const role = String(body.role || 'student') as UserRole;
    const rollNo = body.rollNo ? String(body.rollNo).trim().toUpperCase() : null;
    const phone = String(body.phone || '').trim();
    const status = (body.status === 'inactive' ? 'inactive' : 'active') as UserStatus;
    const classId = body.classId ? String(body.classId) : '';

    if (role === 'student' && !rollNo) {
      throw new LocalApiError(400, 'Roll Number is required for student accounts');
    }
    if (db.users.some((u) => u.email === email)) {
      throw new LocalApiError(409, 'Email is already in use');
    }
    if (rollNo && db.users.some((u) => u.rollNo === rollNo)) {
      throw new LocalApiError(409, 'Roll Number is already in use');
    }

    const created: StoredUser = {
      id: makeId('usr'),
      name,
      email,
      rollNo: role === 'student' ? rollNo : null,
      password,
      role,
      phone,
      status,
      createdAt: new Date().toISOString(),
    };
    db.users.unshift(created);
    if (role === 'student' && classId && db.classes.some((c) => c.id === classId)) {
      db.enrollments.push({ studentId: created.id, classId });
    }
    writeDb(db);
    return { success: true, data: sanitizeUser(created) } as T;
  }

  if (pathname.startsWith('/api/users/') && method === 'PATCH') {
    requireAuth(db, ['admin']);
    const id = pathname.replace('/api/users/', '');
    const user = db.users.find((u) => u.id === id);
    if (!user) throw new LocalApiError(404, 'User not found');

    if (body.name !== undefined) user.name = String(body.name).trim();
    if (body.email !== undefined) user.email = String(body.email).trim().toLowerCase();
    if (body.rollNo !== undefined) {
      user.rollNo = body.rollNo ? String(body.rollNo).trim().toUpperCase() : null;
    }
    if (body.role !== undefined) user.role = body.role as UserRole;
    if (body.phone !== undefined) user.phone = String(body.phone || '');
    if (body.status !== undefined) user.status = body.status as UserStatus;
    if (body.password && String(body.password).length >= 6) {
      user.password = String(body.password);
    }
    writeDb(db);
    return { success: true, data: sanitizeUser(user) } as T;
  }

  if (pathname.startsWith('/api/users/') && method === 'DELETE') {
    const actor = requireAuth(db, ['admin']);
    const id = pathname.replace('/api/users/', '');
    if (id === actor.id) {
      throw new LocalApiError(400, 'You cannot delete your own active admin account');
    }
    const target = db.users.find((u) => u.id === id);
    if (!target) throw new LocalApiError(404, 'User not found');
    if (target.role === 'teacher' && db.subjects.some((s) => s.teacherId === id)) {
      throw new LocalApiError(
        409,
        'This teacher is assigned to active subjects. Reassign those subjects before deleting.'
      );
    }
    db.users = db.users.filter((u) => u.id !== id);
    db.enrollments = db.enrollments.filter((e) => e.studentId !== id);
    db.studentAttendance = db.studentAttendance.filter((a) => a.studentId !== id);
    db.teacherAttendance = db.teacherAttendance.filter((a) => a.teacherId !== id);
    writeDb(db);
    return { success: true, message: 'User deleted successfully' } as T;
  }

  // Classes & Enrollments
  if (pathname === '/api/classes' && method === 'GET') {
    const actor = requireAuth(db);
    let items = [...db.classes];
    if (actor.role === 'teacher') {
      const myClassIds = new Set(
        db.subjects.filter((s) => s.teacherId === actor.id).map((s) => s.classId)
      );
      items = items.filter((c) => myClassIds.has(c.id));
    } else if (actor.role === 'student') {
      const myClassIds = new Set(
        db.enrollments.filter((e) => e.studentId === actor.id).map((e) => e.classId)
      );
      items = items.filter((c) => myClassIds.has(c.id));
    }
    const search = (params.get('search') || '').trim().toLowerCase();
    if (search) {
      items = items.filter(
        (c) =>
          c.name.toLowerCase().includes(search) ||
          c.section.toLowerCase().includes(search) ||
          c.academicYear.toLowerCase().includes(search)
      );
    }
    const mapped = items.map((c) => ({
      ...c,
      studentCount: db.enrollments.filter((e) => e.classId === c.id).length,
      subjectCount: db.subjects.filter((s) => s.classId === c.id).length,
    }));
    return { success: true, ...paginate(mapped, params) } as T;
  }

  if (pathname === '/api/classes' && method === 'POST') {
    requireAuth(db, ['admin']);
    const created: StoredClass = {
      id: makeId('cls'),
      name: String(body.name || '').trim(),
      section: String(body.section || '').trim().toUpperCase(),
      academicYear: String(body.academicYear || '').trim(),
      createdAt: new Date().toISOString(),
    };
    db.classes.push(created);
    writeDb(db);
    return {
      success: true,
      data: { ...created, studentCount: 0, subjectCount: 0 },
    } as T;
  }

  const classEnrollMatch = pathname.match(/^\/api\/classes\/([^/]+)\/enroll(?:\/([^/]+))?$/);
  if (classEnrollMatch) {
    const classId = classEnrollMatch[1];
    const studentId = classEnrollMatch[2];
    if (method === 'POST' && !studentId) {
      requireAuth(db, ['admin']);
      const cls = db.classes.find((c) => c.id === classId);
      if (!cls) throw new LocalApiError(404, 'Class not found');
      const ids = Array.isArray(body.studentIds) ? (body.studentIds as string[]) : [];
      for (const sid of ids) {
        if (!db.enrollments.some((e) => e.classId === classId && e.studentId === sid)) {
          db.enrollments.push({ classId, studentId: sid });
        }
      }
      writeDb(db);
      return {
        success: true,
        message: `Enrolled ${ids.length} student(s) into ${cls.name} (${cls.section})`,
      } as T;
    }
    if (method === 'DELETE' && studentId) {
      requireAuth(db, ['admin']);
      db.enrollments = db.enrollments.filter(
        (e) => !(e.classId === classId && e.studentId === studentId)
      );
      writeDb(db);
      return { success: true, message: 'Student removed from class' } as T;
    }
  }

  const classStudentsMatch = pathname.match(/^\/api\/classes\/([^/]+)\/students$/);
  if (classStudentsMatch && method === 'GET') {
    requireAuth(db, ['admin', 'teacher']);
    const classId = classStudentsMatch[1];
    const studentIds = new Set(
      db.enrollments.filter((e) => e.classId === classId).map((e) => e.studentId)
    );
    const students = db.users
      .filter((u) => u.role === 'student' && studentIds.has(u.id))
      .map(sanitizeUser)
      .sort((a, b) => (a.rollNo || a.name).localeCompare(b.rollNo || b.name));
    return { success: true, data: students } as T;
  }

  if (pathname.startsWith('/api/classes/') && method === 'PATCH') {
    requireAuth(db, ['admin']);
    const id = pathname.replace('/api/classes/', '');
    const cls = db.classes.find((c) => c.id === id);
    if (!cls) throw new LocalApiError(404, 'Class not found');
    if (body.name !== undefined) cls.name = String(body.name).trim();
    if (body.section !== undefined) cls.section = String(body.section).trim().toUpperCase();
    if (body.academicYear !== undefined) cls.academicYear = String(body.academicYear).trim();
    writeDb(db);
    return { success: true, data: cls } as T;
  }

  if (pathname.startsWith('/api/classes/') && method === 'DELETE') {
    requireAuth(db, ['admin']);
    const id = pathname.replace('/api/classes/', '');
    if (db.subjects.some((s) => s.classId === id)) {
      throw new LocalApiError(
        409,
        'This class still has subjects assigned. Remove its subjects before deleting.'
      );
    }
    db.classes = db.classes.filter((c) => c.id !== id);
    db.enrollments = db.enrollments.filter((e) => e.classId !== id);
    writeDb(db);
    return { success: true, message: 'Class deleted successfully' } as T;
  }

  // Subjects
  if (pathname === '/api/subjects' && method === 'GET') {
    const actor = requireAuth(db);
    let list = [...db.subjects];
    if (actor.role === 'teacher') {
      list = list.filter((s) => s.teacherId === actor.id);
    } else if (actor.role === 'student') {
      const enrolled = new Set(
        db.enrollments.filter((e) => e.studentId === actor.id).map((e) => e.classId)
      );
      list = list.filter((s) => enrolled.has(s.classId));
    }
    const classId = params.get('classId');
    const teacherId = params.get('teacherId');
    if (classId) list = list.filter((s) => s.classId === classId);
    if (teacherId) list = list.filter((s) => s.teacherId === teacherId);

    const mapped = list.map((s) => {
      const cls = db.classes.find((c) => c.id === s.classId) || null;
      const teacher = db.users.find((u) => u.id === s.teacherId) || null;
      return {
        id: s.id,
        name: s.name,
        code: s.code,
        classId: cls?.id || null,
        classInfo: cls
          ? { id: cls.id, name: cls.name, section: cls.section, academicYear: cls.academicYear }
          : null,
        teacherId: teacher?.id || null,
        teacher: teacher
          ? { id: teacher.id, name: teacher.name, email: teacher.email, phone: teacher.phone }
          : null,
      };
    });
    return { success: true, ...paginate(mapped, params) } as T;
  }

  if (pathname === '/api/subjects' && method === 'POST') {
    requireAuth(db, ['admin']);
    const created: StoredSubject = {
      id: makeId('sub'),
      name: String(body.name || '').trim(),
      code: String(body.code || '').trim().toUpperCase(),
      classId: String(body.classId || ''),
      teacherId: String(body.teacherId || ''),
    };
    db.subjects.push(created);
    writeDb(db);
    return { success: true, data: created } as T;
  }

  if (pathname.startsWith('/api/subjects/') && method === 'PATCH') {
    requireAuth(db, ['admin']);
    const id = pathname.replace('/api/subjects/', '');
    const sub = db.subjects.find((s) => s.id === id);
    if (!sub) throw new LocalApiError(404, 'Subject not found');
    if (body.name !== undefined) sub.name = String(body.name).trim();
    if (body.code !== undefined) sub.code = String(body.code).trim().toUpperCase();
    if (body.classId !== undefined) sub.classId = String(body.classId);
    if (body.teacherId !== undefined) sub.teacherId = String(body.teacherId);
    writeDb(db);
    return { success: true, data: sub } as T;
  }

  if (pathname.startsWith('/api/subjects/') && method === 'DELETE') {
    requireAuth(db, ['admin']);
    const id = pathname.replace('/api/subjects/', '');
    db.subjects = db.subjects.filter((s) => s.id !== id);
    db.studentAttendance = db.studentAttendance.filter((a) => a.subjectId !== id);
    writeDb(db);
    return { success: true, message: 'Subject deleted successfully' } as T;
  }

  // Attendance Sheet & Marking
  if (pathname === '/api/attendance/sheet' && method === 'GET') {
    const actor = requireAuth(db, ['admin', 'teacher']);
    const subjectId = params.get('subjectId') || '';
    const date = params.get('date') || getTodayStr();
    const subject = db.subjects.find((s) => s.id === subjectId);
    if (!subject) throw new LocalApiError(404, 'Subject not found');
    if (actor.role === 'teacher' && subject.teacherId !== actor.id) {
      throw new LocalApiError(403, 'You can only access sheets for your assigned subjects');
    }
    const cls = db.classes.find((c) => c.id === subject.classId);
    if (!cls) throw new LocalApiError(404, 'Class not found');

    const enrolledIds = new Set(
      db.enrollments.filter((e) => e.classId === cls.id).map((e) => e.studentId)
    );
    const students = db.users
      .filter((u) => u.role === 'student' && u.status === 'active' && enrolledIds.has(u.id))
      .sort((a, b) => (a.rollNo || a.name).localeCompare(b.rollNo || b.name))
      .map((s) => {
        const existing = db.studentAttendance.find(
          (a) => a.studentId === s.id && a.subjectId === subject.id && a.date === date
        );
        return {
          studentId: s.id,
          name: s.name,
          email: s.email,
          rollNo: s.rollNo || '',
          status: existing ? existing.status : null,
          remarks: existing?.remarks || '',
          marked: Boolean(existing),
        };
      });

    const serverToday = getTodayStr();
    return {
      success: true,
      data: {
        subject: { id: subject.id, name: subject.name, code: subject.code },
        classInfo: {
          id: cls.id,
          name: cls.name,
          section: cls.section,
          academicYear: cls.academicYear,
        },
        date,
        serverToday,
        isEditable: actor.role === 'admin' || date === serverToday,
        students,
      },
    } as T;
  }

  if (pathname === '/api/attendance/mark' && method === 'POST') {
    const actor = requireAuth(db, ['admin', 'teacher']);
    const subjectId = String(body.subjectId || '');
    const date = String(body.date || getTodayStr());
    const records = Array.isArray(body.records)
      ? (body.records as Array<{ studentId: string; status: AttendanceStatus; remarks?: string }>)
      : [];
    const subject = db.subjects.find((s) => s.id === subjectId);
    if (!subject) throw new LocalApiError(404, 'Subject not found');
    const serverToday = getTodayStr();
    if (actor.role === 'teacher') {
      if (subject.teacherId !== actor.id) {
        throw new LocalApiError(403, 'You are not assigned to this subject');
      }
      if (date !== serverToday) {
        throw new LocalApiError(
          403,
          `Teachers can only mark or edit attendance for today (${serverToday}).`
        );
      }
    }
    const nowIso = new Date().toISOString();
    for (const rec of records) {
      const existing = db.studentAttendance.find(
        (a) => a.studentId === rec.studentId && a.subjectId === subject.id && a.date === date
      );
      if (existing) {
        existing.status = rec.status;
        existing.remarks = rec.remarks || '';
        existing.markedBy = actor.id;
        existing.updatedAt = nowIso;
      } else {
        db.studentAttendance.push({
          id: makeId('att'),
          studentId: rec.studentId,
          subjectId: subject.id,
          classId: subject.classId,
          date,
          status: rec.status,
          remarks: rec.remarks || '',
          markedBy: actor.id,
          updatedAt: nowIso,
        });
      }
    }
    writeDb(db);
    return {
      success: true,
      message: `Saved attendance for ${records.length} student(s) on ${date}`,
    } as T;
  }

  if (pathname === '/api/attendance/student/history' && method === 'GET') {
    const actor = requireAuth(db);
    let rows = [...db.studentAttendance];
    if (actor.role === 'student') {
      rows = rows.filter((r) => r.studentId === actor.id);
    } else if (actor.role === 'teacher') {
      const mySubjectIds = new Set(
        db.subjects.filter((s) => s.teacherId === actor.id).map((s) => s.id)
      );
      rows = rows.filter((r) => mySubjectIds.has(r.subjectId));
    }
    const subjectId = params.get('subjectId');
    const month = params.get('month');
    const date = params.get('date');
    if (subjectId) rows = rows.filter((r) => r.subjectId === subjectId);
    if (date) rows = rows.filter((r) => r.date === date);
    else if (month) rows = rows.filter((r) => r.date.startsWith(`${month}-`));

    rows.sort((a, b) => b.date.localeCompare(a.date));
    const mapped = rows.map((r) => {
      const st = db.users.find((u) => u.id === r.studentId);
      const cls = db.classes.find((c) => c.id === r.classId);
      const sub = db.subjects.find((s) => s.id === r.subjectId);
      const marker = db.users.find((u) => u.id === r.markedBy);
      return {
        id: r.id,
        date: r.date,
        status: r.status,
        remarks: r.remarks,
        student: st
          ? { id: st.id, name: st.name, email: st.email, rollNo: st.rollNo || '' }
          : null,
        classInfo: cls ? { id: cls.id, name: cls.name, section: cls.section } : null,
        subject: sub ? { id: sub.id, name: sub.name, code: sub.code } : null,
        markedBy: marker?.name || '',
      };
    });
    return { success: true, ...paginate(mapped, params) } as T;
  }

  // Teacher Attendance
  if (pathname === '/api/attendance/teachers/daily' && method === 'GET') {
    requireAuth(db, ['admin']);
    const date = params.get('date') || getTodayStr();
    const search = (params.get('search') || '').trim().toLowerCase();
    const teachers = db.users
      .filter(
        (u) =>
          u.role === 'teacher' &&
          u.status === 'active' &&
          (!search ||
            u.name.toLowerCase().includes(search) ||
            u.email.toLowerCase().includes(search))
      )
      .sort((a, b) => a.name.localeCompare(b.name));

    const data = teachers.map((t) => {
      const rec = db.teacherAttendance.find((a) => a.teacherId === t.id && a.date === date);
      return {
        teacherId: t.id,
        name: t.name,
        email: t.email,
        phone: t.phone,
        date,
        status: rec ? rec.status : null,
        checkIn: rec?.checkIn || '',
        checkOut: rec?.checkOut || '',
        remarks: rec?.remarks || '',
      };
    });
    return { success: true, date, data } as T;
  }

  if (pathname === '/api/attendance/teachers' && method === 'GET') {
    const actor = requireAuth(db, ['admin', 'teacher']);
    let logs = [...db.teacherAttendance];
    if (actor.role === 'teacher') {
      logs = logs.filter((l) => l.teacherId === actor.id);
    }
    logs.sort((a, b) => b.date.localeCompare(a.date));
    const mapped = logs.map((l) => {
      const teacher = db.users.find((u) => u.id === l.teacherId);
      return {
        id: l.id,
        date: l.date,
        status: l.status,
        checkIn: l.checkIn,
        checkOut: l.checkOut,
        remarks: l.remarks,
        teacher: teacher
          ? { id: teacher.id, name: teacher.name, email: teacher.email, phone: teacher.phone }
          : null,
      };
    });
    return {
      success: true,
      today: getTodayStr(),
      ...paginate(mapped, params),
    } as T;
  }

  if (pathname === '/api/attendance/teachers/check-in' && method === 'POST') {
    const actor = requireAuth(db, ['teacher']);
    const today = getTodayStr();
    const nowTime = getCurrentTimeStr();
    let rec = db.teacherAttendance.find((a) => a.teacherId === actor.id && a.date === today);
    if (rec && rec.checkIn) {
      return { success: true, message: 'Already checked in today', data: rec } as T;
    }
    if (!rec) {
      rec = {
        id: makeId('tatt'),
        teacherId: actor.id,
        date: today,
        status: 'present',
        checkIn: nowTime,
        checkOut: '',
        remarks: '',
      };
      db.teacherAttendance.push(rec);
    } else {
      rec.checkIn = nowTime;
      rec.status = 'present';
    }
    writeDb(db);
    return { success: true, message: `Checked in at ${nowTime}`, data: rec } as T;
  }

  if (pathname === '/api/attendance/teachers/check-out' && method === 'POST') {
    const actor = requireAuth(db, ['teacher']);
    const today = getTodayStr();
    const nowTime = getCurrentTimeStr();
    const rec = db.teacherAttendance.find((a) => a.teacherId === actor.id && a.date === today);
    if (!rec || !rec.checkIn) {
      throw new LocalApiError(400, 'Please check in first before checking out');
    }
    rec.checkOut = nowTime;
    writeDb(db);
    return { success: true, message: `Checked out at ${nowTime}`, data: rec } as T;
  }

  if (pathname === '/api/attendance/teachers' && method === 'PUT') {
    requireAuth(db, ['admin']);
    const teacherId = String(body.teacherId || '');
    const date = String(body.date || getTodayStr());
    const status = (body.status || 'present') as AttendanceStatus;
    const teacher = db.users.find((u) => u.id === teacherId && u.role === 'teacher');
    if (!teacher) throw new LocalApiError(404, 'Teacher not found');

    let rec = db.teacherAttendance.find((a) => a.teacherId === teacherId && a.date === date);
    if (!rec) {
      rec = {
        id: makeId('tatt'),
        teacherId,
        date,
        status,
        checkIn: String(body.checkIn || ''),
        checkOut: String(body.checkOut || ''),
        remarks: String(body.remarks || ''),
      };
      db.teacherAttendance.push(rec);
    } else {
      rec.status = status;
      rec.checkIn = String(body.checkIn || '');
      rec.checkOut = String(body.checkOut || '');
      rec.remarks = String(body.remarks || '');
    }
    writeDb(db);
    return {
      success: true,
      message: `Teacher attendance saved for ${teacher.name} on ${date}`,
      data: rec,
    } as T;
  }

  // Reports
  if (pathname === '/api/reports/admin-overview' && method === 'GET') {
    requireAuth(db, ['admin']);
    const today = getTodayStr();
    const threshold = db.settings.minAttendanceThreshold;
    const todayLogs = db.studentAttendance.filter((a) => a.date === today);
    const todayCounts = { present: 0, absent: 0, late: 0, leave: 0 };
    for (const l of todayLogs) todayCounts[l.status]++;

    const byDate = new Map<
      string,
      { present: number; late: number; absent: number; leave: number; total: number }
    >();
    for (const a of db.studentAttendance) {
      const entry = byDate.get(a.date) || {
        present: 0,
        late: 0,
        absent: 0,
        leave: 0,
        total: 0,
      };
      entry[a.status]++;
      entry.total++;
      byDate.set(a.date, entry);
    }
    const trend = Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([date, d]) => ({
        date,
        ...d,
        percentage: calcPct(d.present, d.late, d.total),
      }));

    const belowThresholdStudents = db.users
      .filter((u) => u.role === 'student' && u.status === 'active')
      .map((u) => {
        const logs = db.studentAttendance.filter((a) => a.studentId === u.id);
        const counts = { present: 0, late: 0, absent: 0, leave: 0 };
        for (const l of logs) counts[l.status]++;
        const pct = calcPct(counts.present, counts.late, logs.length);
        return {
          studentId: u.id,
          name: u.name,
          email: u.email,
          rollNo: u.rollNo || '',
          ...counts,
          totalClasses: logs.length,
          percentage: pct,
        };
      })
      .filter((s) => s.totalClasses > 0 && s.percentage < threshold)
      .sort((a, b) => a.percentage - b.percentage);

    return {
      success: true,
      data: {
        today,
        threshold,
        instituteName: db.settings.instituteName,
        totals: {
          students: db.users.filter((u) => u.role === 'student' && u.status === 'active').length,
          teachers: db.users.filter((u) => u.role === 'teacher' && u.status === 'active').length,
          classes: db.classes.length,
          subjects: db.subjects.length,
        },
        todayAttendance: {
          ...todayCounts,
          totalMarked: todayLogs.length,
          percentage: calcPct(todayCounts.present, todayCounts.late, todayLogs.length),
          teachersCheckedIn: db.teacherAttendance.filter(
            (t) => t.date === today && (t.status === 'present' || t.status === 'late')
          ).length,
        },
        trend,
        belowThresholdStudents,
      },
    } as T;
  }

  if (pathname === '/api/reports/daily' && method === 'GET') {
    const actor = requireAuth(db, ['admin', 'teacher']);
    const date = params.get('date') || getTodayStr();
    const classId = params.get('classId');
    const subjectId = params.get('subjectId');
    let logs = db.studentAttendance.filter((a) => a.date === date);
    if (actor.role === 'teacher') {
      const mySubs = new Set(
        db.subjects.filter((s) => s.teacherId === actor.id).map((s) => s.id)
      );
      logs = logs.filter((a) => mySubs.has(a.subjectId));
    }
    if (classId) logs = logs.filter((a) => a.classId === classId);
    if (subjectId) logs = logs.filter((a) => a.subjectId === subjectId);

    const summary = { present: 0, absent: 0, late: 0, leave: 0, total: logs.length };
    const rows = logs.map((r) => {
      summary[r.status]++;
      const st = db.users.find((u) => u.id === r.studentId);
      const cls = db.classes.find((c) => c.id === r.classId);
      const sub = db.subjects.find((s) => s.id === r.subjectId);
      return {
        id: r.id,
        date: r.date,
        studentName: st?.name || 'Unknown',
        rollNo: st?.rollNo || '',
        className: cls ? `${cls.name} (${cls.section})` : '',
        subjectName: sub ? `${sub.code} - ${sub.name}` : '',
        status: r.status,
        remarks: r.remarks,
      };
    });

    return {
      success: true,
      data: {
        date,
        summary: {
          ...summary,
          percentage: calcPct(summary.present, summary.late, summary.total),
        },
        rows,
      },
    } as T;
  }

  if (pathname === '/api/reports/monthly' && method === 'GET') {
    const actor = requireAuth(db, ['admin', 'teacher']);
    const month = params.get('month') || getCurrentMonthStr();
    const classId = params.get('classId');
    const subjectId = params.get('subjectId');
    const threshold = db.settings.minAttendanceThreshold;

    let logs = db.studentAttendance.filter((a) => a.date.startsWith(`${month}-`));
    if (actor.role === 'teacher') {
      const mySubs = new Set(
        db.subjects.filter((s) => s.teacherId === actor.id).map((s) => s.id)
      );
      logs = logs.filter((a) => mySubs.has(a.subjectId));
    }
    if (classId) logs = logs.filter((a) => a.classId === classId);
    if (subjectId) logs = logs.filter((a) => a.subjectId === subjectId);

    const byStudent = new Map<
      string,
      { present: number; late: number; absent: number; leave: number; total: number }
    >();
    for (const l of logs) {
      const entry = byStudent.get(l.studentId) || {
        present: 0,
        late: 0,
        absent: 0,
        leave: 0,
        total: 0,
      };
      entry[l.status]++;
      entry.total++;
      byStudent.set(l.studentId, entry);
    }

    const rows = Array.from(byStudent.entries())
      .map(([sid, stats]) => {
        const st = db.users.find((u) => u.id === sid);
        const pct = calcPct(stats.present, stats.late, stats.total);
        return {
          studentId: sid,
          studentName: st?.name || 'Unknown',
          rollNo: st?.rollNo || '',
          email: st?.email || '',
          present: stats.present,
          late: stats.late,
          absent: stats.absent,
          leave: stats.leave,
          totalClasses: stats.total,
          percentage: pct,
          belowThreshold: stats.total > 0 && pct < threshold,
        };
      })
      .sort((a, b) => (a.rollNo || a.studentName).localeCompare(b.rollNo || b.studentName));

    return { success: true, data: { month, threshold, rows } } as T;
  }

  const byClassMatch = pathname.match(/^\/api\/reports\/by-class\/([^/]+)$/);
  if (byClassMatch && method === 'GET') {
    const actor = requireAuth(db, ['admin', 'teacher']);
    const classId = byClassMatch[1];
    const cls = db.classes.find((c) => c.id === classId);
    if (!cls) throw new LocalApiError(404, 'Class not found');
    const month = params.get('month');
    const threshold = db.settings.minAttendanceThreshold;

    let logs = db.studentAttendance.filter((a) => a.classId === classId);
    if (month) logs = logs.filter((a) => a.date.startsWith(`${month}-`));
    if (actor.role === 'teacher') {
      const mySubs = new Set(
        db.subjects.filter((s) => s.teacherId === actor.id).map((s) => s.id)
      );
      logs = logs.filter((a) => mySubs.has(a.subjectId));
    }

    const enrolledIds = db.enrollments.filter((e) => e.classId === classId).map((e) => e.studentId);
    const students = enrolledIds
      .map((sid) => db.users.find((u) => u.id === sid))
      .filter((u): u is StoredUser => Boolean(u))
      .map((u) => {
        const sLogs = logs.filter((l) => l.studentId === u.id);
        const c = { present: 0, late: 0, absent: 0, leave: 0 };
        for (const l of sLogs) c[l.status]++;
        const pct = calcPct(c.present, c.late, sLogs.length);
        return {
          studentId: u.id,
          studentName: u.name,
          rollNo: u.rollNo || '',
          email: u.email,
          ...c,
          totalClasses: sLogs.length,
          percentage: pct,
          belowThreshold: sLogs.length > 0 && pct < threshold,
        };
      });

    const subjects = db.subjects
      .filter((s) => s.classId === classId && (actor.role !== 'teacher' || s.teacherId === actor.id))
      .map((sub) => {
        const subLogs = logs.filter((l) => l.subjectId === sub.id);
        const c = { present: 0, late: 0, absent: 0, leave: 0 };
        for (const l of subLogs) c[l.status]++;
        return {
          subjectId: sub.id,
          name: sub.name,
          code: sub.code,
          ...c,
          totalRecords: subLogs.length,
          percentage: calcPct(c.present, c.late, subLogs.length),
        };
      });

    return {
      success: true,
      data: { classInfo: cls, month, threshold, students, subjects },
    } as T;
  }

  const byStudentMatch = pathname.match(/^\/api\/reports\/by-student\/([^/]+)$/);
  if (byStudentMatch && method === 'GET') {
    const actor = requireAuth(db);
    const reqId = byStudentMatch[1];
    const targetId = reqId === 'me' ? actor.id : reqId;
    if (actor.role === 'student' && targetId !== actor.id) {
      throw new LocalApiError(403, 'Students can only view their own attendance');
    }
    const student = db.users.find((u) => u.id === targetId && u.role === 'student');
    if (!student) throw new LocalApiError(404, 'Student not found');

    const month = params.get('month') || getCurrentMonthStr();
    const threshold = db.settings.minAttendanceThreshold;
    const allLogs = db.studentAttendance.filter((a) => a.studentId === targetId);
    const monthLogs = allLogs.filter((a) => a.date.startsWith(`${month}-`));

    const countStats = (arr: StoredStudentAttendance[]) => {
      const c = { present: 0, late: 0, absent: 0, leave: 0, totalClasses: arr.length };
      for (const l of arr) c[l.status]++;
      return { ...c, percentage: calcPct(c.present, c.late, c.totalClasses) };
    };

    const overall = countStats(allLogs);
    const monthly = countStats(monthLogs);

    const enrolledClassIds = db.enrollments
      .filter((e) => e.studentId === targetId)
      .map((e) => e.classId);
    const classes = enrolledClassIds
      .map((cid) => db.classes.find((c) => c.id === cid))
      .filter((c): c is StoredClass => Boolean(c));

    const relevantSubjectIds = new Set([
      ...db.subjects.filter((s) => enrolledClassIds.includes(s.classId)).map((s) => s.id),
      ...allLogs.map((l) => l.subjectId),
    ]);

    const bySubject = Array.from(relevantSubjectIds)
      .map((sid) => db.subjects.find((s) => s.id === sid))
      .filter((s): s is StoredSubject => Boolean(s))
      .map((sub) => {
        const subLogs = allLogs.filter((l) => l.subjectId === sub.id);
        const stats = countStats(subLogs);
        return {
          subjectId: sub.id,
          name: sub.name,
          code: sub.code,
          ...stats,
          belowThreshold: stats.totalClasses > 0 && stats.percentage < threshold,
        };
      });

    const calendar = monthLogs
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((r) => {
        const sub = db.subjects.find((s) => s.id === r.subjectId);
        return {
          id: r.id,
          date: r.date,
          status: r.status,
          remarks: r.remarks,
          subjectName: sub?.name || '',
          subjectCode: sub?.code || '',
        };
      });

    return {
      success: true,
      data: {
        student: {
          id: student.id,
          name: student.name,
          email: student.email,
          rollNo: student.rollNo || '',
        },
        classes,
        month,
        threshold,
        instituteName: db.settings.instituteName,
        isBelowThreshold: overall.totalClasses > 0 && overall.percentage < threshold,
        overall,
        monthly,
        bySubject,
        calendar,
      },
    } as T;
  }

  if (pathname === '/api/reports/by-teacher' && method === 'GET') {
    const actor = requireAuth(db, ['admin', 'teacher']);
    const month = params.get('month') || getCurrentMonthStr();
    const teacherIdFilter = actor.role === 'teacher' ? actor.id : params.get('teacherId');

    const teachers = db.users
      .filter(
        (u) =>
          u.role === 'teacher' &&
          u.status === 'active' &&
          (!teacherIdFilter || u.id === teacherIdFilter)
      )
      .sort((a, b) => a.name.localeCompare(b.name));

    const summary = teachers.map((t) => {
      const logs = db.teacherAttendance.filter(
        (a) => a.teacherId === t.id && a.date.startsWith(`${month}-`)
      );
      const c = { present: 0, late: 0, absent: 0, leave: 0 };
      for (const l of logs) c[l.status]++;
      return {
        teacherId: t.id,
        name: t.name,
        email: t.email,
        ...c,
        totalDays: logs.length,
        percentage: calcPct(c.present, c.late, logs.length),
      };
    });

    return { success: true, data: { month, summary, logs: [] } } as T;
  }

  throw new LocalApiError(404, `Endpoint not found: ${pathname}`);
}

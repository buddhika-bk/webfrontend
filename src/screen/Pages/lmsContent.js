// Everything the LMS System page says and shows.
// Facts come from the client guide: public/documents/lms-system-guide.pdf
import {
  FiAward, FiBarChart2, FiBell, FiBookOpen, FiCalendar, FiCheckSquare, FiClipboard, FiEdit3,
  FiEye, FiHome, FiLock, FiMessageSquare, FiPlayCircle, FiShield, FiTrendingUp, FiUsers,
} from 'react-icons/fi';

const shot = (name) => `/images/lms-system/${name}.webp`;

export const roles = [
  {
    key: 'office', name: 'School office', icon: FiHome,
    line: 'Opens accounts, sets up classes and subjects, sees reports.',
    can: ['Approve new students and pick their class', 'Import a whole class from a list', 'Set years, terms, grades, classes, subjects and the timetable', 'Download six reports as PDF, Excel or CSV'],
    shots: [['People and accounts', shot('people')], ['School setup', shot('school-setup')], ['Reports', shot('reports')], ['Roles and permissions', shot('permissions')]],
  },
  {
    key: 'teacher', name: 'Teacher', icon: FiEdit3,
    line: 'Makes courses, lessons and tests. Takes attendance and gives marks.',
    can: ['Build lessons with text, video and tutes, then publish or schedule them', 'Write a question once and use it in many tests', 'Mark written work and release it when ready', 'Take the class register and keep a monthly record'],
    shots: [['Course', shot('teacher-course')], ['Lesson editor', shot('edit-lesson')], ['Test builder', shot('edit-test')], ['Marking', shot('marking')], ['Gradebook', shot('gradebook')], ['Register', shot('register')], ['Monthly record', shot('monthly-record')]],
  },
  {
    key: 'student', name: 'Student', icon: FiAward,
    line: 'Learns, hands in work, takes tests and sees progress.',
    can: ['Start each day from a dashboard that shows what is waiting', 'Watch, read and mark lessons complete', 'Take timed tests where answers save as you go', 'See strong and weak areas on one page'],
    shots: [['Dashboard', shot('dashboard')], ['Coming up', shot('coming-up')], ['Courses', shot('courses')], ['Course', shot('course')], ['Lesson', shot('lesson')], ['Tests', shot('tests')], ['Assignments', shot('assignments')], ['Progress', shot('progress')], ['Knowledge level', shot('knowledge')], ['Work', shot('work')], ['Time on lessons', shot('lesson-time')], ['Attendance', shot('attendance-record')], ['Calendar', shot('calendar')], ['Timetable', shot('timetable')], ['Messages', shot('messages')], ['News', shot('news')]],
  },
  {
    key: 'parent', name: 'Parent', icon: FiUsers,
    line: 'Follows each child and writes to the teachers.',
    can: ['Use one account for all your children', 'Link a child with a code from the school', 'See lessons, marks, attendance and knowledge level', 'Message a teacher from the progress page'],
    shots: [['Parent dashboard', shot('parent')]],
  },
  {
    key: 'auditor', name: 'Auditor', icon: FiEye,
    line: 'Looks at accounts, reports and records, but changes nothing.',
    can: ['View people, courses and reports', 'Open the audit log of important changes', 'Check sign-ins, including failed tries', 'Work with read-only access'],
    shots: [['Reports', shot('reports')], ['People and accounts', shot('people')]],
  },
];

// The order matters: each step makes the next one possible.
export const steps = [
  ['Set up the school', 'Add the year, grades, classes and subjects.', 'School office', 'office'],
  ['Let people in', 'Approve students, add teachers, link parents.', 'School office', 'office'],
  ['Build the course', 'Add lessons, videos and tutes, then publish.', 'Teacher', 'teacher'],
  ['Learn', 'Watch, read and mark lessons complete.', 'Student', 'student'],
  ['Show what you know', 'Take tests and hand in assignments.', 'Student', 'student'],
  ['Mark and release', 'The system marks most answers. The teacher checks and releases.', 'Teacher', 'teacher'],
  ['See progress', 'Marks, attendance and strong or weak areas appear.', 'Student and parent', 'student'],
  ['Report and improve', 'Find who needs help and download reports.', 'Office and teacher', 'parent'],
];

export const functions = [
  [FiBookOpen, 'Courses and lessons', 'A course is a book. Modules are its chapters and lessons are its pages.'],
  [FiPlayCircle, 'Video lessons and tutes', 'Upload MP4 or WebM, paste a YouTube link, and add PDFs to read or print.'],
  [FiCheckSquare, 'Tests that mark themselves', 'A question bank, random pools, time limits and extra time for students who need it.'],
  [FiEdit3, 'Assignments and feedback', 'Due dates, late rules, written feedback, and a way to send work back for changes.'],
  [FiClipboard, 'Attendance by class', 'Present, late, absent or excused, with a monthly record you can download to Excel.'],
  [FiTrendingUp, 'Progress and knowledge level', 'Lessons finished, work handed in, attendance, study time and strength by topic.'],
  [FiCalendar, 'Calendar and timetable', 'Lessons, due dates, tests, events and the weekly timetable together.'],
  [FiMessageSquare, 'Messages and news', 'Private chat between teacher, student and parent, plus school announcements.'],
  [FiBarChart2, 'Reports', 'Class performance, student results, course activity, missing work, attendance and enrolment.'],
  [FiShield, 'Safe sign-in and records', 'Email codes, optional two-step sign-in and a log of every important change.'],
];

export const safeguards = [
  [FiLock, 'Own records only', 'Students see only their own work. Parents see only the children linked to them.'],
  [FiUsers, 'Approved by the office', 'A new student waits until the school office accepts them.'],
  [FiBell, 'Released, not leaked', 'Nobody sees a mark until the teacher releases it.'],
  [FiShield, 'Marks keep their history', 'A changed mark asks for a reason and keeps the old one.'],
];

export const faqs = [
  ['What is LMS System?', 'It is WebPoint.lk’s learning management system for schools and classes. Lessons, tests, marks, attendance and messages live in one place for the school office, teachers, students, parents and auditors.'],
  ['Do we need to install anything?', 'No. It opens in a web browser on a computer or a phone. The menu sits on the left on a computer and along the bottom on a phone.'],
  ['How do students get an account?', 'A student fills in a form and confirms their email with a 6-digit code. The school office then picks the class and courses and approves them. The office can also add people one by one or import a whole class.'],
  ['How does a parent follow a child?', 'The school office creates a code for one child. The parent signs up, types the code on the dashboard and sees that child’s lessons, marks and attendance. One parent account can hold several children.'],
  ['Does it mark tests by itself?', 'Most answers, such as single answer and true or false, are marked by the system. Teachers mark written answers. Students see their marks only after the teacher releases them.'],
  ['Is the demo on this page the real system?', 'It is a sample that runs only in your browser. Nothing you type is sent or saved, and it resets when you reload. Ask us for a guided demo or a free trial to use the real system.'],
  ['What does it cost?', 'Plans start at LKR 8,999 per month. We confirm the final price with you based on your number of students and teachers, setup, training and support.'],
];

// ── sample data for the demo ─────────────────────────────────
export const modules = [
  ['People', [['The woman who mends umbrellas', 45], ['Describing character', 45]]],
  ['On Your Way', [['Reading signs, tickets and timetables', 35], ['Past continuous and simple past', 45]]],
  ['Let’s Talk', [['Keeping a conversation going', 40], ['Question tags', 40]]],
];

export const lessonNotes = {
  'The woman who mends umbrellas': 'Read the story of a woman who repairs umbrellas beside the market. Find three words that describe her work.',
  'Describing character': 'Use an adjective and a reason: “She is patient because she explains every step.”',
  'Reading signs, tickets and timetables': 'Look for the time, the place and the platform before you read the small print.',
  'Past continuous and simple past': 'Use the past continuous for the background, and the simple past for what happened. “I was waiting for the bus when it began to rain.”',
  'Keeping a conversation going': 'Answer, add one detail, then ask a question back. “Yes, I went to Galle. The fort was busy. Have you been there?”',
  'Question tags': 'A positive sentence takes a negative tag, and a negative sentence takes a positive one. “You live in Galle, don’t you?”',
};

export const quiz = [
  { q: 'I was waiting for the bus when it ___ to rain.', options: ['begins', 'began', 'was beginning'], answer: 1 },
  { q: '___ people came, so the hall was nearly empty.', options: ['A few', 'Many', 'Few'], answer: 2 },
  { q: 'You live in Galle, ___?', options: ['don’t you', 'do you', 'aren’t you'], answer: 0 },
];

export const areas = [['Vocabulary', 100, 4], ['Grammar', 75, 4], ['Writing', 75, 5], ['Reading', 66.7, 6], ['Speaking', 33.3, 3]];

export const classList = ['Amaya Silva', 'Fathima Rizwan', 'Nimal Rathnayake', 'Tharindu Bandara'];

// present, late, absent, excused so far this term
export const attendanceSoFar = {
  'Amaya Silva': [39, 5, 5, 1], 'Fathima Rizwan': [44, 3, 3, 0], 'Nimal Rathnayake': [47, 2, 1, 0], 'Tharindu Bandara': [42, 4, 3, 1],
};

export const calendar = { 3: ['Quantifiers and advice', 'lesson'], 8: ['Two roads after school', 'lesson'], 12: ['Term 1 test', 'test'], 18: ['Describe someone', 'due'], 22: ['Word diary, week 6', 'due'], 23: ['Ten-minute check', 'test'], 30: ['One-minute talk', 'due'] };

export const firstMessages = [
  ['student', 'Good afternoon, sir. I am not sure when to use “a few” and when to use “few”.'],
  ['teacher', '“A few” means some. “Few” means not enough: few people came.'],
];

export const news = [
  ['Bring a sign from your town', 'English Grade 10', 'Copy one public sign or notice into your exercise book for the next lesson.'],
  ['Term 1 parent meeting', 'Whole school', 'Parents and guardians are invited to the main hall. Teachers will be available to talk about progress.'],
];

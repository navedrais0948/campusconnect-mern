import User from '../models/User.js';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Announcement from '../models/Announcement.js';
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [
    totalStudents,
    totalEvents,
    upcomingEvents,
    totalRegistrations,
    totalAnnouncements,
    recentEvents,
    recentRegistrations,
    categoryBreakdown,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Event.countDocuments(),
    Event.countDocuments({ status: { $in: ['upcoming', 'ongoing'] }, date: { $gte: startOfToday } }),
    Registration.countDocuments({ status: 'registered' }),
    Announcement.countDocuments(),
    Event.find().sort({ createdAt: -1 }).limit(5).select('title category date venue capacity status'),
    Registration.find({ status: 'registered' })
      .sort({ registeredAt: -1 })
      .limit(6)
      .populate('student', 'name email studentId department')
      .populate('event', 'title category date'),
    Event.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  // Attach active counts for recent events
  const eventIds = recentEvents.map((e) => e._id);
  const regCounts = await Registration.aggregate([
    { $match: { event: { $in: eventIds }, status: 'registered' } },
    { $group: { _id: '$event', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(regCounts.map((c) => [c._id.toString(), c.count]));

  const recentEventsWithCounts = recentEvents.map((event) => ({
    ...event.toJSON(),
    registrationCount: countMap.get(event._id.toString()) || 0,
  }));

  const upcomingAll = await Event.find({
    status: { $in: ['upcoming', 'ongoing'] },
    date: { $gte: startOfToday },
  }).select('title category date venue capacity status');
  const upcomingIds = upcomingAll.map((e) => e._id);
  const upcomingCounts = await Registration.aggregate([
    { $match: { event: { $in: upcomingIds }, status: 'registered' } },
    { $group: { _id: '$event', count: { $sum: 1 } } },
  ]);
  const upcomingCountMap = new Map(upcomingCounts.map((c) => [c._id.toString(), c.count]));
  const nearlyFullEvents = upcomingAll
    .map((event) => {
      const registrationCount = upcomingCountMap.get(event._id.toString()) || 0;
      const fillPct = Math.round((registrationCount / (event.capacity || 1)) * 100);
      return { ...event.toJSON(), registrationCount, fillPct };
    })
    .filter((e) => e.fillPct >= 80)
    .sort((a, b) => b.fillPct - a.fillPct)
    .slice(0, 5);

  res.json({
    success: true,
    data: {
      stats: {
        totalStudents,
        totalEvents,
        upcomingEvents,
        totalRegistrations,
        totalAnnouncements,
      },
      recentEvents: recentEventsWithCounts,
      recentRegistrations: recentRegistrations.filter((r) => r.event && r.student),
      categoryBreakdown: categoryBreakdown.map((c) => ({
        category: c._id,
        count: c.count,
      })),
      nearlyFullEvents,
    },
  });
});

export const getStudents = asyncHandler(async (req, res) => {
  const { search, department, year, page = 1, limit = 25 } = req.query;
  const filter = { role: 'student' };

  if (department && department !== 'all') {
    const escapedDept = department.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.department = new RegExp(`^${escapedDept}$`, 'i');
  }

  if (year && year !== 'all') {
    filter.year = year;
  }

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ name: regex }, { email: regex }, { studentId: regex }, { department: regex }];
  }

  const parsedLimit = Math.min(100, Math.max(1, Number(limit) || 25));
  const parsedPage = Math.max(1, Number(page) || 1);
  const skip = (parsedPage - 1) * parsedLimit;

  const [students, total, departments] = await Promise.all([
    User.find(filter)
      .select('name email studentId department year phone createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parsedLimit),
    User.countDocuments(filter),
    User.distinct('department', { role: 'student', department: { $ne: '' } }),
  ]);

  const studentIds = students.map((s) => s._id);
  const regCounts = await Registration.aggregate([
    { $match: { student: { $in: studentIds }, status: 'registered' } },
    { $group: { _id: '$student', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(regCounts.map((r) => [r._id.toString(), r.count]));

  res.json({
    success: true,
    data: {
      students: students.map((s) => ({
        ...s.toJSON(),
        activeRegistrations: countMap.get(s._id.toString()) || 0,
      })),
      departments: departments.sort(),
      pagination: {
        total,
        page: parsedPage,
        limit: parsedLimit,
        pages: Math.ceil(total / parsedLimit) || 1,
      },
    },
  });
});

export const getStudentRegistrations = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid student ID.');
  }

  const student = await User.findOne({ _id: id, role: 'student' }).select(
    'name email studentId department year phone bio createdAt'
  );
  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }

  const registrations = await Registration.find({ student: student._id })
    .populate('event', 'title category date startTime venue status')
    .sort({ registeredAt: -1 });

  res.json({
    success: true,
    data: {
      student,
      registrations: registrations.filter((r) => r.event !== null),
    },
  });
});

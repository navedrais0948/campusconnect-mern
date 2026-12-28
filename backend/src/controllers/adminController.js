import User from '../models/User.js';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Announcement from '../models/Announcement.js';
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
    },
  });
});

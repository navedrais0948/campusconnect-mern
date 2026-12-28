import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Announcement from '../models/Announcement.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const attachRegistrationMeta = async (events, currentUser = null) => {
  if (!events.length) return [];
  const eventIds = events.map((e) => e._id);

  const counts = await Registration.aggregate([
    { $match: { event: { $in: eventIds }, status: 'registered' } },
    { $group: { _id: '$event', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

  let userRegMap = new Map();
  if (currentUser) {
    const userRegs = await Registration.find({
      student: currentUser._id,
      event: { $in: eventIds },
      status: 'registered',
    }).select('event _id status');
    userRegMap = new Map(userRegs.map((r) => [r.event.toString(), r._id.toString()]));
  }

  return events.map((event) => {
    const obj = typeof event.toJSON === 'function' ? event.toJSON() : event;
    const registrationCount = countMap.get(obj._id.toString()) || 0;
    const seatsLeft = Math.max(0, obj.capacity - registrationCount);
    const userRegistrationId = userRegMap.get(obj._id.toString()) || null;
    return {
      ...obj,
      registrationCount,
      seatsLeft,
      isFull: seatsLeft === 0,
      isRegistered: Boolean(userRegistrationId),
      userRegistrationId,
    };
  });
};

export const getEvents = asyncHandler(async (req, res) => {
  const { search, category, status, upcoming, featured, limit = 50, page = 1, sort = 'date_asc' } = req.query;

  const filter = {};

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (upcoming === 'true') {
    filter.status = { $in: ['upcoming', 'ongoing'] };
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    filter.date = { $gte: startOfToday };
  }

  if (featured === 'true') {
    filter.featured = true;
  }

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ title: regex }, { description: regex }, { venue: regex }, { organizer: regex }];
  }

  const sortMap = {
    date_asc: { date: 1, createdAt: -1 },
    date_desc: { date: -1, createdAt: -1 },
    newest: { createdAt: -1 },
    title: { title: 1 },
  };
  const sortOption = sortMap[sort] || sortMap.date_asc;

  const parsedLimit = Math.min(100, Math.max(1, Number(limit) || 50));
  const parsedPage = Math.max(1, Number(page) || 1);
  const skip = (parsedPage - 1) * parsedLimit;

  const [events, total] = await Promise.all([
    Event.find(filter)
      .populate('createdBy', 'name email')
      .sort(sortOption)
      .skip(skip)
      .limit(parsedLimit),
    Event.countDocuments(filter),
  ]);

  const enrichedEvents = await attachRegistrationMeta(events, req.user);

  res.json({
    success: true,
    data: {
      events: enrichedEvents,
      pagination: {
        total,
        page: parsedPage,
        limit: parsedLimit,
        pages: Math.ceil(total / parsedLimit) || 1,
      },
    },
  });
});

export const getEventById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid event ID.');
  }

  const event = await Event.findById(id).populate('createdBy', 'name email');
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  const [enriched] = await attachRegistrationMeta([event], req.user);

  res.json({
    success: true,
    data: { event: enriched },
  });
});

export const createEvent = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    category,
    date,
    startTime,
    endTime,
    venue,
    organizer,
    capacity,
    registrationDeadline,
    imageUrl,
    status,
    featured,
  } = req.body;

  const event = await Event.create({
    title,
    description,
    category,
    date,
    startTime,
    endTime: endTime || '',
    venue,
    organizer,
    capacity: Number(capacity),
    registrationDeadline: registrationDeadline || null,
    imageUrl: imageUrl || '',
    status: status || 'upcoming',
    featured: Boolean(featured),
    createdBy: req.user._id,
  });

  const populated = await event.populate('createdBy', 'name email');
  const [enriched] = await attachRegistrationMeta([populated], req.user);

  res.status(201).json({
    success: true,
    message: 'Event created successfully.',
    data: { event: enriched },
  });
});

export const updateEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid event ID.');
  }

  const event = await Event.findById(id);
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  const allowedFields = [
    'title',
    'description',
    'category',
    'date',
    'startTime',
    'endTime',
    'venue',
    'organizer',
    'capacity',
    'registrationDeadline',
    'imageUrl',
    'status',
    'featured',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      if (field === 'registrationDeadline' && req.body[field] === '') {
        event[field] = null;
      } else if (field === 'capacity') {
        event[field] = Number(req.body[field]);
      } else {
        event[field] = req.body[field];
      }
    }
  }

  const activeCount = await Registration.countDocuments({
    event: event._id,
    status: 'registered',
  });
  if (event.capacity < activeCount) {
    throw new ApiError(
      400,
      `Capacity cannot be less than the current number of registered students (${activeCount}).`
    );
  }

  await event.save();
  const populated = await event.populate('createdBy', 'name email');
  const [enriched] = await attachRegistrationMeta([populated], req.user);

  res.json({
    success: true,
    message: 'Event updated successfully.',
    data: { event: enriched },
  });
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid event ID.');
  }

  const event = await Event.findById(id);
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  await Promise.all([
    Registration.deleteMany({ event: event._id }),
    Announcement.updateMany({ event: event._id }, { $set: { event: null } }),
    event.deleteOne(),
  ]);

  res.json({
    success: true,
    message: 'Event and its associated registrations deleted successfully.',
  });
});

export const getEventRegistrations = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid event ID.');
  }

  const event = await Event.findById(id);
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  const statusFilter = req.query.status;
  const query = { event: event._id };
  if (statusFilter === 'registered' || statusFilter === 'cancelled') {
    query.status = statusFilter;
  }

  const registrations = await Registration.find(query)
    .populate('student', 'name email studentId department year phone createdAt')
    .sort({ registeredAt: -1 });

  const activeCount = registrations.filter((r) => r.status === 'registered').length;

  res.json({
    success: true,
    data: {
      event: {
        ...event.toJSON(),
        registrationCount: activeCount,
        seatsLeft: Math.max(0, event.capacity - activeCount),
      },
      registrations,
    },
  });
});

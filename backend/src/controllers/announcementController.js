import mongoose from 'mongoose';
import Announcement from '../models/Announcement.js';
import Event from '../models/Event.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAnnouncements = asyncHandler(async (req, res) => {
  const { category, search, event, limit = 50 } = req.query;
  const filter = {};

  if (category && category !== 'all') {
    filter.category = category;
  }

  if (event && mongoose.Types.ObjectId.isValid(event)) {
    filter.event = event;
  }

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ title: regex }, { content: regex }];
  }

  const parsedLimit = Math.min(100, Math.max(1, Number(limit) || 50));

  const announcements = await Announcement.find(filter)
    .populate('createdBy', 'name role')
    .populate('event', 'title date venue category')
    .sort({ pinned: -1, createdAt: -1 })
    .limit(parsedLimit);

  res.json({
    success: true,
    data: { announcements },
  });
});

export const getAnnouncementById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid announcement ID.');
  }

  const announcement = await Announcement.findById(id)
    .populate('createdBy', 'name role')
    .populate('event', 'title date venue category');

  if (!announcement) {
    throw new ApiError(404, 'Announcement not found.');
  }

  res.json({
    success: true,
    data: { announcement },
  });
});

export const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, content, category, pinned, event } = req.body;

  let linkedEvent = null;
  if (event) {
    if (!mongoose.Types.ObjectId.isValid(event)) {
      throw new ApiError(400, 'Invalid linked event ID.');
    }
    const foundEvent = await Event.findById(event);
    if (!foundEvent) {
      throw new ApiError(404, 'Linked event not found.');
    }
    linkedEvent = foundEvent._id;
  }

  const announcement = await Announcement.create({
    title,
    content,
    category: category || 'general',
    pinned: Boolean(pinned),
    event: linkedEvent,
    createdBy: req.user._id,
  });

  const populated = await announcement.populate([
    { path: 'createdBy', select: 'name role' },
    { path: 'event', select: 'title date venue category' },
  ]);

  res.status(201).json({
    success: true,
    message: 'Announcement published successfully.',
    data: { announcement: populated },
  });
});

export const updateAnnouncement = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid announcement ID.');
  }

  const announcement = await Announcement.findById(id);
  if (!announcement) {
    throw new ApiError(404, 'Announcement not found.');
  }

  const { title, content, category, pinned, event } = req.body;
  if (title !== undefined) announcement.title = title;
  if (content !== undefined) announcement.content = content;
  if (category !== undefined) announcement.category = category;
  if (pinned !== undefined) announcement.pinned = Boolean(pinned);
  if (event !== undefined) {
    if (!event) {
      announcement.event = null;
    } else {
      if (!mongoose.Types.ObjectId.isValid(event)) {
        throw new ApiError(400, 'Invalid linked event ID.');
      }
      const foundEvent = await Event.findById(event);
      if (!foundEvent) {
        throw new ApiError(404, 'Linked event not found.');
      }
      announcement.event = foundEvent._id;
    }
  }

  await announcement.save();
  const populated = await announcement.populate([
    { path: 'createdBy', select: 'name role' },
    { path: 'event', select: 'title date venue category' },
  ]);

  res.json({
    success: true,
    message: 'Announcement updated successfully.',
    data: { announcement: populated },
  });
});

export const deleteAnnouncement = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid announcement ID.');
  }

  const announcement = await Announcement.findById(id);
  if (!announcement) {
    throw new ApiError(404, 'Announcement not found.');
  }

  await announcement.deleteOne();

  res.json({
    success: true,
    message: 'Announcement deleted successfully.',
  });
});

import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const registerForEvent = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(eventId)) {
    throw new ApiError(400, 'Invalid event ID.');
  }

  const event = await Event.findById(eventId);
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  if (event.status === 'cancelled') {
    throw new ApiError(400, 'Registrations are closed because this event has been cancelled.');
  }
  if (event.status === 'completed') {
    throw new ApiError(400, 'This event has already ended.');
  }

  if (event.registrationDeadline && new Date(event.registrationDeadline) < new Date()) {
    throw new ApiError(400, 'The registration deadline for this event has passed.');
  }

  const existing = await Registration.findOne({
    event: event._id,
    student: req.user._id,
  });

  if (existing && existing.status === 'registered') {
    throw new ApiError(409, 'You are already registered for this event.');
  }

  const activeCount = await Registration.countDocuments({
    event: event._id,
    status: 'registered',
  });
  if (activeCount >= event.capacity) {
    throw new ApiError(400, 'This event is already at full capacity.');
  }

  let registration;
  if (existing && existing.status === 'cancelled') {
    existing.status = 'registered';
    existing.registeredAt = new Date();
    existing.cancelledAt = null;
    await existing.save();
    registration = existing;
  } else {
    registration = await Registration.create({
      event: event._id,
      student: req.user._id,
      status: 'registered',
      registeredAt: new Date(),
    });
  }

  const populated = await registration.populate('event');

  res.status(201).json({
    success: true,
    message: `Successfully registered for "${event.title}".`,
    data: { registration: populated },
  });
});

export const getMyRegistrations = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = { student: req.user._id };
  if (status === 'registered' || status === 'cancelled') {
    filter.status = status;
  }

  const registrations = await Registration.find(filter)
    .populate({
      path: 'event',
      select: 'title description category date startTime endTime venue organizer capacity status imageUrl registrationDeadline',
    })
    .sort({ registeredAt: -1 });

  // Filter out orphaned registrations if an event was deleted externally
  const validRegistrations = registrations.filter((r) => r.event !== null);

  res.json({
    success: true,
    data: { registrations: validRegistrations },
  });
});

export const cancelRegistration = asyncHandler(async (req, res) => {
  const { registrationId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(registrationId)) {
    throw new ApiError(400, 'Invalid registration ID.');
  }

  const registration = await Registration.findById(registrationId).populate('event');
  if (!registration) {
    throw new ApiError(404, 'Registration not found.');
  }

  if (
    registration.student.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    throw new ApiError(403, 'You can only cancel your own event registrations.');
  }

  if (registration.status === 'cancelled') {
    throw new ApiError(400, 'This registration has already been cancelled.');
  }

  if (registration.event && registration.event.status === 'completed' && req.user.role !== 'admin') {
    throw new ApiError(400, 'Cannot cancel registration for a completed event.');
  }

  registration.status = 'cancelled';
  registration.cancelledAt = new Date();
  await registration.save();

  res.json({
    success: true,
    message: 'Registration cancelled successfully.',
    data: { registration },
  });
});

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Event from '../models/Event.js';
import Announcement from '../models/Announcement.js';

dotenv.config();

const daysFromNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(0, 0, 0, 0);
  return d;
};

const sampleEvents = [
  {
    title: '[Sample] Annual Campus Hackathon 2027',
    description:
      'A 24-hour collaborative coding marathon where student teams design and prototype solutions for campus sustainability, accessibility, and student life. Mentors, snacks, and demo booths are provided. Note: This is sample placeholder data for local testing.',
    category: 'Hackathon',
    date: daysFromNow(14),
    startTime: '09:00 AM',
    endTime: '09:00 AM (+1 day)',
    venue: 'Innovation Center, Hall A',
    organizer: 'Computer Science Society (Sample)',
    capacity: 120,
    registrationDeadline: daysFromNow(12),
    imageUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
    status: 'upcoming',
    featured: true,
  },
  {
    title: '[Sample] UI/UX Design Systems Workshop',
    description:
      'Hands-on afternoon workshop covering wireframing, accessible color palettes, responsive grid layouts, and component handoff workflows using modern web tools. Bring your laptop. Note: Sample placeholder data for local testing.',
    category: 'Workshop',
    date: daysFromNow(7),
    startTime: '02:00 PM',
    endTime: '05:00 PM',
    venue: 'Design Studio 204',
    organizer: 'Digital Makers Club (Sample)',
    capacity: 45,
    registrationDeadline: daysFromNow(5),
    imageUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80',
    status: 'upcoming',
    featured: true,
  },
  {
    title: '[Sample] Spring Acoustic & Cultural Evening',
    description:
      'An open-air evening celebrating student musicians, spoken word poets, and cultural dance ensembles across campus. Open to all students. Note: Sample placeholder data for local testing.',
    category: 'Cultural',
    date: daysFromNow(21),
    startTime: '05:30 PM',
    endTime: '09:00 PM',
    venue: 'Central Amphitheatre',
    organizer: 'Cultural Committee (Sample)',
    capacity: 300,
    registrationDeadline: daysFromNow(20),
    imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    status: 'upcoming',
    featured: true,
  },
  {
    title: '[Sample] Cloud Computing & Career Pathways Seminar',
    description:
      'Industry engineers and alumni discuss modern backend architectures, internships, and preparing strong project portfolios. Includes an open Q&A session. Note: Sample placeholder data for local testing.',
    category: 'Seminar',
    date: daysFromNow(10),
    startTime: '11:00 AM',
    endTime: '01:00 PM',
    venue: 'Main Auditorium',
    organizer: 'Career Development Cell (Sample)',
    capacity: 200,
    registrationDeadline: daysFromNow(9),
    imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
    status: 'upcoming',
    featured: false,
  },
  {
    title: '[Sample] Inter-Department Futsal Friendly',
    description:
      'Friendly weekend 5-a-side futsal tournament open to mixed department squads. Spectators are welcome and refreshments will be available near the court. Note: Sample placeholder data for local testing.',
    category: 'Sports',
    date: daysFromNow(18),
    startTime: '04:00 PM',
    endTime: '07:30 PM',
    venue: 'University Sports Complex',
    organizer: 'Athletics Board (Sample)',
    capacity: 80,
    registrationDeadline: daysFromNow(16),
    imageUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
    status: 'upcoming',
    featured: false,
  },
  {
    title: '[Sample] Intro to Robotics & Arduino Lab',
    description:
      'Beginner-friendly technical session demonstrating sensors, microcontrollers, and basic automation circuits. All starter kits are supplied for the duration of the lab. Note: Sample placeholder data for local testing.',
    category: 'Technical',
    date: daysFromNow(26),
    startTime: '01:30 PM',
    endTime: '04:30 PM',
    venue: 'Engineering Block B, Lab 102',
    organizer: 'Robotics Collective (Sample)',
    capacity: 35,
    registrationDeadline: daysFromNow(24),
    imageUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80',
    status: 'upcoming',
    featured: false,
  },
];

const sampleAnnouncements = [
  {
    title: '[Sample] Welcome to CampusConnect!',
    content:
      'This sample announcement demonstrates how pinned campus notices appear on the platform. Once your administrator logs in, you can edit or delete these entries and publish official updates.',
    category: 'general',
    pinned: true,
  },
  {
    title: '[Sample] Registration Reminders for Upcoming Workshops',
    content:
      'Seats for hands-on workshops are limited and assigned on a first-come, first-served basis. Please cancel your registration early if your schedule changes so another student can join.',
    category: 'event',
    pinned: false,
  },
  {
    title: '[Sample] Mid-Semester Study Room Hours Extended',
    content:
      'Sample notice: Library reading halls and collaborative study pods remain open late during assessment weeks. Check with your actual college administration for official schedules.',
    category: 'academic',
    pinned: false,
  },
];

async function seedSampleData() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('Error: MONGODB_URI is missing in backend/.env');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);

    const admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      console.error(
        'Error: No admin account found. Run `npm run seed:admin` first (with SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in backend/.env) so sample content has a valid creator.'
      );
      process.exit(1);
    }

    let createdEvents = 0;
    for (const item of sampleEvents) {
      const exists = await Event.findOne({ title: item.title });
      if (!exists) {
        await Event.create({ ...item, createdBy: admin._id });
        createdEvents += 1;
      }
    }

    let createdAnnouncements = 0;
    const firstEvent = await Event.findOne({ title: sampleEvents[0].title });
    for (let i = 0; i < sampleAnnouncements.length; i += 1) {
      const item = sampleAnnouncements[i];
      const exists = await Announcement.findOne({ title: item.title });
      if (!exists) {
        await Announcement.create({
          ...item,
          event: item.category === 'event' && firstEvent ? firstEvent._id : null,
          createdBy: admin._id,
        });
        createdAnnouncements += 1;
      }
    }

    console.log(
      `Sample seed complete: ${createdEvents} event(s) and ${createdAnnouncements} announcement(s) created. (No student accounts created.)`
    );
  } catch (error) {
    console.error('Sample seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedSampleData();

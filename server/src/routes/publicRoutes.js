import express from 'express';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import WebsiteSettings from '../models/WebsiteSettings.js';
import Domain from '../models/Domain.js';
import Announcement from '../models/Announcement.js';
import Event from '../models/Event.js';
import Member from '../models/Member.js';
import Activity from '../models/Activity.js';
import Project from '../models/Project.js';
import ContactSubmission from '../models/ContactSubmission.js';

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many contact submissions. Please wait a few minutes.' },
});

const getActiveAnnouncementFilter = () => {
  const now = new Date();
  return {
    isPublished: true,
    $and: [
      { $or: [{ publishAt: null }, { publishAt: { $lte: now } }] },
      { $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] },
    ],
  };
};

// GET /api/public/bootstrap
router.get('/bootstrap', async (req, res, next) => {
  try {
    let settings = await WebsiteSettings.findOne({ singletonKey: 'primary' }).lean();
    if (!settings) {
      settings = await WebsiteSettings.create({ singletonKey: 'primary' });
    }

    const [
      domains,
      announcements,
      latestEvents,
      popularEvents,
      upcomingEvents,
      featuredMembers,
      activities,
      projects,
      memberYears,
      memberDomains,
      memberDesignations,
    ] = await Promise.all([
      Domain.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
      Announcement.find(getActiveAnnouncementFilter())
        .sort({ isPinned: -1, isFeatured: -1, date: -1 })
        .limit(12)
        .lean(),
      Event.find({
        isPublished: true,
        status: { $in: ['Completed', 'Registration Closed'] },
      })
        .sort({ date: -1 })
        .limit(6)
        .lean(),
      Event.find({ isPublished: true, isFeatured: true })
        .sort({ date: -1 })
        .limit(6)
        .lean(),
      Event.find({
        isPublished: true,
        status: { $in: ['Upcoming', 'Registrations Open'] },
      })
        .sort({ date: 1 })
        .limit(12)
        .lean(),
      Member.find({ isVisible: true, isFeatured: true })
        .sort({ order: 1, batchYear: -1, fullName: 1 })
        .limit(8)
        .lean(),
      Activity.find({ isPublished: true }).sort({ date: 1 }).lean(),
      Project.find({ isPublished: true }).sort({ isFeatured: -1, date: -1 }).limit(12).lean(),
      Member.distinct('batchYear', { isVisible: true }),
      Member.distinct('domain', { isVisible: true }),
      Member.distinct('designation', { isVisible: true }),
    ]);

    // If no members are explicitly featured yet, fall back to top visible members
    let showcaseMembers = featuredMembers;
    if (showcaseMembers.length === 0) {
      showcaseMembers = await Member.find({ isVisible: true })
        .sort({ order: 1, batchYear: -1, fullName: 1 })
        .limit(8)
        .lean();
    }

    // If no completed events exist for "Latest Events", show most recent published events
    let resolvedLatestEvents = latestEvents;
    if (resolvedLatestEvents.length === 0) {
      resolvedLatestEvents = await Event.find({ isPublished: true })
        .sort({ date: -1 })
        .limit(6)
        .lean();
    }

    res.json({
      success: true,
      data: {
        settings,
        domains,
        announcements,
        events: {
          latest: resolvedLatestEvents,
          popular: popularEvents,
          upcoming: upcomingEvents,
        },
        featuredMembers: showcaseMembers,
        activities,
        projects,
        memberFilters: {
          years: memberYears.sort((a, b) => b - a),
          domains: memberDomains.sort(),
          designations: memberDesignations.sort(),
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/public/announcements
router.get('/announcements', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const filter = getActiveAnnouncementFilter();
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }

    const [items, total] = await Promise.all([
      Announcement.find(filter)
        .sort({ isPinned: -1, isFeatured: -1, date: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Announcement.countDocuments(filter),
    ]);

    res.json({ success: true, items, total, page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
});

// GET /api/public/events
router.get('/events', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const filter = { isPublished: true };

    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }
    if (req.query.featured === 'true') {
      filter.isFeatured = true;
    }
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { shortDescription: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const sortDir = req.query.sort === 'oldest' ? 1 : -1;
    const [items, total] = await Promise.all([
      Event.find(filter)
        .sort({ date: sortDir })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Event.countDocuments(filter),
    ]);

    res.json({ success: true, items, total, page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
});

// GET /api/public/events/:idOrSlug
router.get('/events/:idOrSlug', async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug, isPublished: true }
      : { slug: idOrSlug, isPublished: true };

    const event = await Event.findOne(query).lean();
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (Array.isArray(event.images)) {
      event.images.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    }

    res.json({ success: true, event });
  } catch (err) {
    next(err);
  }
});

// GET /api/public/members (Combined filtering, sorting, pagination)
router.get('/members', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 24));
    const filter = { isVisible: true };

    if (req.query.year && req.query.year !== 'All') {
      const parsedYear = parseInt(req.query.year, 10);
      if (!Number.isNaN(parsedYear)) filter.batchYear = parsedYear;
    }
    if (req.query.domain && req.query.domain !== 'All') {
      filter.domain = req.query.domain;
    }
    if (req.query.designation && req.query.designation !== 'All') {
      filter.designation = req.query.designation;
    }
    if (req.query.search && req.query.search.trim()) {
      const q = req.query.search.trim();
      filter.$or = [
        { fullName: { $regex: q, $options: 'i' } },
        { domain: { $regex: q, $options: 'i' } },
        { designation: { $regex: q, $options: 'i' } },
        { branch: { $regex: q, $options: 'i' } },
      ];
    }

    let sortObj = { order: 1, batchYear: -1, fullName: 1 };
    if (req.query.sort === 'name_asc') {
      sortObj = { fullName: 1 };
    } else if (req.query.sort === 'name_desc') {
      sortObj = { fullName: -1 };
    } else if (req.query.sort === 'newest') {
      sortObj = { batchYear: -1, order: 1, fullName: 1 };
    } else if (req.query.sort === 'oldest') {
      sortObj = { batchYear: 1, order: 1, fullName: 1 };
    }

    const [items, total, years, domains, designations] = await Promise.all([
      Member.find(filter)
        .sort(sortObj)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Member.countDocuments(filter),
      Member.distinct('batchYear', { isVisible: true }),
      Member.distinct('domain', { isVisible: true }),
      Member.distinct('designation', { isVisible: true }),
    ]);

    res.json({
      success: true,
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      filters: {
        years: years.sort((a, b) => b - a),
        domains: domains.sort(),
        designations: designations.sort(),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/public/activities
router.get('/activities', async (req, res, next) => {
  try {
    const filter = { isPublished: true };
    if (req.query.month && req.query.year) {
      const m = parseInt(req.query.month, 10) - 1;
      const y = parseInt(req.query.year, 10);
      const start = new Date(y, m, 1);
      const end = new Date(y, m + 1, 0, 23, 59, 59);
      filter.date = { $gte: start, $lte: end };
    }
    const items = await Activity.find(filter).sort({ date: 1 }).lean();
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
});

// GET /api/public/projects
router.get('/projects', async (req, res, next) => {
  try {
    const filter = { isPublished: true };
    if (req.query.type && ['project', 'achievement'].includes(req.query.type)) {
      filter.type = req.query.type;
    }
    const items = await Project.find(filter).sort({ isFeatured: -1, date: -1 }).lean();
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
});

// POST /api/public/contact
router.post('/contact', contactLimiter, async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and message are required.',
      });
    }

    const submission = await ContactSubmission.create({
      name: name.trim(),
      email: email.trim(),
      subject: subject?.trim() || 'General Inquiry',
      message: message.trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Your message has been received. The KRIVA ML Society team will get back to you soon.',
      id: submission._id,
    });
  } catch (err) {
    next(err);
  }
});

export default router;

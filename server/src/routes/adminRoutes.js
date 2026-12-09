import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  uploadMiddleware,
  processUploadedFile,
  deleteStoredFile,
} from '../services/uploadService.js';
import { uniqueSlug, logAdminActivity } from '../utils/helpers.js';

import WebsiteSettings from '../models/WebsiteSettings.js';
import Domain from '../models/Domain.js';
import Announcement from '../models/Announcement.js';
import Event from '../models/Event.js';
import Member from '../models/Member.js';
import Activity from '../models/Activity.js';
import Project from '../models/Project.js';
import MediaAsset from '../models/MediaAsset.js';
import ContactSubmission from '../models/ContactSubmission.js';
import AdminActivityLog from '../models/AdminActivityLog.js';

const router = express.Router();

// Protect every admin route
router.use(requireAuth);

// ========================
// OVERVIEW
// ========================
router.get('/overview', async (req, res, next) => {
  try {
    const [
      totalMembers,
      totalEvents,
      upcomingEvents,
      publishedAnnouncements,
      totalProjects,
      totalDomains,
      unreadContacts,
      recentLogs,
    ] = await Promise.all([
      Member.countDocuments(),
      Event.countDocuments(),
      Event.countDocuments({ status: { $in: ['Upcoming', 'Registrations Open'] } }),
      Announcement.countDocuments({ isPublished: true }),
      Project.countDocuments(),
      Domain.countDocuments({ isActive: true }),
      ContactSubmission.countDocuments({ status: 'new' }),
      AdminActivityLog.find().sort({ createdAt: -1 }).limit(12).lean(),
    ]);

    res.json({
      success: true,
      stats: {
        totalMembers,
        totalEvents,
        upcomingEvents,
        publishedAnnouncements,
        totalProjects,
        totalDomains,
        unreadContacts,
      },
      recentLogs,
    });
  } catch (err) {
    next(err);
  }
});

// ========================
// WEBSITE SETTINGS
// ========================
router.get('/settings', async (req, res, next) => {
  try {
    let settings = await WebsiteSettings.findOne({ singletonKey: 'primary' });
    if (!settings) {
      settings = await WebsiteSettings.create({ singletonKey: 'primary' });
    }
    res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', requireRole('superadmin', 'admin'), async (req, res, next) => {
  try {
    const payload = { ...req.body };
    delete payload._id;
    delete payload.singletonKey;

    const settings = await WebsiteSettings.findOneAndUpdate(
      { singletonKey: 'primary' },
      { $set: payload },
      { new: true, upsert: true, runValidators: true }
    );

    await logAdminActivity(req.admin, 'UPDATE', 'WebsiteSettings', 'Updated website settings');
    res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
});

// ========================
// ANNOUNCEMENTS
// ========================
router.get('/announcements', async (req, res, next) => {
  try {
    const items = await Announcement.find().sort({ isPinned: -1, date: -1 }).lean();
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
});

router.post('/announcements', async (req, res, next) => {
  try {
    const item = await Announcement.create(req.body);
    await logAdminActivity(req.admin, 'CREATE', 'Announcement', item.title);
    res.status(201).json({ success: true, item });
  } catch (err) {
    next(err);
  }
});

router.put('/announcements/:id', async (req, res, next) => {
  try {
    const item = await Announcement.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ success: false, message: 'Announcement not found' });
    await logAdminActivity(req.admin, 'UPDATE', 'Announcement', item.title);
    res.json({ success: true, item });
  } catch (err) {
    next(err);
  }
});

router.delete('/announcements/:id', async (req, res, next) => {
  try {
    const item = await Announcement.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Announcement not found' });
    await logAdminActivity(req.admin, 'DELETE', 'Announcement', item.title);
    res.json({ success: true, message: 'Announcement deleted' });
  } catch (err) {
    next(err);
  }
});

// ========================
// EVENTS (with unlimited images)
// ========================
router.get('/events', async (req, res, next) => {
  try {
    const items = await Event.find().sort({ date: -1 }).lean();
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
});

router.post('/events', async (req, res, next) => {
  try {
    const slug = await uniqueSlug(Event, req.body.title);
    const item = await Event.create({ ...req.body, slug });
    await logAdminActivity(req.admin, 'CREATE', 'Event', item.title);
    res.status(201).json({ success: true, item });
  } catch (err) {
    next(err);
  }
});

router.put('/events/:id', async (req, res, next) => {
  try {
    const updateData = { ...req.body };
    if (updateData.title) {
      updateData.slug = await uniqueSlug(Event, updateData.title, req.params.id);
    }
    const item = await Event.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ success: false, message: 'Event not found' });
    await logAdminActivity(req.admin, 'UPDATE', 'Event', item.title);
    res.json({ success: true, item });
  } catch (err) {
    next(err);
  }
});

router.delete('/events/:id', async (req, res, next) => {
  try {
    const item = await Event.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Event not found' });
    await logAdminActivity(req.admin, 'DELETE', 'Event', item.title);
    res.json({ success: true, message: 'Event deleted' });
  } catch (err) {
    next(err);
  }
});

// Upload unlimited images to an event
router.post('/events/:id/images', uploadMiddleware.array('images'), async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    const files = req.files || [];
    if (files.length === 0 && !req.body.imageUrls) {
      return res.status(400).json({ success: false, message: 'No images provided' });
    }

    let currentMaxOrder =
      event.images.length > 0 ? Math.max(...event.images.map((img) => img.order || 0)) : -1;

    const addedImages = [];
    for (const file of files) {
      const processed = await processUploadedFile(file, 'events');
      await MediaAsset.create(processed);
      currentMaxOrder += 1;
      addedImages.push({
        url: processed.url,
        publicId: processed.publicId,
        caption: '',
        order: currentMaxOrder,
      });
    }

    // Also allow attaching existing media URLs
    if (req.body.imageUrls) {
      const urls = Array.isArray(req.body.imageUrls) ? req.body.imageUrls : [req.body.imageUrls];
      for (const url of urls) {
        if (url && typeof url === 'string') {
          currentMaxOrder += 1;
          addedImages.push({ url, publicId: '', caption: '', order: currentMaxOrder });
        }
      }
    }

    event.images.push(...addedImages);
    if (!event.coverImageUrl && addedImages.length > 0) {
      event.coverImageUrl = addedImages[0].url;
    }
    await event.save();

    await logAdminActivity(
      req.admin,
      'UPLOAD',
      'Event',
      `Added ${addedImages.length} image(s) to ${event.title}`
    );
    res.json({ success: true, event });
  } catch (err) {
    next(err);
  }
});

// Reorder or update captions of event images
router.put('/events/:id/images/reorder', async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    const { images } = req.body; // array of { _id, caption, order }
    if (!Array.isArray(images)) {
      return res.status(400).json({ success: false, message: 'Invalid images array' });
    }

    const imageMap = new Map(event.images.map((img) => [img._id.toString(), img]));
    const updatedImages = [];
    images.forEach((item, idx) => {
      const existing = imageMap.get(item._id);
      if (existing) {
        existing.order = idx;
        if (typeof item.caption === 'string') existing.caption = item.caption;
        updatedImages.push(existing);
      }
    });

    // Keep any images not in the payload at the end
    event.images.forEach((img) => {
      if (!images.some((i) => i._id === img._id.toString())) {
        img.order = updatedImages.length;
        updatedImages.push(img);
      }
    });

    event.images = updatedImages;
    await event.save();
    res.json({ success: true, event });
  } catch (err) {
    next(err);
  }
});

// Remove individual photograph from event
router.delete('/events/:id/images/:imageId', async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    const targetImg = event.images.id(req.params.imageId);
    if (!targetImg) {
      return res.status(404).json({ success: false, message: 'Image not found in event' });
    }

    const removedUrl = targetImg.url;
    targetImg.deleteOne();
    if (event.coverImageUrl === removedUrl) {
      event.coverImageUrl = event.images[0]?.url || '';
    }
    await event.save();
    await logAdminActivity(req.admin, 'DELETE', 'EventImage', `Removed photo from ${event.title}`);
    res.json({ success: true, event });
  } catch (err) {
    next(err);
  }
});

// ========================
// MEMBERS
// ========================
router.get('/members', async (req, res, next) => {
  try {
    const items = await Member.find().sort({ order: 1, batchYear: -1, fullName: 1 }).lean();
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
});

router.post('/members', async (req, res, next) => {
  try {
    const item = await Member.create(req.body);
    await logAdminActivity(req.admin, 'CREATE', 'Member', item.fullName);
    res.status(201).json({ success: true, item });
  } catch (err) {
    next(err);
  }
});

router.put('/members/:id', async (req, res, next) => {
  try {
    const item = await Member.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ success: false, message: 'Member not found' });
    await logAdminActivity(req.admin, 'UPDATE', 'Member', item.fullName);
    res.json({ success: true, item });
  } catch (err) {
    next(err);
  }
});

router.delete('/members/:id', async (req, res, next) => {
  try {
    const item = await Member.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Member not found' });
    await logAdminActivity(req.admin, 'DELETE', 'Member', item.fullName);
    res.json({ success: true, message: 'Member deleted' });
  } catch (err) {
    next(err);
  }
});

// ========================
// DOMAINS
// ========================
router.get('/domains', async (req, res, next) => {
  try {
    const items = await Domain.find().sort({ order: 1, createdAt: 1 }).lean();
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
});

router.post('/domains', async (req, res, next) => {
  try {
    const slug = await uniqueSlug(Domain, req.body.name);
    const count = await Domain.countDocuments();
    const item = await Domain.create({
      ...req.body,
      slug,
      order: req.body.order ?? count,
    });
    await logAdminActivity(req.admin, 'CREATE', 'Domain', item.name);
    res.status(201).json({ success: true, item });
  } catch (err) {
    next(err);
  }
});

router.put('/domains/reorder', async (req, res, next) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ success: false, message: 'orderedIds array is required' });
    }
    await Promise.all(
      orderedIds.map((id, idx) => Domain.findByIdAndUpdate(id, { order: idx }))
    );
    const items = await Domain.find().sort({ order: 1, createdAt: 1 }).lean();
    await logAdminActivity(req.admin, 'UPDATE', 'Domain', 'Reordered domains');
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
});

router.put('/domains/:id', async (req, res, next) => {
  try {
    const updateData = { ...req.body };
    if (updateData.name) {
      updateData.slug = await uniqueSlug(Domain, updateData.name, req.params.id);
    }
    const item = await Domain.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ success: false, message: 'Domain not found' });
    await logAdminActivity(req.admin, 'UPDATE', 'Domain', item.name);
    res.json({ success: true, item });
  } catch (err) {
    next(err);
  }
});

router.delete('/domains/:id', async (req, res, next) => {
  try {
    const item = await Domain.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Domain not found' });
    await logAdminActivity(req.admin, 'DELETE', 'Domain', item.name);
    res.json({ success: true, message: 'Domain deleted' });
  } catch (err) {
    next(err);
  }
});

// ========================
// ACTIVITIES (Calendar)
// ========================
router.get('/activities', async (req, res, next) => {
  try {
    const items = await Activity.find().sort({ date: 1 }).lean();
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
});

router.post('/activities', async (req, res, next) => {
  try {
    const item = await Activity.create(req.body);
    await logAdminActivity(req.admin, 'CREATE', 'Activity', item.title);
    res.status(201).json({ success: true, item });
  } catch (err) {
    next(err);
  }
});

router.put('/activities/:id', async (req, res, next) => {
  try {
    const item = await Activity.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ success: false, message: 'Activity not found' });
    await logAdminActivity(req.admin, 'UPDATE', 'Activity', item.title);
    res.json({ success: true, item });
  } catch (err) {
    next(err);
  }
});

router.delete('/activities/:id', async (req, res, next) => {
  try {
    const item = await Activity.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Activity not found' });
    await logAdminActivity(req.admin, 'DELETE', 'Activity', item.title);
    res.json({ success: true, message: 'Activity deleted' });
  } catch (err) {
    next(err);
  }
});

// ========================
// PROJECTS & ACHIEVEMENTS
// ========================
router.get('/projects', async (req, res, next) => {
  try {
    const items = await Project.find().sort({ date: -1 }).lean();
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
});

router.post('/projects', async (req, res, next) => {
  try {
    const item = await Project.create(req.body);
    await logAdminActivity(req.admin, 'CREATE', 'Project', item.title);
    res.status(201).json({ success: true, item });
  } catch (err) {
    next(err);
  }
});

router.put('/projects/:id', async (req, res, next) => {
  try {
    const item = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ success: false, message: 'Project not found' });
    await logAdminActivity(req.admin, 'UPDATE', 'Project', item.title);
    res.json({ success: true, item });
  } catch (err) {
    next(err);
  }
});

router.delete('/projects/:id', async (req, res, next) => {
  try {
    const item = await Project.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Project not found' });
    await logAdminActivity(req.admin, 'DELETE', 'Project', item.title);
    res.json({ success: true, message: 'Project deleted' });
  } catch (err) {
    next(err);
  }
});

// ========================
// MEDIA LIBRARY
// ========================
router.get('/media', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.search) {
      filter.$or = [
        { originalName: { $regex: req.query.search, $options: 'i' } },
        { altText: { $regex: req.query.search, $options: 'i' } },
        { folder: { $regex: req.query.search, $options: 'i' } },
      ];
    }
    const items = await MediaAsset.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
});

router.post('/media/upload', uploadMiddleware.array('files'), async (req, res, next) => {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ success: false, message: 'No image files uploaded' });
    }
    const folder = req.body.folder || 'general';
    const altText = req.body.altText || '';
    const created = [];

    for (const file of files) {
      const processed = await processUploadedFile(file, folder);
      const asset = await MediaAsset.create({ ...processed, altText });
      created.push(asset);
    }

    await logAdminActivity(
      req.admin,
      'UPLOAD',
      'MediaAsset',
      `Uploaded ${created.length} file(s)`
    );
    res.status(201).json({ success: true, items: created });
  } catch (err) {
    next(err);
  }
});

// Dependency check before deleting media asset
const findMediaDependencies = async (url) => {
  const dependencies = [];
  const [settings, domains, announcements, events, members, activities, projects] =
    await Promise.all([
      WebsiteSettings.findOne({
        $or: [{ logoUrl: url }, { 'hero.backgroundImageUrl': url }],
      })
        .select('clubName')
        .lean(),
      Domain.find({ imageUrl: url }).select('name').lean(),
      Announcement.find({ imageUrl: url }).select('title').lean(),
      Event.find({ $or: [{ coverImageUrl: url }, { 'images.url': url }] })
        .select('title')
        .lean(),
      Member.find({ photoUrl: url }).select('fullName').lean(),
      Activity.find({ imageUrl: url }).select('title').lean(),
      Project.find({ imageUrl: url }).select('title').lean(),
    ]);

  if (settings) dependencies.push('Website Settings (Logo or Hero Background)');
  domains.forEach((d) => dependencies.push(`Domain: ${d.name}`));
  announcements.forEach((a) => dependencies.push(`Announcement: ${a.title}`));
  events.forEach((e) => dependencies.push(`Event: ${e.title}`));
  members.forEach((m) => dependencies.push(`Member: ${m.fullName}`));
  activities.forEach((ac) => dependencies.push(`Activity: ${ac.title}`));
  projects.forEach((p) => dependencies.push(`Project: ${p.title}`));

  return dependencies;
};

router.get('/media/:id/usage', async (req, res, next) => {
  try {
    const asset = await MediaAsset.findById(req.params.id).lean();
    if (!asset) return res.status(404).json({ success: false, message: 'Media asset not found' });
    const dependencies = await findMediaDependencies(asset.url);
    res.json({ success: true, dependencies });
  } catch (err) {
    next(err);
  }
});

router.delete('/media/:id', async (req, res, next) => {
  try {
    const asset = await MediaAsset.findById(req.params.id);
    if (!asset) return res.status(404).json({ success: false, message: 'Media asset not found' });

    const force = req.query.force === 'true';
    const dependencies = await findMediaDependencies(asset.url);
    if (dependencies.length > 0 && !force) {
      return res.status(409).json({
        success: false,
        message: 'This image is currently used in other sections.',
        dependencies,
      });
    }

    await deleteStoredFile(asset);
    await asset.deleteOne();
    await logAdminActivity(req.admin, 'DELETE', 'MediaAsset', asset.originalName);
    res.json({ success: true, message: 'Media asset deleted' });
  } catch (err) {
    next(err);
  }
});

// ========================
// CONTACT SUBMISSIONS
// ========================
router.get('/contacts', async (req, res, next) => {
  try {
    const items = await ContactSubmission.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
});

router.patch('/contacts/:id', async (req, res, next) => {
  try {
    const item = await ContactSubmission.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ success: false, message: 'Submission not found' });
    res.json({ success: true, item });
  } catch (err) {
    next(err);
  }
});

router.delete('/contacts/:id', async (req, res, next) => {
  try {
    const item = await ContactSubmission.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Submission not found' });
    res.json({ success: true, message: 'Submission deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;

import AdminActivityLog from '../models/AdminActivityLog.js';

export const slugify = (text = '') => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

export const uniqueSlug = async (Model, title, excludeId = null) => {
  const base = slugify(title) || 'item';
  let candidate = base;
  let counter = 1;
  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const existing = await Model.findOne(query).select('_id').lean();
    if (!existing) return candidate;
    candidate = `${base}-${counter++}`;
  }
};

export const logAdminActivity = async (admin, action, entity, details = '') => {
  try {
    if (!admin) return;
    await AdminActivityLog.create({
      adminId: admin._id,
      adminName: admin.name,
      action,
      entity,
      details,
    });
  } catch (err) {
    console.error('Failed to log admin activity:', err.message);
  }
};

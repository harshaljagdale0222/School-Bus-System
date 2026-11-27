/**
 * Generates sequential human-readable IDs (e.g., STU-001, VEH-001, INV-0001).
 */
export const generateNextCode = async (Model, field, prefix, padLength = 3) => {
  const latest = await Model.findOne({ [field]: new RegExp(`^${prefix}-\\d+$`) })
    .sort({ createdAt: -1 })
    .select(field)
    .lean();

  let nextNum = 1;
  if (latest && latest[field]) {
    const parts = String(latest[field]).split('-');
    const parsed = parseInt(parts[parts.length - 1], 10);
    if (Number.isFinite(parsed)) {
      nextNum = parsed + 1;
    }
  }

  // Ensure uniqueness even if older records were deleted out of order
  let candidate = `${prefix}-${String(nextNum).padStart(padLength, '0')}`;
  while (await Model.exists({ [field]: candidate })) {
    nextNum += 1;
    candidate = `${prefix}-${String(nextNum).padStart(padLength, '0')}`;
  }

  return candidate;
};

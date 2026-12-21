// GET /api/users/profile (any logged-in user)
export const getProfile = (req, res) => res.json({ success: true, user: req.user });

// PUT /api/users/profile: only name, phone and address can be changed (never role, email or password)
export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, address } = req.body;
    if (name !== undefined && !name.trim()) { res.status(400); throw new Error("Name cannot be empty"); }
    if (name !== undefined) req.user.name = name.trim();
    if (phone !== undefined) req.user.phone = phone;
    if (address !== undefined) req.user.address = address;
    res.json({ success: true, user: await req.user.save() });
  } catch (e) { next(e); }
};

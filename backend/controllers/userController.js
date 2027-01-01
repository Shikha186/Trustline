import { User } from "../models/user.js";
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "-password -confirmPassword -otp -otpExpiry"
    );
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }
    res.json(user);
  } catch (err) {
    console.log("error in getting user profile,", err);
    res.status(500).json({ error: err.message });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const updates = {};
    // only these fields can be changed, never email or role
    for (const key of ["phone", "address1", "address2", "city", "state", "pincode"]) {
      if (typeof req.body[key] === "string") updates[key] = req.body[key].trim();
    }
    if (updates.phone !== undefined && !/^\d{10}$/.test(updates.phone))
      return res.status(400).json({ msg: "Phone number must be 10 digits" });
    if (updates.pincode !== undefined && !/^\d{6}$/.test(updates.pincode))
      return res.status(400).json({ msg: "Pincode must be 6 digits" });

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password -confirm_password -otp -otpExpires");
    res.json(user);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
};

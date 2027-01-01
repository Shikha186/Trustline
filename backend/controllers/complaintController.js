import { Complaint } from "../models/complaint.js";
import { Notification } from "../models/notification.js";
import { User } from "../models/user.js";
import { sendEmail } from "../utils/sendOtpEmail.js";

const fail = (res, err) => {
  console.error(err);
  res.status(500).json({ error: err.message });
};

export const createComplaint = async (req, res) => {
  try {
    const { title, description, category, location, priority } = req.body;
    const trackingId = "CMP" + Date.now();
    const complaint = await Complaint.create({
      title, description, category, location, priority, trackingId,
      imageUrl: req.file?.path || null,
      submittedBy: req.user.id,
    });
    await Notification.create({
      userId: req.user.id,
      message: `Your complaint "${title}" has been submitted. Tracking ID: ${trackingId}`,
    });
    // alert the staff who handle this category
    const department = {
      "Electricity": "electricity",
      "Water Leakage": "water",
      "Water Supply": "water",
      "Road Damage": "road",
    }[category];

    const staff = await User.find(
      department
        ? { role: "staff", $or: [{ department }, { position: "supervisor" }] }
        : { role: "staff" } // Garbage and others go to all staff
    );

    await Notification.insertMany(
      staff.map((s) => ({
        userId: s._id,
       message: `New ${category} complaint at ${location}. Tracking ID: ${trackingId}`,
    }))
  );
    res.status(201).json({ msg: "Complaint submitted successfully", complaint });
  } catch (err) {
    fail(res, err);
  }
};

export const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Submitted", "In Progress", "Closed"].includes(status))
      return res.status(400).json({ msg: "Invalid status" });
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ msg: "Complaint not found" });
    complaint.status = status;
    complaint.history.push({ action: `Status changed to ${status}`, by: req.user.id, byName: req.user.name });
    await complaint.save();
    const message = `Complaint ${complaint.trackingId} is now "${status}"`;
    await Notification.create({ userId: complaint.submittedBy, message });
    const owner = await User.findById(complaint.submittedBy);
    if (owner) sendEmail(owner.email, "Trustline complaint update", message);
    res.json({ msg: "Status updated successfully" });
  } catch (err) {
    fail(res, err);
  }
};

export const addComment = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message?.trim()) return res.status(400).json({ msg: "Comment cannot be empty" });
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ msg: "Complaint not found" });
    if (req.user.role === "citizen" && String(complaint.submittedBy) !== req.user.id)
      return res.status(403).json({ msg: "Access denied" });
    const comment = { userId: req.user.id, userName: req.user.name, message };
    complaint.comments.push(comment);
    complaint.history.push({ action: "comment added", by: req.user.id, byName: req.user.name });
    await complaint.save();
    res.json({ msg: "Comment added successfully", comment });
  } catch (err) {
    fail(res, err);
  }
};

export const getAllComplaints = async (req, res) => {
  try {
    const { status, category } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    const complaints = await Complaint.find(filter)
      .populate("submittedBy", "username email phone")
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    fail(res, err);
  }
};

export const getMyComplaints = async (req, res) => {
  try {
    res.json(await Complaint.find({ submittedBy: req.user.id }).sort({ createdAt: -1 }));
  } catch (err) {
    fail(res, err);
  }
};

export const assignStaffToComplaint = async (req, res) => {
  try {
    const { staffId, staffName } = req.body;
    if (!staffId || !staffName)
      return res.status(400).json({ msg: "Staff ID and name are required" });
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ msg: "Complaint not found" });
    complaint.assignedTo = staffId;
    complaint.assignedToName = staffName;
    complaint.history.push({ action: `Assigned to staff ${staffName}`, by: req.user.id, byName: req.user.name });
    await complaint.save();
    res.json({ msg: "Staff assigned successfully" });
  } catch (err) {
    fail(res, err);
  }
};

export const trackComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ trackingId: req.params.trackingId }).select(
      "trackingId title description category location status imageUrl createdAt history.action history.at"
    );
    if (!complaint) return res.status(404).json({ msg: "Complaint not found" });
    res.json({ complaint });
  } catch (err) {
    fail(res, err);
  }
};
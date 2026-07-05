import Lead from "../models/Lead.js";
import { createNotification } from "../controllers/notificationController.js";

// =======================
// Create Lead
// =======================
export const createLead = async (req, res) => {
  try {
    const { communicationLogs, ...rest } = req.body;

    const cleanLogs = Array.isArray(communicationLogs)
      ? communicationLogs.map((log) => ({
          date: log.date ? new Date(log.date) : new Date(),
          type: log.type || "Note",
          notes: log.notes || "",
          createdAt: log.createdAt ? new Date(log.createdAt) : new Date(),
        }))
      : [];

    const lead = await Lead.create({ ...rest, communicationLogs: cleanLogs });

    await createNotification({
      message: `New lead added: ${rest.company || rest.contact || "Unknown"} (${rest.serviceType || "General"})`,
      type: "lead",
      forRoles: ["cto", "marketing_manager"],
      fromUser: req.user?.id || null,
      link: "/leads",
    });

    res.status(201).json({
      success: true,
      message: "Lead created successfully",
      lead,
    });
  } catch (error) {
    console.error("createLead error:", error.message);

    res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};

// =======================
// Get All Leads
// =======================
export const getLeads = async (req, res) => {
  try {
    const leads = await Lead.find().populate(
      "assignedTo",
      "name email role"
    );

    res.status(200).json({
      success: true,
      count: leads.length,
      leads,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// =======================
// Get Single Lead
// =======================
export const getLeadById = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id).populate(
      "assignedTo",
      "name email role"
    );

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    res.status(200).json({
      success: true,
      lead,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// =======================
// Update Lead
// =======================
export const updateLead = async (req, res) => {
  try {
    const { communicationLogs, ...rest } = req.body;

    const existingLead = await Lead.findById(req.params.id);

    const updateData = { ...rest };
    if (communicationLogs !== undefined) {
      updateData.communicationLogs = Array.isArray(communicationLogs)
        ? communicationLogs.map((log) => ({
            date: log.date ? new Date(log.date) : new Date(),
            type: log.type || "Note",
            notes: log.notes || "",
            createdAt: log.createdAt ? new Date(log.createdAt) : new Date(),
          }))
        : [];
    }

    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    if (existingLead && rest.status && rest.status !== existingLead.status) {
      const leadName = lead.company || lead.contact || "Unknown";
      if (rest.status === "Follow-up") {
        await createNotification({
          message: `Lead "${leadName}" marked as Follow-up. Action needed.`,
          type: "lead",
          forRoles: ["cto", "marketing_manager"],
          fromUser: req.user?.id || null,
          link: "/followups",
        });
      } else if (rest.status === "Converted") {
        await createNotification({
          message: `Lead "${leadName}" has been converted!`,
          type: "lead",
          forRoles: ["cto", "marketing_manager"],
          fromUser: req.user?.id || null,
          link: "/converted",
        });
      } else if (rest.status === "Not Interested") {
        await createNotification({
          message: `Lead "${leadName}" marked as Not Interested.`,
          type: "lead",
          forRoles: ["cto", "marketing_manager"],
          fromUser: req.user?.id || null,
          link: "/leads",
        });
      } else if (rest.status === "Pending") {
        await createNotification({
          message: `Lead "${leadName}" moved to Pending.`,
          type: "lead",
          forRoles: ["cto", "marketing_manager"],
          fromUser: req.user?.id || null,
          link: "/leads",
        });
      }
    }

    res.status(200).json({
      success: true,
      message: "Lead updated successfully",
      lead,
    });
  } catch (error) {
    console.error("updateLead error:", error.message);

    res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};

// =======================
// Delete Lead
// =======================
export const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    await lead.deleteOne();

    res.status(200).json({
      success: true,
      message: "Lead deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// =======================
// Convert Lead
// =======================
export const convertLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    lead.status = "Converted";
    lead.convertedAt = new Date();
    lead.convertedRequirements = req.body.requirements || req.body.convertedRequirements || lead.requirements || "";
    lead.convertedDeadline = req.body.deadline ? new Date(req.body.deadline) : (req.body.convertedDeadline || null);
    lead.convertedBudget = req.body.budget !== undefined && req.body.budget !== null ? Number(req.body.budget) : (lead.convertedBudget || 0);
    lead.convertedAdvance = req.body.advance !== undefined && req.body.advance !== null ? Number(req.body.advance) : (lead.convertedAdvance || 0);
    lead.convertedRemaining = req.body.remaining !== undefined && req.body.remaining !== null ? Number(req.body.remaining) : (lead.convertedRemaining || 0);

    await lead.save();

    await createNotification({
      message: `Lead "${lead.company || lead.contact || "Unknown"}" has been converted to a project!`,
      type: "lead",
      forRoles: ["cto", "marketing_manager"],
      fromUser: req.user?.id || null,
      link: "/converted",
    });

    res.status(200).json({
      success: true,
      message: "Lead converted successfully",
      lead,
    });
  } catch (error) {
    console.error("convertLead error:", error.message);

    res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};

// =======================
// Add Communication Log
// =======================
export const addCommunicationLog = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    const existingLogs = Array.isArray(lead.communicationLogs) ? lead.communicationLogs : [];

    const newLog = {
      date: req.body.date ? new Date(req.body.date) : new Date(),
      type: req.body.type || "Note",
      notes: req.body.notes || "",
      createdAt: new Date(),
    };

    await Lead.findByIdAndUpdate(req.params.id, {
      $set: { communicationLogs: [...existingLogs, newLog] },
    });

    const updated = await Lead.findById(req.params.id);

    res.status(200).json({
      success: true,
      message: "Communication log added successfully",
      lead: updated,
    });
  } catch (error) {
    console.error("addCommunicationLog error:", error.message);

    res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};

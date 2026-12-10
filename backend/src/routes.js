
import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import PDFDocument from "pdfkit";

import { config } from "./config.js";
import {
  getItem,
  putItem,
  listItems,
  patchItem
} from "./db.js";

import {
  newId,
  now,
  asyncHandler,
  cleanUser
} from "./utils.js";

import {
  authenticate,
  allowRoles,
  projectManagerOnly
} from "./middleware/auth.js";

const router = Router();
const table = config.tables;

// TEMPORARY LOCAL USERS
// These accounts are created automatically in memory.
const defaultUsers = [
  {
    id: "admin@quadguard.com",
    email: "admin@quadguard.com",
    name: "Admin",
    role: "admin",
    password: "Quad@12345"
  },
  {
    id: "projectmanager@quadguard.com",
    email: "projectmanager@quadguard.com",
    name: "Project Manager",
    role: "projectmanager",
    password: "Project@12345"
  }
];

for (const user of defaultUsers) {
  if (!(await getItem(table.users, user.id))) {
    await putItem(table.users, {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      active: true,
      passwordHash: await bcrypt.hash(user.password, 10),
      createdAt: now()
    });
  }
}

// HEALTH CHECK
router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "QuadGuard Local API",
    database: "In-memory"
  });
});

// LOGIN
router.post("/auth/login", asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").toLowerCase().trim();
  const password = String(req.body.password || "");

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password required"
    });
  }

  const user = await getItem(table.users, email);

  if (
    !user ||
    user.active === false ||
    !(await bcrypt.compare(password, user.passwordHash || ""))
  ) {
    return res.status(401).json({
      message: "Invalid email or password"
    });
  }

  const token = jwt.sign(
    { sub: user.id, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

  res.json({
    token,
    user: cleanUser(user)
  });
}));

// AUTHENTICATION FOR ALL ROUTES BELOW
router.use(authenticate);

// CURRENT USER
router.get("/auth/me", (req, res) => {
  res.json({ user: req.user });
});

// DASHBOARD
router.get("/dashboard", asyncHandler(async (req, res) => {
  const [sites, alerts, reports, progress] = await Promise.all([
    listItems(table.sites),
    listItems(table.alerts),
    listItems(table.reports),
    listItems(table.progress)
  ]);

  const activeAlerts = alerts.filter(
    item => !["resolved", "closed"].includes(item.status)
  );

  const latestProgress = progress[0];

  res.json({
    sitesCount: sites.length,
    alertsCount: activeAlerts.length,
    reportsCount: reports.length,
    siteProgress:
      latestProgress?.percentage ??
      sites[0]?.progressPercentage ??
      0,
    recentAlerts: activeAlerts.slice(0, 5),
    recentReports: reports.slice(0, 5)
  });
}));

// SITES
router.get("/sites", asyncHandler(async (req, res) => {
  res.json({ items: await listItems(table.sites) });
}));

router.post("/sites", projectManagerOnly, asyncHandler(async (req, res) => {
  const item = {
    id: newId(),
    name: req.body.name,
    location: req.body.location || "",
    status: "active",
    progressPercentage: Number(req.body.progressPercentage || 0),
    createdAt: now(),
    updatedAt: now()
  };

  if (!item.name) {
    return res.status(400).json({
      message: "Site name required"
    });
  }

  await putItem(table.sites, item);
  res.status(201).json({ item });
}));

router.get("/sites/:id", asyncHandler(async (req, res) => {
  const item = await getItem(table.sites, req.params.id);

  if (!item) {
    return res.status(404).json({ message: "Site not found" });
  }

  res.json({ item });
}));

router.patch("/sites/:id", projectManagerOnly, asyncHandler(async (req, res) => {
  const item = await patchItem(table.sites, req.params.id, {
    ...req.body,
    updatedAt: now()
  });

  if (!item) {
    return res.status(404).json({ message: "Site not found" });
  }

  res.json({ item });
}));

// VIEWPOINTS
router.get("/viewpoints", asyncHandler(async (req, res) => {
  res.json({
    items: await listItems(table.viewpoints, {
      siteId: req.query.siteId
    })
  });
}));

router.post("/viewpoints", projectManagerOnly, asyncHandler(async (req, res) => {
  const item = {
    id: newId(),
    siteId: req.body.siteId,
    name: req.body.name,
    instructions: req.body.instructions || "",
    position: req.body.position || null,
    status: "pending",
    createdAt: now(),
    updatedAt: now()
  };

  if (!item.siteId || !item.name) {
    return res.status(400).json({
      message: "siteId and name required"
    });
  }

  await putItem(table.viewpoints, item);
  res.status(201).json({ item });
}));

router.patch("/viewpoints/:id", projectManagerOnly, asyncHandler(async (req, res) => {
  const item = await patchItem(table.viewpoints, req.params.id, {
    ...req.body,
    updatedAt: now()
  });

  if (!item) {
    return res.status(404).json({
      message: "Viewpoint not found"
    });
  }

  res.json({ item });
}));

router.delete("/viewpoints/:id", projectManagerOnly, asyncHandler(async (req, res) => {
  await patchItem(table.viewpoints, req.params.id, {
    status: "archived",
    updatedAt: now()
  });

  res.json({ message: "Viewpoint archived" });
}));

// PROGRESS
router.get("/progress", asyncHandler(async (req, res) => {
  res.json({
    items: await listItems(table.progress, {
      siteId: req.query.siteId
    })
  });
}));

router.post("/progress", projectManagerOnly, asyncHandler(async (req, res) => {
  const percentage = Number(req.body.percentage);

  if (
    !req.body.siteId ||
    !Number.isFinite(percentage) ||
    percentage < 0 ||
    percentage > 100
  ) {
    return res.status(400).json({
      message: "Valid siteId and percentage required"
    });
  }

  const item = {
    id: newId(),
    siteId: req.body.siteId,
    percentage,
    note: req.body.note || "",
    createdAt: now(),
    createdBy: req.user.id
  };

  await putItem(table.progress, item);

  await patchItem(table.sites, item.siteId, {
    progressPercentage: percentage,
    updatedAt: now()
  });

  res.status(201).json({ item });
}));

// MATERIALS
router.get("/materials", asyncHandler(async (req, res) => {
  res.json({
    items: await listItems(table.materials, {
      siteId: req.query.siteId
    })
  });
}));

router.patch("/materials/:id", projectManagerOnly, asyncHandler(async (req, res) => {
  const item = await patchItem(table.materials, req.params.id, {
    cementBags:
      req.body.cementBags === undefined
        ? undefined
        : Number(req.body.cementBags),

    bricks:
      req.body.bricks === undefined
        ? undefined
        : Number(req.body.bricks),

    updatedAt: now()
  });

  if (!item) {
    return res.status(404).json({
      message: "Materials record not found"
    });
  }

  res.json({ item });
}));

// ALERTS
router.get("/alerts", asyncHandler(async (req, res) => {
  res.json({
    items: await listItems(table.alerts, {
      siteId: req.query.siteId
    })
  });
}));

router.post("/alerts", projectManagerOnly, asyncHandler(async (req, res) => {
  const item = {
    id: newId(),
    siteId: req.body.siteId,
    title: req.body.title,
    description: req.body.description || "",
    severity: req.body.severity || "medium",
    status: "open",
    createdAt: now()
  };

  if (!item.siteId || !item.title) {
    return res.status(400).json({
      message: "siteId and title required"
    });
  }

  await putItem(table.alerts, item);
  res.status(201).json({ item });
}));

router.patch("/alerts/:id", projectManagerOnly, asyncHandler(async (req, res) => {
  const item = await patchItem(table.alerts, req.params.id, {
    status: req.body.status,
    severity: req.body.severity,
    description: req.body.description,
    updatedAt: now()
  });

  if (!item) {
    return res.status(404).json({
      message: "Alert not found"
    });
  }

  res.json({ item });
}));

// REPORTS
router.get("/reports", asyncHandler(async (req, res) => {
  res.json({
    items: await listItems(table.reports, {
      siteId: req.query.siteId
    })
  });
}));

router.post("/reports", projectManagerOnly, asyncHandler(async (req, res) => {
  const item = {
    id: newId(),
    siteId: req.body.siteId,
    title: req.body.title || "Site Inspection Report",
    summary: req.body.summary || "",
    fileKey: null,
    createdAt: now(),
    createdBy: req.user.id
  };

  if (!item.siteId) {
    return res.status(400).json({
      message: "siteId required"
    });
  }

  await putItem(table.reports, item);
  res.status(201).json({ item });
}));

router.get("/reports/:id/pdf", asyncHandler(async (req, res) => {
  const item = await getItem(table.reports, req.params.id);

  if (!item) {
    return res.status(404).json({
      message: "Report not found"
    });
  }

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="quadguard-report-${item.id}.pdf"`
  );

  const doc = new PDFDocument();
  doc.pipe(res);

  doc.fontSize(20).text("QuadGuard - Site Inspection Report");
  doc.moveDown();
  doc.fontSize(12).text(`Title: ${item.title}`);
  doc.text(`Site ID: ${item.siteId}`);
  doc.text(`Generated: ${item.createdAt}`);
  doc.moveDown();
  doc.text(item.summary || "No summary provided.");
  doc.end();
}));

// USER MANAGEMENT
// All authenticated users can view users.
// Only Project Manager can modify users.

router.get("/users", asyncHandler(async (req, res) => {
  const users = await listItems(table.users);
  res.json({ items: users.map(cleanUser) });
}));

router.post("/users", projectManagerOnly, asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").toLowerCase().trim();

  if (
    !email ||
    !req.body.password ||
    !["admin", "projectmanager"].includes(req.body.role)
  ) {
    return res.status(400).json({
      message: "Valid email, password and role required"
    });
  }

  if (await getItem(table.users, email)) {
    return res.status(409).json({
      message: "User already exists"
    });
  }

  const item = {
    id: email,
    email,
    name: req.body.name || email,
    role: req.body.role,
    active: true,
    passwordHash: await bcrypt.hash(req.body.password, 12),
    createdAt: now()
  };

  await putItem(table.users, item);
  res.status(201).json({ user: cleanUser(item) });
}));

router.patch("/users/:id", projectManagerOnly, asyncHandler(async (req, res) => {
  const fields = {
    name: req.body.name,
    active: req.body.active,
    role: req.body.role,
    updatedAt: now()
  };

  if (req.body.password) {
    fields.passwordHash = await bcrypt.hash(req.body.password, 12);
  }

  const item = await patchItem(table.users, req.params.id, fields);

  if (!item) {
    return res.status(404).json({
      message: "User not found"
    });
  }

  res.json({ user: cleanUser(item) });
}));

router.delete("/users/:id", projectManagerOnly, asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({
      message: "Cannot deactivate your own account"
    });
  }

  await patchItem(table.users, req.params.id, {
    active: false,
    updatedAt: now()
  });

  res.json({ message: "User deactivated" });
}));

// SETTINGS
router.get("/settings", asyncHandler(async (req, res) => {
  const item = await getItem(table.settings, "global");

  res.json({
    item: item || {
      id: "global",
      projectName: "QuadGuard",
      tagline: "Construction Site Monitoring"
    }
  });
}));

router.patch("/settings", projectManagerOnly, asyncHandler(async (req, res) => {
  const existing = await getItem(table.settings, "global");

  const item = existing
    ? await patchItem(table.settings, "global", {
        ...req.body,
        updatedAt: now()
      })
    : {
        id: "global",
        ...req.body,
        updatedAt: now()
      };

  if (!existing) {
    await putItem(table.settings, item);
  }

  res.json({ item });
}));

export default router;

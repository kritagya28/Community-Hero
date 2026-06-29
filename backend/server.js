require('dotenv').config();
const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const mongoose = require('mongoose');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Issue = require('./models/Issue');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Upload directory setup
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
app.use('/uploads', express.static(UPLOADS_DIR));

// Database path for file-based fallback
const DATA_FILE = path.join(__dirname, 'data.json');

// Helper to read database
function readDB() {
  if (!fs.existsSync(DATA_FILE)) {
    const initialData = {
      issues: [
        {
          id: "1",
          title: "Broken Streetlight #402",
          category: "Street Light Out",
          priority: "High",
          status: "Unresolved",
          description: "AI Analysis: Critical illumination failure detected on 4th Ave. The structural integrity of the light post appears compromised, leaning approximately 15 degrees towards the sidewalk. Possible electrical hazard after the recent storm.",
          address: "425 Oakwood Dr, North Sector",
          latitude: 47.618,
          longitude: -122.345,
          imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCMRfcVqFiwp24vZxi7DMpwwOo9w-8WxV1fAjlwx88U-KhgQFhNIHi2ou8_C6qmLfc9Vm-hXbIDyIyVzAX6VVsZ3RuodronEqqr5gwgMj6Zy86JVPUydZzqRctyUxc8y5PoaB1D4WewbwgLtgO_QO_lSsTp1mNhyrz9FIjUhqSQd3veh-4ZMO2GmJU_vCdYsSJHyuwFm7-bxJUCSOR4RD5W6FSFvj8P_8IbyzQNk_BwfhpAbT5Lbtr9W-0EPhPtTw1fTj_A8KUvA3K4",
          verifications: 12,
          reportedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          reportedBy: "Marcus J.",
          tags: ["Hazardous", "Urgent"],
          timeline: [
            { title: "Reported Today", desc: "Submitted by Marcus J. at 4:22 PM", type: "submit", active: true },
            { title: "Confirmed by 12 Users", desc: "Neighbors have upvoted this as a verified safety hazard.", type: "confirm", active: true },
            { title: "Status: Unresolved", desc: "Awaiting dispatch from Municipal Works Department.", type: "status", active: false }
          ]
        },
        {
          id: "2",
          title: "Severe Pothole on Maple Drive",
          category: "Pothole",
          priority: "Medium",
          status: "In Progress",
          description: "Large pothole forming in the center lane. Several cars had to swerve to avoid it this morning.",
          address: "Maple Drive, near Central Park",
          latitude: 47.612,
          longitude: -122.350,
          imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAhDIweSC4eGNH_o3g4piHc-LZqnL_zp-6mOKdSqdSwJW17uGmSLZ2nvu5N46bAxJvbmsoemlxlDn4JBtp889lsAvc26_jjIK-oomNE-ulVDigGoKit1aafbu6jg88kCppgL3ha9Llfw-EWeDpXnEl2OQg5NNc3tsAjwTQH-L83eyQ9AxYOQe3EKnLq7B3QSivI1nEV1QbE9s3HfvYmYTV2qR95bge-ZeV5NquTMqKvL88aZjnV-290mxRprq9ndBkor_zgQ74N30HI",
          verifications: 28,
          reportedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
          reportedBy: "Sarah L.",
          tags: ["Hazardous", "Traffic Blocking"],
          timeline: [
            { title: "Reported Yesterday", desc: "Submitted by Sarah L.", type: "submit", active: true },
            { title: "Confirmed by 28 Users", desc: "Community upvoted for faster resolution.", type: "confirm", active: true },
            { title: "Status: In Progress", desc: "Maintenance crew dispatched and scheduled.", type: "status", active: true }
          ]
        },
        {
          id: "3",
          title: "Graffiti Removal - Community Center Wall",
          category: "Graffiti",
          priority: "Low",
          status: "Resolved",
          description: "Vandalism on the north wall of the community center. Requires clean-up.",
          address: "102 Community Center Lane",
          latitude: 47.608,
          longitude: -122.338,
          imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAQw3nX3hijx1r-VqHii0yiS3OjLDezx0n8w5BaWGJepnan-b_2soAdyofXJP3GUSr8SedjDXev7bLkBP4ciOTVwqP1uuxMqw1k7UWTOpPVaagwuiqS5yLy_HdPU-uzUkYPmd4PAmg-_BiucTtYYY1-BkHN8ubRvyOmMjkrDG6mLVZa3L410sTtdMgUPAlqggSKrSivlJw8TqKUrFskCvE-3zOFHRhs09n-ra9o5JYqTWOKao0QYtS2C1jM_uxpdS-uLMS1lsV6vkWA",
          verifications: 15,
          reportedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          reportedBy: "Devon K.",
          tags: [],
          timeline: [
            { title: "Reported", desc: "Submitted by Devon K.", type: "submit", active: true },
            { title: "Confirmed by 15 Users", desc: "Community validated issue.", type: "confirm", active: true },
            { title: "Status: Resolved", desc: "Fixed 8h after report by community painting crew.", type: "status", active: true }
          ]
        }
      ],
      user: {
        id: "alex-rivera",
        name: "Alex Rivera",
        email: "alex.rivera@communityhero.org",
        level: 3,
        xp: 2450,
        totalXP: 3000,
        verifications: 42,
        totalReports: 15,
        avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDr7bNoOHvwqCp_ynhjR3UFxGL773DZ0wOeSCJTLAq_a-qsG6Bt_RJuA_PLkTiXQtFdg-olOSBQK0BfKPa8mporDTjywOtIMIQIfPFhObK-Qj39lTs5ynLhBZGIhTZshHThK189kVkS8tc__8tEexSo3ctLU9FvDfDi6zCEjiQKrT-aVEYNupNhdb975WG3c47oC15Am8IgMowth72yKX4UjIPweEPAcLiYvEQfA5g3-u1ArnSgs-YhhzRiz7SSdA_Kbrz4Fht_AVjo"
      }
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
    return initialData;
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

// Helper to write database
function writeDB(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Database Connection
let isMongoConnected = false;

const connectDB = async () => {
  try {
    const connUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/community-hero';
    await mongoose.connect(connUri);
    isMongoConnected = true;
    console.log(`[DATABASE] MongoDB Connected: ${mongoose.connection.host}`);
    
    // Seed initial database values
    await seedMongoData();
  } catch (error) {
    console.error(`[DATABASE] MongoDB Connection Error: ${error.message}`);
    console.log(`[DATABASE] Running in file-based JSON fallback mode.`);
    isMongoConnected = false;
  }
};

async function seedMongoData() {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      const db = readDB();
      await User.create(db.user);
      console.log(`[DATABASE] Seeded initial User in MongoDB.`);
    }

    const issueCount = await Issue.countDocuments();
    if (issueCount === 0) {
      const db = readDB();
      // Add numeric id compatibility to Mongoose
      const formattedIssues = db.issues.map((issue, idx) => ({
        ...issue,
        reportedAt: new Date(issue.reportedAt)
      }));
      await Issue.insertMany(formattedIssues);
      console.log(`[DATABASE] Seeded initial Issues in MongoDB.`);
    }
  } catch (err) {
    console.error(`[DATABASE] Seeding MongoDB failed:`, err.message);
  }
}

// Multer Config for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOADS_DIR);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'issue-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Routes
const authRouter = require('./routes/auth');
app.use('/api/auth', authRouter);

// 1a. Email Login Auth (Specifically requested)
// 1a. Email Login Auth (Upgraded with password verification)
app.post('/api/auth/login', async (req, res) => {
  const { email, password, role, isGoogle } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: "Email is required." });
  }
  if (!isGoogle && !password) {
    return res.status(400).json({ success: false, message: "Password is required." });
  }

  const resolvedRole = role || 'citizen';
  console.log(`[AUTH] Login request for email: ${email}, role: ${resolvedRole}, isGoogle: ${isGoogle}`);
  let user;

  if (isMongoConnected) {
    try {
      user = await User.findOne({ email, role: resolvedRole });
      if (!user) {
        if (isGoogle) {
          // Create new user automatically for Google sign-in
          user = await User.create({
            email,
            password: `google-oauth-passwordless-${Date.now()}`,
            name: email.split('@')[0],
            avatar: '',
            xp: 0,
            level: 1,
            totalXP: 1000,
            verifications: 0,
            totalReports: 0,
            role: resolvedRole
          });
          console.log(`[AUTH] Created new MongoDB Google user: ${email}`);
        } else {
          return res.status(401).json({ success: false, message: "User not found with matching email and role." });
        }
      } else {
        if (!isGoogle) {
          // If user has no password field (e.g. seeded or created before password requirements)
          if (!user.password) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(password, salt);
            await user.save();
            console.log(`[AUTH] Upgraded password for existing MongoDB user: ${email}`);
          } else {
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
              return res.status(401).json({ success: false, message: "Incorrect password." });
            }
          }
        }
      }
    } catch (err) {
      console.error("[AUTH] MongoDB login failed, falling back to JSON:", err.message);
    }
  }

  if (!user) {
    // Fallback JSON DB mode
    const db = readDB();
    if (!db.users) {
      db.users = [db.user];
    }
    user = db.users.find(u => u.email === email && u.role === resolvedRole);
    if (!user) {
      if (isGoogle) {
        user = {
          id: email.split('@')[0],
          name: email.split('@')[0],
          email: email,
          password: `google-oauth-passwordless-${Date.now()}`,
          level: 1,
          xp: 0,
          totalXP: 1000,
          verifications: 0,
          totalReports: 0,
          avatar: '',
          role: resolvedRole
        };
        db.users.push(user);
        db.user = user;
        writeDB(db);
        console.log(`[AUTH] Created new JSON Google user: ${email}`);
      } else {
        return res.status(401).json({ success: false, message: "User not found with matching email and role." });
      }
    } else {
      if (!isGoogle) {
        if (!user.password) {
          const salt = await bcrypt.genSalt(10);
          user.password = await bcrypt.hash(password, salt);
          writeDB(db);
          console.log(`[AUTH] Upgraded password for existing JSON user: ${email}`);
        } else {
          const isMatch = await bcrypt.compare(password, user.password);
          if (!isMatch) {
            return res.status(401).json({ success: false, message: "Incorrect password." });
          }
        }
      }
    }
    
    db.user = user;
    writeDB(db);
  }

  return res.json({
    success: true,
    token: `mock-email-session-jwt-${email}`,
    user
  });
});

// 1b. Email Register (New secure endpoint)
app.post('/api/auth/register', async (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required." });
  }

  const resolvedRole = role || 'citizen';
  console.log(`[AUTH] Register request for email: ${email}, role: ${resolvedRole}`);

  if (isMongoConnected) {
    try {
      const existingUser = await User.findOne({ email, role: resolvedRole });
      if (existingUser) {
        return res.status(400).json({ success: false, message: "User with this email and role already exists." });
      }

      const newUser = await User.create({
        email,
        password, // Pre-save hook will hash this!
        name: email.split('@')[0],
        avatar: '',
        xp: 0,
        level: 1,
        totalXP: 1000,
        verifications: 0,
        totalReports: 0,
        role: resolvedRole
      });

      console.log(`[AUTH] Registered new MongoDB user: ${email}`);
      return res.json({ success: true, message: "Registration successful." });
    } catch (err) {
      console.error("[AUTH] MongoDB registration failed, falling back to JSON:", err.message);
    }
  }

  // Fallback JSON DB mode
  const db = readDB();
  if (!db.users) {
    db.users = [db.user];
  }

  const existingUser = db.users.find(u => u.email === email && u.role === resolvedRole);
  if (existingUser) {
    return res.status(400).json({ success: false, message: "User with this email and role already exists." });
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const newUser = {
    id: email.split('@')[0],
    name: email.split('@')[0],
    email: email,
    password: hashedPassword,
    level: 1,
    xp: 0,
    totalXP: 1000,
    verifications: 0,
    totalReports: 0,
    avatar: '',
    role: resolvedRole
  };

  db.users.push(newUser);
  writeDB(db);
  console.log(`[AUTH] Registered new JSON user: ${email}`);

  return res.json({ success: true, message: "Registration successful." });
});

// 1b. Google Sign-In simulated auth
app.post('/api/auth/google-signin', async (req, res) => {
  const { credential } = req.body;
  console.log(`[AUTH] Verifying Google token: ${credential ? credential.substring(0, 20) + '...' : 'none'}`);
  
  let user;
  if (isMongoConnected) {
    user = await User.findOne();
  }
  
  if (!user) {
    const db = readDB();
    user = db.user;
  }

  return res.json({
    success: true,
    token: `mock-google-session-jwt-${user.email}`,
    user
  });
});

// Helper to get user by token
const getUserByToken = async (token) => {
  let email = null;
  if (token) {
    if (token.startsWith("mock-email-session-jwt-")) {
      email = token.replace("mock-email-session-jwt-", "");
    } else if (token.startsWith("mock-google-session-jwt-")) {
      email = token.replace("mock-google-session-jwt-", "");
    }
  }

  let user = null;
  if (isMongoConnected && email) {
    try {
      user = await User.findOne({ email });
    } catch (err) {
      console.error(err);
    }
  }

  if (!user) {
    const db = readDB();
    if (email && db.users) {
      user = db.users.find(u => u.email === email);
    }
    if (!user) {
      user = db.user;
    }
  }
  return user;
};

// 2. Fetch User Profile
app.get('/api/profile', async (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];
  const user = await getUserByToken(token);

  res.json({
    success: true,
    user
  });
});

// 2b. Fetch User Profile alias `/api/user/profile` (Specifically requested)
app.get('/api/user/profile', async (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];
  const user = await getUserByToken(token);

  res.json({
    success: true,
    user
  });
});

// 3. Fetch Issues list (supports category query filtering)
app.get('/api/issues', async (req, res) => {
  const { category } = req.query;
  console.log(`[API] Fetching issues. Filter category: ${category || 'All'}`);

  if (isMongoConnected) {
    try {
      const filter = category && category !== 'All' ? { category } : {};
      const dbIssues = await Issue.find(filter);
      // Map MongoDB ObjectIDs to ID strings for compatibility with frontend expectations
      const formatted = dbIssues.map(issue => {
        const obj = issue.toObject();
        obj.id = issue._id.toString();
        return obj;
      });
      return res.json({ success: true, issues: formatted });
    } catch (err) {
      console.error(err);
    }
  }

  const db = readDB();
  const filtered = category && category !== 'All'
    ? db.issues.filter(i => i.category === category)
    : db.issues;
  res.json({
    success: true,
    issues: filtered
  });
});

// 4. Fetch specific issue details
app.get('/api/issues/:id', async (req, res) => {
  const { id } = req.params;
  
  if (isMongoConnected) {
    try {
      const issue = mongoose.isValidObjectId(id)
        ? await Issue.findById(id)
        : await Issue.findOne({ id });
      
      if (issue) {
        const obj = issue.toObject();
        obj.id = issue._id.toString();
        return res.json({ success: true, issue: obj });
      }
    } catch (err) {
      console.error(err);
    }
  }

  const db = readDB();
  const issue = db.issues.find(i => i.id === id);
  if (!issue) {
    return res.status(404).json({ success: false, message: "Issue not found" });
  }
  res.json({
    success: true,
    issue
  });
});

// 5. Submit new issue
app.post('/api/issues', upload.single('image'), async (req, res) => {
  const { description, category, tags, latitude, longitude, address } = req.body;

  let filename = '';
  let mockImageUrl = 'https://lh3.googleusercontent.com/aida-public/AB6AXuCdbWdvUJHCpzgzLar4fVGyVD6jGJK3gUiapYdvja4RfEBsEqGhK4zEo_XfSydP3z6Glapm7LFm0CTX0hyy39YEAB_Js4GyQdfZ9PyiI3krDsmkCGDmNflXqiJo5XIo29WXn-tek24Zcqs-RT7xBqi-HCZEylC9wUjNw_3xUKmsuuqmk5dZAIHPClp2FMwojIC7XTwAxq2Gp2NRMCuf3kJPOKyMmSskBJfIEJfwD_dZoX1SW2JyCe2LqoATAfTyBv9Tw1FHRK-TiKvr';
  
  if (req.file) {
    filename = req.file.filename;
    mockImageUrl = `http://localhost:${PORT}/uploads/${filename}`;
  }

  let aiSuggestedCategory = category || "Pothole";
  let aiSuggestedTags = tags ? (Array.isArray(tags) ? tags : JSON.parse(tags)) : ["Hazardous"];

  // Fallback keyword categorization if category was not explicitly sent
  if (!category && description) {
    const descLower = description.toLowerCase();
    if (descLower.includes('dark') || descLower.includes('light') || descLower.includes('bulb') || descLower.includes('lamp')) {
      aiSuggestedCategory = "Street Light Out";
      aiSuggestedTags = ["Urgent"];
    } else if (descLower.includes('wall') || descLower.includes('spray') || descLower.includes('paint')) {
      aiSuggestedCategory = "Graffiti";
      aiSuggestedTags = [];
    } else if (descLower.includes('water') || descLower.includes('leak') || descLower.includes('burst')) {
      aiSuggestedCategory = "Water Leak";
      aiSuggestedTags = ["Hazardous", "Urgent"];
    } else if (descLower.includes('crack') || descLower.includes('sidewalk') || descLower.includes('walk')) {
      aiSuggestedCategory = "Sidewalk Damage";
      aiSuggestedTags = ["Traffic Blocking"];
    }
  }

  if (isMongoConnected) {
    try {
      const user = await User.findOne();
      const newIssue = new Issue({
        title: `${aiSuggestedCategory} reported at ${address || 'Civic Location'}`,
        category: aiSuggestedCategory,
        priority: aiSuggestedTags.includes('Urgent') ? 'High' : (aiSuggestedTags.includes('Hazardous') ? 'High' : 'Medium'),
        status: "Unresolved",
        description: description || `User reported ${aiSuggestedCategory.toLowerCase()} issue.`,
        address: address || "123 Civic Ave",
        latitude: latitude ? parseFloat(latitude) : 47.615,
        longitude: longitude ? parseFloat(longitude) : -122.341,
        imageUrl: mockImageUrl,
        verifications: 0,
        reportedBy: user ? user.name : "Alex Rivera",
        tags: aiSuggestedTags,
        timeline: [
          { title: "Reported Today", desc: `Submitted by ${user ? user.name : "Alex Rivera"}`, type: "submit", active: true },
          { title: "Awaiting Verification", desc: "Needs upvotes from other community members to be confirmed.", type: "confirm", active: false },
          { title: "Status: Unresolved", desc: "Awaiting dispatch from Municipal Works.", type: "status", active: false }
        ]
      });

      await newIssue.save();
      
      let updatedUser = null;
      if (user) {
        user.totalReports += 1;
        user.xp += 100;
        if (user.xp >= user.totalXP) {
          user.level += 1;
          user.xp = user.xp - user.totalXP;
        }
        await user.save();
        updatedUser = user.toObject();
      }

      const returnObj = newIssue.toObject();
      returnObj.id = newIssue._id.toString();

      return res.json({
        success: true,
        issue: returnObj,
        user: updatedUser
      });
    } catch (err) {
      console.error(err);
    }
  }

  // File Fallback
  const db = readDB();
  const newIssue = {
    id: (db.issues.length + 1).toString(),
    title: `${aiSuggestedCategory} reported at ${address || 'Civic Location'}`,
    category: aiSuggestedCategory,
    priority: aiSuggestedTags.includes('Urgent') ? 'High' : (aiSuggestedTags.includes('Hazardous') ? 'High' : 'Medium'),
    status: "Unresolved",
    description: description || `User reported ${aiSuggestedCategory.toLowerCase()} issue.`,
    address: address || "123 Civic Ave",
    latitude: latitude ? parseFloat(latitude) : 47.615,
    longitude: longitude ? parseFloat(longitude) : -122.341,
    imageUrl: mockImageUrl,
    verifications: 0,
    reportedAt: new Date().toISOString(),
    reportedBy: db.user.name,
    tags: aiSuggestedTags,
    timeline: [
      { title: "Reported Today", desc: `Submitted by ${db.user.name}`, type: "submit", active: true },
      { title: "Awaiting Verification", desc: "Needs upvotes from other community members to be confirmed.", type: "confirm", active: false },
      { title: "Status: Unresolved", desc: "Awaiting dispatch from Municipal Works.", type: "status", active: false }
    ]
  };

  db.issues.push(newIssue);
  db.user.totalReports += 1;
  db.user.xp += 100;
  if (db.user.xp >= db.user.totalXP) {
    db.user.level += 1;
    db.user.xp = db.user.xp - db.user.totalXP;
  }

  writeDB(db);
  res.json({
    success: true,
    issue: newIssue,
    user: db.user
  });
});

// 6. Upvote/Verify issue and reward XP (Specifically requested)
app.post('/api/issues/:id/verify', async (req, res) => {
  const { id } = req.params;
  
  if (isMongoConnected) {
    try {
      const issue = mongoose.isValidObjectId(id)
        ? await Issue.findById(id)
        : await Issue.findOne({ id });
      
      if (issue) {
        issue.verifications += 1;
        if (issue.timeline && issue.timeline[1]) {
          issue.timeline[1].active = true;
          issue.timeline[1].title = `Confirmed by ${issue.verifications} User${issue.verifications > 1 ? 's' : ''}`;
        }
        await issue.save();

        const user = await User.findOne();
        if (user) {
          user.verifications += 1;
          user.xp += 25;
          if (user.xp >= user.totalXP) {
            user.level += 1;
            user.xp = user.xp - user.totalXP;
          }
          await user.save();
          
          const returnIssue = issue.toObject();
          returnIssue.id = issue._id.toString();
          return res.json({ success: true, issue: returnIssue, user });
        }
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Fallback
  const db = readDB();
  const issue = db.issues.find(i => i.id === id);
  if (!issue) {
    return res.status(404).json({ success: false, message: "Issue not found" });
  }

  issue.verifications += 1;
  if (issue.timeline && issue.timeline[1]) {
    issue.timeline[1].active = true;
    issue.timeline[1].title = `Confirmed by ${issue.verifications} User${issue.verifications > 1 ? 's' : ''}`;
  }

  db.user.verifications += 1;
  db.user.xp += 25;
  if (db.user.xp >= db.user.totalXP) {
    db.user.level += 1;
    db.user.xp = db.user.xp - db.user.totalXP;
  }
  writeDB(db);
  res.json({
    success: true,
    issue,
    user: db.user
  });
});

// 6b. Update issue status
app.patch('/api/issues/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  console.log(`[API] Status update request for issue ${id} to: ${status}`);

  if (!status) {
    return res.status(400).json({ success: false, message: "Status is required." });
  }

  if (isMongoConnected) {
    try {
      const issue = mongoose.isValidObjectId(id)
        ? await Issue.findById(id)
        : await Issue.findOne({ id });

      if (issue) {
        issue.status = status;
        
        // Also update the status item in the timeline if applicable
        if (issue.timeline && issue.timeline.length > 0) {
          const statusItemIndex = issue.timeline.findIndex(item => item.type === 'status' || item.title.startsWith('Status:'));
          if (statusItemIndex !== -1) {
            issue.timeline[statusItemIndex].title = `Status: ${status}`;
            issue.timeline[statusItemIndex].active = status !== 'Unresolved';
            if (status === 'Resolved') {
              issue.timeline[statusItemIndex].desc = `Resolved on ${new Date().toLocaleDateString()}`;
            } else if (status === 'In Progress') {
              issue.timeline[statusItemIndex].desc = `Maintenance crew dispatched.`;
            }
          }
        }
        
        await issue.save();
        const returnIssue = issue.toObject();
        returnIssue.id = issue._id.toString();
        return res.json({ success: true, issue: returnIssue });
      }
    } catch (err) {
      console.error(err);
      return res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  // Fallback
  const db = readDB();
  const issue = db.issues.find(i => i.id === id);
  if (!issue) {
    return res.status(404).json({ success: false, message: "Issue not found" });
  }

  issue.status = status;
  if (issue.timeline && issue.timeline.length > 0) {
    const statusItemIndex = issue.timeline.findIndex(item => item.type === 'status' || item.title.startsWith('Status:'));
    if (statusItemIndex !== -1) {
      issue.timeline[statusItemIndex].title = `Status: ${status}`;
      issue.timeline[statusItemIndex].active = status !== 'Unresolved';
      if (status === 'Resolved') {
        issue.timeline[statusItemIndex].desc = `Resolved on ${new Date().toLocaleDateString()}`;
      } else if (status === 'In Progress') {
        issue.timeline[statusItemIndex].desc = `Maintenance crew dispatched.`;
      }
    }
  }

  writeDB(db);
  res.json({
    success: true,
    issue
  });
});

// 7. Gemini Image Analysis Endpoint (Specifically requested)
app.post('/api/issues/analyze', upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No image file uploaded." });
  }

  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (!geminiApiKey) {
    console.warn("[GEMINI] GEMINI_API_KEY environment variable is missing. Running in simulated fallback mode.");
    
    // Fallback simulation
    const mockFilename = req.file.filename;
    return res.json({
      success: true,
      analysis: {
        Category: "Pothole",
        Priority: "Medium",
        "AI Analysis text": `Simulated analysis of uploaded file: ${mockFilename}. High-contrast detection identifies cracked pavement details matching a pothole.`
      }
    });
  }

  try {
    const genAI = new GoogleGenerativeAI(geminiApiKey);
    // Specifically requested: Gemini 1.5 Flash multimodal model
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = "Analyze this image for a civic infrastructure issues app. Classify the issue depicted in the photo and suggest a category. Return a JSON object with strictly these keys: 'Category' (suggested category name, e.g., Pothole, Street Light Out, Graffiti, Water Leak, Sidewalk Damage), 'Priority' (suggested urgency level: Low, Medium, High), and 'AI Analysis text' (a short, descriptive paragraph explaining what is broken and its potential safety implications). Do not return markdown wrappers, return raw JSON string.";

    const imagePart = {
      inlineData: {
        data: fs.readFileSync(req.file.path).toString("base64"),
        mimeType: req.file.mimetype
      }
    };

    console.log(`[GEMINI] Analyzing concern photo...`);
    const result = await model.generateContent([prompt, imagePart]);
    const responseText = result.response.text();
    
    let cleanJSON = responseText.trim();
    if (cleanJSON.startsWith("```json")) {
      cleanJSON = cleanJSON.substring(7, cleanJSON.length - 3).trim();
    } else if (cleanJSON.startsWith("```")) {
      cleanJSON = cleanJSON.substring(3, cleanJSON.length - 3).trim();
    }

    const analysis = JSON.parse(cleanJSON);
    res.json({
      success: true,
      analysis
    });
  } catch (error) {
    console.error("[GEMINI] Analysis failed:", error.message);
    res.status(500).json({
      success: false,
      message: "Gemini analysis error",
      error: error.message
    });
  }
});

// Boot Database & Server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Community Hero Express server started on http://localhost:${PORT}`);
  });
});

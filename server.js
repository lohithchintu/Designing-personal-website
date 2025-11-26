const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

// File to store messages
const filePath = path.join(__dirname, "submissions.json");

// Create file if not exists
if (!fs.existsSync(filePath)) {
  fs.writeFileSync(filePath, JSON.stringify([]));
}
 //Homepage route (Fix for "Cannot GET /")
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Handle contact form POST request
app.post("/contact", (req, res) => {
  const data = req.body;

  // Basic validation
  if (!data.name || !data.email || !data.message) {
    return res.status(400).json({ error: "All fields required" });
  }

  // Read existing messages
  let oldData = JSON.parse(fs.readFileSync(filePath));

  // Add new message
  oldData.push({
    name: data.name,
    email: data.email,
    message: data.message,
    receivedAt: new Date().toISOString()
  });

  // Save back to file
  fs.writeFileSync(filePath, JSON.stringify(oldData, null, 2));

  res.json({ success: true, message: "Message saved!" });
});

// Admin route to view saved messages
app.get("/admin/messages", (req, res) => {
  const data = JSON.parse(fs.readFileSync(filePath));
  res.json(data);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
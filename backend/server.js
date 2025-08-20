require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const crypto = require("crypto");

const app = express();
app.use(express.json());
app.use(cors());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log(" Database Connected"))
  .catch((err) => console.error("DB Error:", err));

const linkSchema = new mongoose.Schema(
  {
    originalUrl: String,
    shortCode: { type: String, unique: true },
    expiryDate: Date,
    clicks: { type: Number, default: 0 },
    visits: [
      {
        time: { type: Date, default: Date.now },
        userAgent: String,
      },
    ],
  },
  { timestamps: true }
);

const Link = mongoose.model("Link", linkSchema);

function randomCode(size = 6) {
  return crypto.randomBytes(size).toString("base64url").slice(0, size);
}


app.post("/api/make", async (req, res) => {
  const { original, code, duration } = req.body;
  const shortCode = code || randomCode();
  const expiry = duration
    ? new Date(Date.now() + duration * 60 * 1000)
    : new Date(Date.now() + 15 * 60 * 1000);

  try {
    const newLink = new Link({ originalUrl: original, shortCode, expiryDate: expiry });
    await newLink.save();
    res.json(newLink);
  } catch (err) {
    res.status(400).json({ error: "Code already used" });
  }
});


app.get("/:alias", async (req, res) => {
  const alias = req.params.alias;
  const found = await Link.findOne({ shortCode: alias });

  if (!found) return res.status(404).send("Not found");
  if (found.expiryDate && new Date() > found.expiryDate) {
    return res.status(410).send("Expired");
  }

  found.clicks += 1;
  found.visits.push({ userAgent: req.headers["user-agent"] || "unknown" });
  await found.save();

  res.redirect(found.originalUrl);
});


app.get("/api/history", async (req, res) => {
  const records = await Link.find().sort({ createdAt: -1 });
  res.json(records);
});

app.listen(5000, () => console.log(" Server running at http://localhost:5000"));

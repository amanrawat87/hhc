import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import sanitizeHtmlLib from "sanitize-html";
import { loadLocalEnv } from "./_env.mjs";

import GlobalSetting from "../src/models/GlobalSetting.js";
import Banner from "../src/models/Banner.js";
import CmsPage from "../src/models/CmsPage.js";
import CounterStat from "../src/models/CounterStat.js";
import HowItWorksStep from "../src/models/HowItWorksStep.js";
import Event from "../src/models/Event.js";
import HappyMoment from "../src/models/HappyMoment.js";
import InstagramReel from "../src/models/InstagramReel.js";
import Member from "../src/models/Member.js";
import AdvisoryMember from "../src/models/AdvisoryMember.js";
import Associate from "../src/models/Associate.js";
import Award from "../src/models/Award.js";
import GalleryAlbum from "../src/models/GalleryAlbum.js";
import GalleryPhoto from "../src/models/GalleryPhoto.js";
import VideoItem from "../src/models/VideoItem.js";
import BlogCategory from "../src/models/BlogCategory.js";
import BlogPost from "../src/models/BlogPost.js";
import BlogComment from "../src/models/BlogComment.js";
import Testimonial from "../src/models/Testimonial.js";
import FaqItem from "../src/models/FaqItem.js";
import VendorCategory from "../src/models/VendorCategory.js";
import VendorSubcategory from "../src/models/VendorSubcategory.js";
import Vendor from "../src/models/Vendor.js";
import VendorReview from "../src/models/VendorReview.js";
import VendorRequirement from "../src/models/VendorRequirement.js";
import Enquiry from "../src/models/Enquiry.js";
import MembershipPlan from "../src/models/MembershipPlan.js";
import { GeoCountry, GeoState, GeoCity } from "../src/models/GeoLocation.js";

loadLocalEnv();

const SKIP_TABLES = new Set([
  "tbl_admin",
  "tbl_users",
  "tbl_collaborators",
]);

const SKIP_MEDIA_FOLDERS = new Set(["career"]);
const ALLOWED_MEDIA_EXTS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
  ".svg",
  ".pdf",
]);

function slugify(val, fallback = "item") {
  const s = String(val || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return s || fallback;
}

function cleanHtml(dirty) {
  if (!dirty || typeof dirty !== "string") return "";
  return sanitizeHtmlLib(dirty, {
    allowedTags: sanitizeHtmlLib.defaults.allowedTags.concat([
      "img",
      "h1",
      "h2",
      "figure",
      "figcaption",
    ]),
    allowedAttributes: {
      ...sanitizeHtmlLib.defaults.allowedAttributes,
      img: ["src", "alt", "title", "width", "height"],
      "*": ["class"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
  });
}

function extractYouTubeId(url) {
  const str = String(url || "").trim();
  const match =
    str.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,15})/) ||
    [];
  return match[1] || "";
}

function normalizeStatus(val) {
  const str = String(val ?? "").trim().toLowerCase();
  return str === "1" || str === "active" || str === "true"
    ? "active"
    : "inactive";
}

function parseSqlValues(valuesSection) {
  const rows = [];
  let i = 0;
  const len = valuesSection.length;

  while (i < len) {
    while (i < len && valuesSection[i] !== "(") i++;
    if (i >= len) break;
    i++; // skip '('

    const row = [];
    while (i < len) {
      while (i < len && /\s/.test(valuesSection[i])) i++;
      if (i >= len) break;

      if (valuesSection[i] === ")") {
        i++;
        break;
      }

      let val = null;
      if (valuesSection[i] === "'") {
        i++; // skip opening quote
        let buf = "";
        while (i < len) {
          const ch = valuesSection[i];
          if (ch === "\\") {
            const next = valuesSection[i + 1];
            if (next === "n") buf += "\n";
            else if (next === "r") buf += "\r";
            else if (next === "t") buf += "\t";
            else if (next === "0") buf += "\0";
            else buf += next ?? "";
            i += 2;
            continue;
          }
          if (ch === "'") {
            if (valuesSection[i + 1] === "'") {
              buf += "'";
              i += 2;
              continue;
            }
            i++;
            break;
          }
          buf += ch;
          i++;
        }
        val = buf;
      } else {
        const start = i;
        while (
          i < len &&
          valuesSection[i] !== "," &&
          valuesSection[i] !== ")"
        ) {
          i++;
        }
        const token = valuesSection.slice(start, i).trim();
        if (token.toUpperCase() === "NULL") {
          val = null;
        } else if (/^-?\d+(\.\d+)?$/.test(token)) {
          val = Number(token);
        } else {
          val = token;
        }
      }

      row.push(val);
      while (i < len && /\s/.test(valuesSection[i])) i++;
      if (valuesSection[i] === ",") {
        i++;
      } else if (valuesSection[i] === ")") {
        i++;
        break;
      }
    }
    rows.push(row);
  }
  return rows;
}

function parseSqlTables(sqlText) {
  const data = new Map();
  let pos = 0;
  const len = sqlText.length;

  while (pos < len) {
    const insertIdx = sqlText.indexOf("INSERT INTO `", pos);
    if (insertIdx === -1) break;

    const tblStart = insertIdx + "INSERT INTO `".length;
    const tblEnd = sqlText.indexOf("`", tblStart);
    if (tblEnd === -1) break;
    const table = sqlText.slice(tblStart, tblEnd);

    const openCols = sqlText.indexOf("(", tblEnd);
    const closeCols = sqlText.indexOf(") VALUES", openCols);
    if (openCols === -1 || closeCols === -1) {
      pos = tblEnd + 1;
      continue;
    }

    const cols = sqlText
      .slice(openCols + 1, closeCols)
      .split(",")
      .map((c) => c.trim().replace(/^`|`$/g, ""));

    // Scan forward to statement terminator ';' OUTSIDE SQL string literals
    let cur = closeCols + ") VALUES".length;
    let inString = false;
    while (cur < len) {
      const ch = sqlText[cur];
      if (inString) {
        if (ch === "\\") {
          cur += 2;
          continue;
        }
        if (ch === "'") {
          if (sqlText[cur + 1] === "'") {
            cur += 2;
            continue;
          }
          inString = false;
        }
      } else {
        if (ch === "'") {
          inString = true;
        } else if (ch === ";") {
          break;
        }
      }
      cur++;
    }

    const valuesSection = sqlText.slice(closeCols + ") VALUES".length, cur);
    pos = cur + 1;

    if (SKIP_TABLES.has(table)) continue;

    const parsedRows = parseSqlValues(valuesSection);
    if (!data.has(table)) data.set(table, []);
    const list = data.get(table);

    for (const row of parsedRows) {
      const obj = {};
      for (let idx = 0; idx < cols.length; idx++) {
        obj[cols[idx]] = row[idx] ?? null;
      }
      list.push(obj);
    }
  }
  return data;
}

async function copyLegacyMedia(phpUploadsDir, nextPublicDir) {
  const index = new Map();
  if (!fs.existsSync(phpUploadsDir)) {
    console.warn(`Uploads source directory not found: ${phpUploadsDir}`);
    return index;
  }

  let copied = 0;
  let skipped = 0;

  function walk(currentDir, relPrefix) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;

      if (entry.isDirectory()) {
        if (SKIP_MEDIA_FOLDERS.has(entry.name.toLowerCase())) continue;
        walk(fullPath, relPath);
        continue;
      }

      const ext = path.extname(entry.name).toLowerCase();
      if (!ALLOWED_MEDIA_EXTS.has(ext)) continue;

      const destRel = path.join("uploads", "legacy", relPath);
      const destFull = path.join(nextPublicDir, destRel);
      fs.mkdirSync(path.dirname(destFull), { recursive: true });
      if (!fs.existsSync(destFull)) {
        fs.copyFileSync(fullPath, destFull);
        copied++;
      } else {
        skipped++;
      }

      const publicUrl = "/" + destRel.replace(/\\/g, "/");
      index.set(relPath.replace(/\\/g, "/"), publicUrl);
      if (!index.has(entry.name)) {
        index.set(entry.name, publicUrl);
      }
    }
  }

  walk(phpUploadsDir, "");
  console.log(`Legacy media synced: ${copied} copied, ${skipped} already present.`);
  return index;
}

function resolveMedia(mediaIndex, rawValue, preferredFolders = []) {
  const val = String(rawValue || "").trim();
  if (!val) return "";
  if (val.startsWith("http://") || val.startsWith("https://")) return val;

  const normalized = val.replace(/^\/+/, "").replace(/^uploads\//i, "");
  if (mediaIndex.has(normalized)) return mediaIndex.get(normalized);

  for (const folder of preferredFolders) {
    const candidate = `${folder}/${normalized}`;
    if (mediaIndex.has(candidate)) return mediaIndex.get(candidate);
  }

  const baseName = path.posix.basename(normalized);
  if (mediaIndex.has(baseName)) return mediaIndex.get(baseName);

  return "";
}

async function upsertByKey(Model, keyField, docs) {
  if (!docs.length) return 0;
  const ops = docs.map((doc) => ({
    updateOne: {
      filter: { [keyField]: doc[keyField] },
      update: { $set: doc },
      upsert: true,
    },
  }));
  await Model.bulkWrite(ops, { ordered: false });
  return docs.length;
}

async function run() {
  const uri = (process.env.MONGO_URI || process.env.MONGODB_URI || "").trim();
  if (!uri || uri.includes("replace_with")) {
    console.error("Error: Configure a fresh MONGO_URI in .env.local before running migration.");
    process.exit(1);
  }

  const skipMedia = process.argv.includes("--skip-media");
  const rootDir = path.resolve(process.cwd(), "..");
  const sqlPath = path.join(rootDir, "hhc_db.sql");
  const phpUploadsDir = path.join(rootDir, "uploads");
  const nextPublicDir = path.join(process.cwd(), "public");

  if (!fs.existsSync(sqlPath)) {
    console.error(`Error: hhc_db.sql not found at ${sqlPath}`);
    process.exit(1);
  }

  console.log("Connecting to MongoDB...");
  await mongoose.connect(uri, {
    dbName: "hhc_modern",
    serverSelectionTimeoutMS: 10000,
  });

  const mediaIndex = skipMedia
    ? new Map()
    : await copyLegacyMedia(phpUploadsDir, nextPublicDir);

  console.log("Reading and parsing hhc_db.sql...");
  const sqlText = fs.readFileSync(sqlPath, "utf8");
  const tables = parseSqlTables(sqlText);
  console.log(`Parsed ${tables.size} active tables from hhc_db.sql.`);

  // 1. GlobalSetting
  const profile = (tables.get("tbl_profile") || [])[0] || {};
  const contact = (tables.get("tbl_contact") || [])[0] || {};
  const announcement = (tables.get("tbl_announcement") || [])[0] || {};

  await GlobalSetting.findOneAndUpdate(
    { key: "default" },
    {
      $set: {
        key: "default",
        siteTitle: profile.pro_title || "Happy Hotelier Club",
        metaKeyword: profile.pro_keyword || "",
        metaDescription: profile.pro_detail || "",
        logoUrl: resolveMedia(mediaIndex, profile.pro_logo),
        faviconUrl: resolveMedia(mediaIndex, profile.pro_favicon),
        phone1: contact.con_phone1 || "",
        phone2: contact.con_phone2 || "",
        email1: contact.con_email1 || "",
        email2: contact.con_email2 || "",
        address: contact.con_address || "",
        aboutSummary: contact.con_detail || "",
        mapEmbedUrl: contact.con_map || "",
        social: {
          facebook: contact.con_facebook || "",
          instagram: contact.con_instagram || "",
          linkedin: contact.con_linkedin || "",
          twitter: contact.con_twitter || "",
          youtube: contact.con_youtube || "",
          whatsapp: contact.con_google || "",
        },
        announcement: {
          enabled: String(announcement.an_status) === "1",
          text: announcement.an_text || "",
          link: announcement.an_link || "",
        },
      },
    },
    { upsert: true }
  );

  // 2. Banners
  const banners = (tables.get("tbl_banner") || []).map((r) => ({
    legacyId: Number(r.bnr_id),
    title: r.bnr_title || "",
    heading: r.bnr_heading || "",
    detail: r.bnr_detail || "",
    position: Number(r.bnr_position || 1),
    link: r.bnr_link || "",
    altText: r.bnr_alt || r.bnr_title || "",
    image: resolveMedia(mediaIndex, r.bnr_image, ["banner"]) || "/uploads/legacy/about-us.jpg",
    status: normalizeStatus(r.bnr_status),
  }));
  await upsertByKey(Banner, "legacyId", banners);

  // 3. CMS Pages (tbl_about, tbl_lstyle, tbl_category, tbl_subcategory)
  const cmsDocs = [];
  for (const r of tables.get("tbl_about") || []) {
    cmsDocs.push({
      legacySource: "tbl_about",
      legacyId: Number(r.abt_id),
      slug: r.abt_id === 1 ? "about-us-overview" : `about-${r.abt_id}`,
      title: r.abt_title || "About Happy Hotelier Club",
      section: "about",
      content: cleanHtml(r.abt_details),
      image: resolveMedia(mediaIndex, r.abt_images, ["page"]),
      metaTitle: r.abt_titletag || "",
      metaKeyword: r.abt_keyword || "",
      metaDescription: r.abt_metadesc || "",
      sort: Number(r.abt_id || 1),
      status: "active",
    });
  }
  for (const r of tables.get("tbl_lstyle") || []) {
    cmsDocs.push({
      legacySource: "tbl_lstyle",
      legacyId: Number(r.id),
      slug: "l-style",
      title: r.abt_title || "HHC Lifestyle",
      section: "lifestyle",
      content: cleanHtml(r.abt_details),
      image: resolveMedia(mediaIndex, r.abt_images, ["lstyle"]),
      metaTitle: r.abt_titletag || "",
      metaKeyword: r.abt_keyword || "",
      metaDescription: r.abt_metadesc || "",
      sort: Number(r.id || 1),
      status: "active",
    });
  }
  const seenSlugs = new Set(cmsDocs.map((d) => d.slug));
  for (const r of tables.get("tbl_category") || []) {
    let s = slugify(r.C_url || r.C_name, `category-${r.C_id}`);
    if (seenSlugs.has(s)) s = `${s}-cat-${r.C_id}`;
    seenSlugs.add(s);
    cmsDocs.push({
      legacySource: "tbl_category",
      legacyId: Number(r.C_id),
      slug: s,
      title: r.C_name || "Page",
      subname: r.C_subname || "",
      section: "category",
      content: cleanHtml(r.C_desc),
      image: resolveMedia(mediaIndex, r.C_image, ["category", "page"]),
      metaTitle: r.C_title || "",
      metaKeyword: r.C_keyword || "",
      metaDescription: r.C_metadesc || "",
      sort: Number(r.C_sort || 0),
      status: normalizeStatus(r.C_status),
    });
  }
  for (const r of tables.get("tbl_subcategory") || []) {
    let s = slugify(r.SC_url || r.SC_name, `page-${r.SC_id}`);
    if (seenSlugs.has(s)) s = `${s}-sub-${r.SC_id}`;
    seenSlugs.add(s);
    cmsDocs.push({
      legacySource: "tbl_subcategory",
      legacyId: Number(r.SC_id),
      slug: s,
      title: r.SC_name || "Page",
      section: "subcategory",
      content: cleanHtml(r.SC_desc),
      image: resolveMedia(mediaIndex, r.SC_image, ["page", "category"]),
      metaTitle: r.SC_title || "",
      metaKeyword: r.SC_keyword || "",
      metaDescription: r.SC_metadesc || "",
      sort: Number(r.SC_sort || 0),
      status: normalizeStatus(r.SC_status),
    });
  }
  await upsertByKey(CmsPage, "slug", cmsDocs);

  // 4. Counters & Works
  const counters = (tables.get("tbl_holiday") || []).map((r) => ({
    legacyId: Number(r.h_id),
    icon: resolveMedia(mediaIndex, r.h_icon, ["icons"]),
    countText: String(r.h_date || "0"),
    label: String(r.h_name || ""),
    showIcon: String(r.icons) === "1",
    sort: Number(r.h_id || 0),
    status: normalizeStatus(r.h_status),
  }));
  await upsertByKey(CounterStat, "legacyId", counters);

  const works = (tables.get("tbl_works") || []).map((r) => ({
    legacyId: Number(r.e_id),
    title: String(r.e_name || ""),
    detail: String(r.e_detail || ""),
    image: resolveMedia(mediaIndex, r.e_image, ["events", "icons"]),
    position: Number(r.e_position || 0),
    status: normalizeStatus(r.e_status),
  }));
  await upsertByKey(HowItWorksStep, "legacyId", works);

  // 5. Events & Event Photos
  const eventPhotosMap = new Map();
  for (const ep of tables.get("tbl_event_photos") || []) {
    const eid = Number(ep.e_id);
    if (!eventPhotosMap.has(eid)) eventPhotosMap.set(eid, []);
    const resolved = resolveMedia(mediaIndex, ep.images, ["pastevent", "events", "pe"]);
    if (resolved) {
      eventPhotosMap.get(eid).push({
        legacyId: Number(ep.id),
        image: resolved,
        altText: ep.alt_txt || "",
        sort: Number(ep.sort || 0),
        status: normalizeStatus(ep.status),
      });
    }
  }

  const eventDocs = [];
  for (const r of tables.get("tbl_pastevent") || []) {
    const eid = Number(r.id);
    eventDocs.push({
      legacySource: "pastevent",
      legacyId: eid,
      title: String(r.title || "HHC Event"),
      slug: slugify(r.url || r.title, `event-${eid}`),
      category: "past",
      dateText: String(r.date || ""),
      timeText: String(r.time || ""),
      place: String(r.place || ""),
      image: resolveMedia(mediaIndex, r.image, ["pastevent", "pe"]),
      url: String(r.url || ""),
      buttonLabel: String(r.btnname || "View Highlights"),
      photos: eventPhotosMap.get(eid) || [],
      sort: Number(r.sort || 0),
      status: normalizeStatus(r.status),
    });
  }
  for (const r of tables.get("tbl_event") || []) {
    const eid = Number(r.e_id);
    eventDocs.push({
      legacySource: "trendy",
      legacyId: 100000 + eid,
      title: String(r.e_name || "Featured Event"),
      slug: slugify(r.e_name, `trendy-${eid}`),
      category: "trendy",
      detail: String(r.e_detail || ""),
      image: resolveMedia(mediaIndex, r.e_image, ["events", "ue", "upcomingevents"]),
      sort: Number(r.e_position || 0),
      status: normalizeStatus(r.e_status),
    });
  }
  for (const r of tables.get("tbl_newsevent") || []) {
    const eid = Number(r.ne_id);
    eventDocs.push({
      legacySource: "upcoming",
      legacyId: 200000 + eid,
      title: String(r.ne_name || "Upcoming Event"),
      slug: slugify(r.ne_name, `upcoming-${eid}`),
      category: "upcoming",
      dateText: String(r.ne_date || ""),
      timeText: String(r.ne_time || ""),
      detail: cleanHtml(r.ne_detail || ""),
      image: resolveMedia(mediaIndex, r.ne_image, ["events", "ue", "upcomingevents"]),
      url: String(r.ne_link || ""),
      sort: eid,
      status: normalizeStatus(r.ne_status),
    });
  }
  await upsertByKey(Event, "legacyId", eventDocs);

  // 6. Happy Moments & Instagram Reels
  const momentPhotosByAlbum = new Map();
  for (const mp of tables.get("tbl_moment_photos") || []) {
    const catId = Number(mp.ow_category);
    if (!momentPhotosByAlbum.has(catId)) momentPhotosByAlbum.set(catId, []);
    const resolved = resolveMedia(mediaIndex, mp.ow_image, ["album", "gallery", "gallary"]);
    if (resolved) {
      momentPhotosByAlbum.get(catId).push({
        legacyId: Number(mp.ow_id),
        image: resolved,
      });
    }
  }
  const moments = (tables.get("tbl_moment_albums") || []).map((r) => ({
    legacyId: Number(r.id),
    title: String(r.name || "Moment"),
    slug: slugify(r.url || r.name, `moment-${r.id}`),
    photos: momentPhotosByAlbum.get(Number(r.id)) || [],
    sort: Number(r.sort || 0),
    status: normalizeStatus(r.status),
  }));
  await upsertByKey(HappyMoment, "legacyId", moments);

  const reels = (tables.get("tbl_instagram") || []).map((r) => ({
    legacyId: Number(r.id),
    embedUrl: String(r.instagram || ""),
    sort: Number(r.sort || 0),
    status: normalizeStatus(r.status),
  }));
  await upsertByKey(InstagramReel, "legacyId", reels);

  // 7. Team, Proud Members, Advisory, Associates, Awards
  const members = (tables.get("tbl_team") || []).map((r) => ({
    legacyId: Number(r.e_id),
    name: String(r.e_name || "HHC Member"),
    subname: String(r.e_subname || ""),
    detail: cleanHtml(r.e_detail || ""),
    image: resolveMedia(mediaIndex, r.e_image, ["events", "page", "advisory"]),
    position: Number.isFinite(Number(r.e_position)) ? Number(r.e_position) : 999,
    status: normalizeStatus(r.e_status),
    isHome: String(r.e_home) === "1",
    company: String(r.company || ""),
    designation: String(r.designation || ""),
    classification: String(r.classification || ""),
    tags: String(r.tags || ""),
    zone: String(r.zone || ""),
    experience: String(r.experience || ""),
    memberSince: String(r.member_since || ""),
    locationCity: String(r.location_city || ""),
    category: String(r.category || "Proud Member"),
    whatsapp: String(r.whatsapp || ""),
    propertyType: String(r.property_type || ""),
    instagram: String(r.instagram || ""),
    facebook: String(r.facebook || ""),
    linkedin: String(r.linkedin || ""),
  }));
  await upsertByKey(Member, "legacyId", members);

  const advisory = (tables.get("tbl_advisory_board") || []).map((r) => ({
    legacyId: Number(r.id),
    name: String(r.name || ""),
    image: resolveMedia(mediaIndex, r.image, ["advisory", "events"]),
    description: cleanHtml(r.adesc || ""),
    sort: Number(r.sort || 0),
    status: normalizeStatus(r.status),
  }));
  await upsertByKey(AdvisoryMember, "legacyId", advisory);

  const associates = (tables.get("tbl_associates") || []).map((r) => ({
    legacyId: Number(r.id),
    name: String(r.alt_txt || `Associate ${r.id}`),
    image: resolveMedia(mediaIndex, r.image, ["associates"]),
    altText: String(r.alt_txt || ""),
    sort: Number(r.sort || 0),
    status: normalizeStatus(r.status),
  }));
  await upsertByKey(Associate, "legacyId", associates);

  const awards = (tables.get("tbl_collab") || []).map((r) => ({
    legacyId: Number(r.id),
    title: String(r.title || "Award"),
    url: String(r.url || ""),
    image: resolveMedia(mediaIndex, r.image, ["awards"]),
    altText: String(r.alt || ""),
    sort: Number(r.sort || 0),
    status: normalizeStatus(r.status),
  }));
  await upsertByKey(Award, "legacyId", awards);

  // 8. Photo & Video Galleries
  const albums = (tables.get("tbl_photoalbum") || []).map((r) => ({
    legacyId: Number(r.pa_id),
    title: String(r.pa_name || "Album"),
    slug: slugify(r.pa_name, `album-${r.pa_id}`),
    detail: String(r.pa_detail || ""),
    coverImage: resolveMedia(mediaIndex, r.pa_image, ["album", "photo", "gallery", "gallary"]),
    sort: Number(r.pa_sort || 0),
    status: normalizeStatus(r.pa_status),
  }));
  await upsertByKey(GalleryAlbum, "legacyId", albums);

  const albumDocs = await GalleryAlbum.find({}, "_id legacyId title").lean();
  const albumMap = new Map(albumDocs.map((a) => [a.legacyId, a]));

  const galleryPhotos = [];
  for (const r of tables.get("tbl_photo") || []) {
    const rawList = String(r.p_images || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const matchedAlbum = albumMap.get(Number(r.photoalbum));
    rawList.forEach((imgFile, idx) => {
      const resolved = resolveMedia(mediaIndex, imgFile, ["photo", "album", "gallery", "gallary"]);
      if (!resolved) return;
      galleryPhotos.push({
        legacySource: "tbl_photo",
        legacyId: Number(r.p_id) * 1000 + idx,
        albumId: matchedAlbum?._id || null,
        albumLegacyId: Number(r.photoalbum || 0),
        albumName: matchedAlbum?.title || "",
        title: String(r.p_name || ""),
        image: resolved,
        sort: idx,
        status: normalizeStatus(r.p_status),
      });
    });
  }
  for (const r of tables.get("tbl_gallery") || []) {
    const resolved = resolveMedia(mediaIndex, r.glry_image, ["gallary", "gallery", "photo", "album"]);
    if (!resolved) continue;
    const matchedAlbum = albumMap.get(Number(r.glry_category)) || albumMap.get(Number(r.id_glry));
    galleryPhotos.push({
      legacySource: "tbl_gallery",
      legacyId: 200000 + Number(r.glry_id),
      albumId: matchedAlbum?._id || null,
      albumLegacyId: Number(r.glry_category || 0),
      albumName: matchedAlbum?.title || String(r.glry_name || ""),
      title: String(r.glry_name || ""),
      image: resolved,
      sort: Number(r.glry_sort || 0),
      status: normalizeStatus(r.glry_status),
    });
  }
  for (const r of tables.get("tbl_photocat") || []) {
    const resolved = resolveMedia(mediaIndex, r.p_images, ["gallary", "gallery", "photo", "album"]);
    if (!resolved) continue;
    galleryPhotos.push({
      legacySource: "tbl_photocat",
      legacyId: 300000 + Number(r.p_id),
      albumId: null,
      albumLegacyId: Number(r.photoalbum || 0),
      albumName: String(r.photoalbum || "Event Showcase"),
      title: String(r.photoalbum || ""),
      image: resolved,
      sort: Number(r.p_position || 0),
      status: normalizeStatus(r.p_status),
    });
  }
  await upsertByKey(GalleryPhoto, "legacyId", galleryPhotos);

  const videos = (tables.get("tbl_videoalbum") || []).map((r) => {
    const ytId = extractYouTubeId(r.pa_video);
    return {
      legacyId: Number(r.pa_id),
      title: String(r.pa_name || "Video"),
      youtubeUrl: String(r.pa_video || ""),
      youtubeId: ytId,
      thumbnail: ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : "",
      sort: Number(r.pa_sort || 0),
      status: normalizeStatus(r.pa_status),
    };
  });
  await upsertByKey(VideoItem, "legacyId", videos);

  // 9. Blogs, Categories & Comments
  const blogCats = (tables.get("wt_blog_cat") || []).map((r) => ({
    legacyId: Number(r.id),
    name: String(r.name || "General"),
    slug: slugify(r.url || r.name, `blog-cat-${r.id}`),
    sort: Number(r.sort || 0),
    status: normalizeStatus(r.status),
  }));
  await upsertByKey(BlogCategory, "legacyId", blogCats);

  const blogSlugSet = new Set();
  const blogs = (tables.get("wt_blog") || []).map((r) => {
    let s = slugify(r.url || r.title, `blog-${r.id}`);
    if (blogSlugSet.has(s)) s = `${s}-${r.id}`;
    blogSlugSet.add(s);
    return {
      legacyId: Number(r.id),
      category: String(r.category || ""),
      title: String(r.title || "Untitled Article"),
      slug: s,
      image: resolveMedia(mediaIndex, r.img, ["blogs", "page"]),
      excerpt: String(r.sorttext || ""),
      content: cleanHtml(r.text || ""),
      publishedDate: String(r.date || ""),
      authorName: String(r.name || "HHC Editorial"),
      metaTitle: String(r.metatag || ""),
      metaKeyword: String(r.keyword || ""),
      metaDescription: String(r.metadescription || ""),
      tags: String(r.tag || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      sort: Number(r.sort || 0),
      status: normalizeStatus(r.status),
    };
  });
  await upsertByKey(BlogPost, "legacyId", blogs);

  const blogDocs = await BlogPost.find({}, "_id legacyId slug").lean();
  const blogByLegacy = new Map(blogDocs.map((b) => [b.legacyId, b]));
  const comments = (tables.get("comments") || []).map((r) => {
    const post = blogByLegacy.get(Number(r.blog));
    return {
      legacyId: Number(r.id),
      blogPostId: post?._id || null,
      blogLegacyId: Number(r.blog || 0),
      blogSlug: post?.slug || "",
      name: String(r.name || "Reader"),
      email: String(r.email || "reader@example.com").toLowerCase(),
      message: String(r.message || ""),
      commentDate: r.date ? new Date(r.date) : new Date(),
      reply: String(r.reply || ""),
      replyDate: r.date1 ? new Date(r.date1) : null,
      sort: Number(r.sort || 0),
      status: String(r.status) === "1" ? "approved" : "pending",
    };
  });
  await upsertByKey(BlogComment, "legacyId", comments);

  // 10. Testimonials & FAQs
  const testimonials = (tables.get("tbl_testimonial") || []).map((r) => ({
    legacyId: Number(r.tt_id),
    name: String(r.tt_name || ""),
    profession: String(r.tt_profession || ""),
    detail: String(r.tt_detail || ""),
    date: String(r.tt_date || ""),
    image: resolveMedia(mediaIndex, r.tt_image, ["testimonial"]),
    position: Number(r.tt_position || 0),
    status: normalizeStatus(r.tt_status),
  }));
  await upsertByKey(Testimonial, "legacyId", testimonials);

  const faqs = (tables.get("tbl_faq") || []).map((r) => ({
    legacyId: Number(r.an_id),
    question: String(r.an_text || ""),
    answer: cleanHtml(r.an_link || ""),
    sort: Number(r.an_id || 0),
    status: normalizeStatus(r.an_status),
  }));
  await upsertByKey(FaqItem, "legacyId", faqs);

  // 11. Geo locations (chunked insertMany for speed)
  const countries = (tables.get("tbl_countries") || []).map((r) => ({
    legacyId: Number(r.id),
    name: String(r.name || ""),
    phoneCode: String(r.phonecode || ""),
  }));
  if ((await GeoCountry.countDocuments()) < countries.length && countries.length) {
    await GeoCountry.deleteMany({});
    await GeoCountry.insertMany(countries, { ordered: false });
  }

  const states = (tables.get("tbl_states") || []).map((r) => ({
    legacyId: Number(r.id),
    name: String(r.name || ""),
    countryLegacyId: Number(r.country_id || 0),
    countryCode: String(r.country_code || ""),
  }));
  const stateNameMap = new Map(states.map((s) => [s.legacyId, s.name]));
  if ((await GeoState.countDocuments()) < states.length && states.length) {
    await GeoState.deleteMany({});
    await GeoState.insertMany(states, { ordered: false });
  }

  const cities = (tables.get("tbl_cities") || []).map((r) => ({
    legacyId: Number(r.id),
    name: String(r.name || ""),
    stateLegacyId: Number(r.state_id || 0),
    countryLegacyId: Number(r.country_id || 0),
  }));
  const cityNameMap = new Map(cities.map((c) => [c.legacyId, c.name]));
  const existingCities = await GeoCity.countDocuments();
  if (existingCities < cities.length) {
    if (existingCities > 0) await GeoCity.deleteMany({});
    for (let i = 0; i < cities.length; i += 10000) {
      await GeoCity.insertMany(cities.slice(i, i + 10000), { ordered: false });
      console.log(`Inserted cities batch ${Math.min(i + 10000, cities.length)}/${cities.length}`);
    }
  }

  // 12. Vendor Categories, Subcategories & Vendors (NO passwords migrated)
  const vCatSlugs = new Set();
  const vCats = [];
  for (const r of tables.get("tbl_vendor_category") || []) {
    let s = slugify(r.url || r.name, `vcat-${r.id}`);
    if (vCatSlugs.has(s)) s = `${s}-${r.id}`;
    vCatSlugs.add(s);
    vCats.push({
      legacyId: Number(r.id),
      legacySource: "vendor_category",
      name: String(r.name || ""),
      slug: s,
      sort: Number(r.sort || 0),
      status: normalizeStatus(r.status),
    });
  }
  for (const r of tables.get("tbl_business_category") || []) {
    let s = slugify(r.slug || r.name, `bcat-${r.id}`);
    if (vCatSlugs.has(s)) s = `${s}-b${r.id}`;
    vCatSlugs.add(s);
    vCats.push({
      legacyId: 100000 + Number(r.id),
      legacySource: "business_category",
      name: String(r.name || ""),
      slug: s,
      image: resolveMedia(mediaIndex, r.image, ["business_category", "category"]),
      sort: Number(r.sort || 0),
      status: normalizeStatus(r.status),
    });
  }
  await upsertByKey(VendorCategory, "legacyId", vCats);

  const vSubSlugSet = new Set();
  const vSubcats = (tables.get("tbl_vendor_subcategory") || []).map((r) => {
    let s = slugify(r.url || r.name, `vsub-${r.id}`);
    if (vSubSlugSet.has(s)) s = `${s}-${r.id}`;
    vSubSlugSet.add(s);
    return {
      legacyId: Number(r.id),
      name: String(r.name || ""),
      slug: s,
      image: resolveMedia(mediaIndex, r.image, ["vendors", "category"]),
      sort: Number(r.sort || 0),
      status: normalizeStatus(r.status),
    };
  });
  const subcatMap = new Map(vSubcats.map((sc) => [sc.legacyId, sc]));
  await upsertByKey(VendorSubcategory, "legacyId", vSubcats);

  const aboutByVendor = new Map();
  for (const va of tables.get("tbl_vendorabout") || []) {
    aboutByVendor.set(Number(va.vendor_id), {
      title: String(va.title || ""),
      text: cleanHtml(va.text || ""),
      image: resolveMedia(mediaIndex, va.image, ["vendors"]),
    });
  }
  const bannersByVendor = new Map();
  for (const vb of tables.get("tbl_vendorbanner") || []) {
    const vid = Number(vb.vendor_id);
    if (!bannersByVendor.has(vid)) bannersByVendor.set(vid, []);
    const img = resolveMedia(mediaIndex, vb.li_image, ["vendors", "banner"]);
    if (img) {
      bannersByVendor.get(vid).push({
        legacyId: Number(vb.li_id),
        image: img,
        position: Number(vb.li_position || 0),
        status: normalizeStatus(vb.li_status),
      });
    }
  }
  const productsByVendor = new Map();
  for (const vp of tables.get("tbl_vendorlisting") || []) {
    const vid = Number(vp.vendor_id);
    if (!productsByVendor.has(vid)) productsByVendor.set(vid, []);
    productsByVendor.get(vid).push({
      legacyId: Number(vp.id),
      title: String(vp.title || "Product"),
      price: String(vp.price || ""),
      quantity: String(vp.quantity || ""),
      delivery: String(vp.delivery || ""),
      image: resolveMedia(mediaIndex, vp.image, ["vendors"]),
      description: cleanHtml(vp.text || ""),
      status: normalizeStatus(vp.status),
    });
  }
  const videosByVendor = new Map();
  for (const vv of tables.get("tbl_vendervideo") || []) {
    if (String(vv.v_status) !== "1") continue;
    videosByVendor.set(
      Number(vv.vendor_id),
      [vv.v_url1, vv.v_url2, vv.v_url3, vv.v_url4].filter(Boolean)
    );
  }
  const mapByVendor = new Map();
  for (const vm of tables.get("tbl_vendormap") || []) {
    mapByVendor.set(Number(vm.vendor_id), String(vm.v_url || ""));
  }
  const viewsByVendor = new Map();
  for (const vw of tables.get("tbl_vendor_views") || []) {
    const vid = Number(vw.vendor_id);
    viewsByVendor.set(vid, (viewsByVendor.get(vid) || 0) + 1);
  }
  const likesByVendor = new Map();
  for (const lk of tables.get("tbl_vendor_likedislike") || []) {
    const vid = Number(lk.post_id);
    const cur = likesByVendor.get(vid) || { like: 0, dislike: 0 };
    if (String(lk.rating_action).toLowerCase() === "like") cur.like++;
    else cur.dislike++;
    likesByVendor.set(vid, cur);
  }

  const vendorSlugSet = new Set();
  const vendorDocs = (tables.get("tbl_vendors") || []).map((r) => {
    const vid = Number(r.id);
    const subcat = subcatMap.get(Number(r.vendor_subcategory));
    const tierRaw = String(r.vendor_type || "").toLowerCase();
    const tier =
      tierRaw.includes("star")
        ? "Star"
        : tierRaw.includes("preferred")
          ? "Preferred"
          : "Listed";

    let slug = slugify(r.bussiness_name || r.name, `vendor-${vid}`);
    if (vendorSlugSet.has(slug)) slug = `${slug}-${vid}`;
    vendorSlugSet.add(slug);

    const likes = likesByVendor.get(vid) || { like: 0, dislike: 0 };

    return {
      legacyId: vid,
      legacyToken: String(r.token || ""),
      slug,
      ownerName: String(r.name || ""),
      businessName: String(r.bussiness_name || r.name || `Vendor ${vid}`),
      businessCategory: String(r.bussiness_category || ""),
      vendorTier: tier,
      subcategoryLegacyId: Number(r.vendor_subcategory || 0),
      subcategoryName: subcat?.name || "",
      subcategorySlug: subcat?.slug || "",
      email: String(r.email || "").toLowerCase(),
      phone: String(r.phone || ""),
      whatsapp: String(r.whatsapp || ""),
      websiteUrl: String(r.website_url || ""),
      address: String(r.address || ""),
      cityLegacyId: Number(r.city || 0),
      cityName: cityNameMap.get(Number(r.city)) || "",
      stateLegacyId: Number(r.state || 0),
      stateName: stateNameMap.get(Number(r.state)) || "",
      country: String(r.country || "India"),
      zipcode: String(r.zipcode || ""),
      logo: resolveMedia(mediaIndex, r.logo || r.c_logo, ["vendors"]),
      coverImage: resolveMedia(mediaIndex, r.c_image || r.cp_image, ["vendors"]),
      description: String(r.description || ""),
      founder: {
        name: String(r.f_name || ""),
        phone: String(r.f_phone || ""),
        email: String(r.f_email || ""),
        designation: String(r.f_designation || ""),
      },
      contactPerson: {
        name: String(r.c_name || r.cp_name || ""),
        phone: String(r.c_phone || ""),
        email: String(r.c_email || ""),
        designation: String(r.c_designation || ""),
        image: resolveMedia(mediaIndex, r.cp_image, ["vendors"]),
      },
      about: aboutByVendor.get(vid) || { title: "", text: "", image: "" },
      banners: bannersByVendor.get(vid) || [],
      products: productsByVendor.get(vid) || [],
      videoUrls: videosByVendor.get(vid) || [],
      mapEmbedUrl: mapByVendor.get(vid) || "",
      verified: Number(r.verify) === 1,
      sortOrder: Number(r.sort_by ?? 99),
      status: normalizeStatus(r.status),
      likesCount: likes.like,
      dislikesCount: likes.dislike,
      viewsCount: viewsByVendor.get(vid) || 0,
    };
  });
  await upsertByKey(Vendor, "legacyId", vendorDocs);

  const vendorDocsSaved = await Vendor.find({}, "_id legacyId businessName").lean();
  const vendorByLegacy = new Map(vendorDocsSaved.map((v) => [v.legacyId, v]));

  const reviews = (tables.get("tbl_vendors_review") || []).map((r) => {
    const v = vendorByLegacy.get(Number(r.vendor_id));
    return {
      legacyId: Number(r.id),
      vendorId: v?._id || null,
      vendorLegacyId: Number(r.vendor_id || 0),
      stars: Math.min(5, Math.max(1, Number(r.stars || 5))),
      name: String(r.name || "Guest"),
      review: String(r.review || ""),
      reply: String(r.reply || ""),
      replyDate: r.reply_date ? new Date(r.reply_date) : null,
      status: String(r.status) === "1" ? "approved" : "pending",
      submittedAt: r.date ? new Date(r.date) : new Date(),
    };
  });
  await upsertByKey(VendorReview, "legacyId", reviews);

  const requirements = (tables.get("tbl_vendor_requirement") || []).map((r) => {
    const v = vendorByLegacy.get(Number(r.vendor_id));
    return {
      legacyId: Number(r.id),
      vendorId: v?._id || null,
      vendorLegacyId: Number(r.vendor_id || 0),
      vendorName: v?.businessName || "",
      name: String(r.name || ""),
      email: String(r.email || "").toLowerCase(),
      mobile: String(r.mobile || ""),
      requirement: String(r.requirement || ""),
      submittedAt: r.dates ? new Date(r.dates) : new Date(),
    };
  });
  await upsertByKey(VendorRequirement, "legacyId", requirements);

  // 13. Masterclass Registrations
  const masterclassLeads = (tables.get("tbl_masterclass") || []).map((r) => ({
    legacyId: Number(r.id),
    sourceType: "masterclass",
    name: String(r.name || ""),
    email: String(r.email || "").toLowerCase(),
    phone: String(r.phone || ""),
    company: String(r.company || ""),
    designation: String(r.designation || ""),
    city: String(r.city || ""),
    message: String(r.message || ""),
    status: "new",
  }));
  if (masterclassLeads.length) {
    const ops = masterclassLeads.map((doc) => ({
      updateOne: {
        filter: { legacyId: doc.legacyId, sourceType: "masterclass" },
        update: { $setOnInsert: doc },
        upsert: true,
      },
    }));
    await Enquiry.bulkWrite(ops, { ordered: false });
  }

  // 14. Seed default MembershipPlans if empty
  const defaultPlans = [
    {
      slug: "hhc-hotelier-annual",
      name: "HHC Hotelier Annual Membership",
      category: "hotelier",
      tierCode: "MEMBER_ANNUAL",
      description:
        "Full access to HHC events, regional networking meets, proud member directory badge, and partner benefits.",
      amountInPaise: 499900,
      billingCycle: "annual",
      features: [
        "Official Proud Member Directory Listing",
        "Priority invites to HHC Conclaves & Mixers",
        "Direct access to curated Hospitality Vendors",
      ],
      razorpayEnabled: true,
      featured: true,
      sort: 1,
      status: "active",
    },
    {
      slug: "hhc-student-membership",
      name: "HHC Student & Young Talent Membership",
      category: "student",
      tierCode: "STUDENT_ANNUAL",
      description:
        "Mentorship, culinary & hospitality masterclasses, internship connections, and industry career guidance.",
      amountInPaise: 99900,
      billingCycle: "annual",
      features: [
        "Hospitality Mentorship Sessions",
        "Exclusive Masterclass Discounts",
        "Internship & Campus Placement Network",
      ],
      razorpayEnabled: true,
      featured: false,
      sort: 2,
      status: "active",
    },
    {
      slug: "hhc-vendor-star",
      name: "Star Vendor Partner Plan",
      category: "vendor",
      tierCode: "VENDOR_STAR",
      description:
        "Premier Star vendor tier with dedicated landing profile, banner slider, product showcase cards, video & map embeds, and priority leads.",
      amountInPaise: 2500000,
      billingCycle: "annual",
      features: [
        "Dedicated Star Vendor Landing Profile Page",
        "Featured Product Cards + Banner Slider + Video & Map",
        "Priority Direct Hotelier & Procurement Leads",
      ],
      razorpayEnabled: true,
      featured: true,
      sort: 1,
      status: "active",
    },
    {
      slug: "hhc-vendor-preferred",
      name: "Preferred Vendor Partner Plan",
      category: "vendor",
      tierCode: "VENDOR_PREFERRED",
      description:
        "Verified supplier directory placement with product listing modal, company showcase, and direct buyer requirement leads.",
      amountInPaise: 1000000,
      billingCycle: "annual",
      features: [
        "Verified Badge & Preferred Tier Placement",
        "Up to 4-Product Catalogue Listing Modal",
        "Direct Hotelier Phone & WhatsApp Leads",
      ],
      razorpayEnabled: true,
      featured: false,
      sort: 2,
      status: "active",
    },
    {
      slug: "hhc-digital-marketing-masterclass",
      name: "Hospitality Digital Marketing Masterclass",
      category: "masterclass",
      tierCode: "DM_MASTERCLASS",
      description:
        "Seat pass for HHC's signature Digital Marketing & Personal Branding Masterclass for Hoteliers.",
      amountInPaise: 249900,
      billingCycle: "one_time",
      features: [
        "Full Workshop Access & Case Studies",
        "Certificate of Participation",
        "Networking Hi-Tea",
      ],
      razorpayEnabled: true,
      featured: false,
      sort: 4,
      status: "active",
    },
  ];
  await upsertByKey(MembershipPlan, "slug", defaultPlans);

  console.log("Migration complete! Summary:");
  console.log({
    banners: banners.length,
    cmsPages: cmsDocs.length,
    counters: counters.length,
    works: works.length,
    events: eventDocs.length,
    moments: moments.length,
    reels: reels.length,
    members: members.length,
    advisory: advisory.length,
    associates: associates.length,
    awards: awards.length,
    galleryAlbums: albums.length,
    galleryPhotos: galleryPhotos.length,
    videos: videos.length,
    blogs: blogs.length,
    comments: comments.length,
    testimonials: testimonials.length,
    faqs: faqs.length,
    geoCities: cities.length,
    vendors: vendorDocs.length,
    vendorReviews: reviews.length,
    vendorRequirements: requirements.length,
    masterclassLeads: masterclassLeads.length,
    plans: defaultPlans.length,
  });

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Migration error:", err);
  process.exit(1);
});

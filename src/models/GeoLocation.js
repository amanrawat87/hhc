import mongoose from "mongoose";

const GeoCountrySchema = new mongoose.Schema({
  legacyId: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  phoneCode: { type: String, default: "" },
});

const GeoStateSchema = new mongoose.Schema({
  legacyId: { type: Number, required: true, unique: true },
  name: { type: String, required: true, index: true },
  countryLegacyId: { type: Number, required: true, index: true },
  countryCode: { type: String, default: "" },
});

const GeoCitySchema = new mongoose.Schema({
  legacyId: { type: Number, required: true, unique: true },
  name: { type: String, required: true, index: true },
  stateLegacyId: { type: Number, required: true, index: true },
  countryLegacyId: { type: Number, required: true, index: true },
});

export const GeoCountry =
  mongoose.models.GeoCountry || mongoose.model("GeoCountry", GeoCountrySchema);
export const GeoState =
  mongoose.models.GeoState || mongoose.model("GeoState", GeoStateSchema);
export const GeoCity =
  mongoose.models.GeoCity || mongoose.model("GeoCity", GeoCitySchema);

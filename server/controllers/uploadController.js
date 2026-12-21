import Service from "../models/Service.js";
import Category from "../models/Category.js";
import { uploadImage, deleteImage } from "../utils/uploadImage.js";

// Builds a handler: load the document, upload the new image, save it, then delete the old one
const make = (folder, load, key) => async (req, res, next) => {
  try {
    if (!req.file) { res.status(400); throw new Error("Choose an image file"); }
    const doc = await load(req);
    if (!doc) { res.status(404); throw new Error("Not found"); }
    const oldId = doc[key]?.publicId;
    doc[key] = await uploadImage(req.file.buffer, folder);
    await doc.save();
    await deleteImage(oldId);
    res.json({ success: true, image: doc[key] });
  } catch (e) { next(e); }
};

export const uploadProfileImage = make("servicelink/profiles", (req) => req.user, "profileImage");
// Providers can change images of their own services only
export const uploadServiceImage = make("servicelink/services", (req) => Service.findOne({ _id: req.params.id, providerId: req.user._id }), "image");
export const uploadCategoryImage = make("servicelink/categories", (req) => Category.findById(req.params.id), "image");

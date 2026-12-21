import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import { getCloudinary } from "../config/cloudinary.js";

const configured = () => process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET;

// Uploads an image buffer to Cloudinary. Returns { url, publicId } (only these are saved in MongoDB).
export const uploadImage = (buffer, folder) => new Promise((resolve, reject) => {
  if (!configured()) {
    const e = new Error("Image upload is not set up yet. Add the Cloudinary keys in server/.env");
    e.statusCode = 503;
    return reject(e);
  }
  getCloudinary().uploader.upload_stream({ folder, resource_type: "image", transformation: [{ width: 1000, crop: "limit" }] },
    (err, result) => (err ? reject(err) : resolve({ url: result.secure_url, publicId: result.public_id }))).end(buffer);
});

// Deletes an old image. Never blocks the main request if it fails.
export const deleteImage = async (publicId) => {
  if (!publicId || !configured()) return;
  try { await getCloudinary().uploader.destroy(publicId); } catch (e) { console.error("Cloudinary delete failed:", e.message); }
};

import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]); import { v2 as cloudinary } from "cloudinary";

// Configured when first used (not at import) so that .env is already loaded
export const getCloudinary = () => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
};

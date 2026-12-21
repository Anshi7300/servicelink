import multer from "multer";

// Keeps the file in memory (max 2 MB, images only), then we send it to Cloudinary
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) return cb(null, true);
    const e = new Error("Only image files are allowed"); e.statusCode = 400; cb(e);
  },
});
export default upload;

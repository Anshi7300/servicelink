import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import crypto from "crypto";
import bcrypt from "bcryptjs";

export const generateOTP = () => String(crypto.randomInt(100000, 1000000)); // 6 digits
export const hashOTP = (otp) => bcrypt.hash(otp, 10); // only the hash is stored in MongoDB
export const compareOTP = (otp, hash) => bcrypt.compare(otp, hash);

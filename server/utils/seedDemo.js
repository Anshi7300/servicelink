import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";
import Category from "../models/Category.js";
import Service from "../models/Service.js";
import ProviderProfile from "../models/ProviderProfile.js";
dotenv.config();

// Run: npm run seed:demo  -> adds 4 categories + 3 APPROVED demo providers with services (login: Demo@123)
await mongoose.connect(process.env.MONGO_URI);
const cats = [
  ["Home Services", "Electrician, plumbing, cleaning, AC and appliance repair"],
  ["Education", "Home tutors, music, computer and language classes"],
  ["Pet Care", "Pet grooming and pet walking"],
  ["Vehicle Care", "Car and bike servicing, vehicle washing"],
];
for (const [name, description] of cats) await Category.updateOne({ name }, { $setOnInsert: { name, description } }, { upsert: true });
const id = Object.fromEntries((await Category.find()).map((c) => [c.name, c._id]));

const demo = [
  { name: "Rohit Sharma", email: "rohit@demo.com", areas: ["Ghaziabad", "Noida"], exp: 8, rating: 4.6, reviews: 38, desc: "Licensed electrician and home cleaning expert.",
    services: [["Home Services", "Electrician: wiring and repair", "QUOTE"], ["Home Services", "Deep home cleaning", "FIXED", 1499]] },
  { name: "Priya Verma", email: "priya@demo.com", areas: ["Delhi", "Ghaziabad"], exp: 5, rating: 4.8, reviews: 52, desc: "Maths and music teacher for school students.",
    services: [["Education", "Maths tuition (Class 6-10)", "QUOTE"], ["Education", "Guitar classes for beginners", "FIXED", 600]] },
  { name: "Amit Khan", email: "amit@demo.com", areas: ["Noida", "Ghaziabad"], exp: 10, rating: 4.4, reviews: 21, desc: "Car and bike mechanic, plus pet grooming on weekends.",
    services: [["Vehicle Care", "Car washing at home", "FIXED", 399], ["Vehicle Care", "Bike servicing", "FIXED", 799], ["Pet Care", "Pet grooming", "FIXED", 999]] },
];
for (const d of demo) {
  if (await User.findOne({ email: d.email })) continue;
  const user = await User.create({ name: d.name, email: d.email, password: "Demo@123", role: "SERVICE_PROVIDER" });
  await ProviderProfile.create({ userId: user._id, description: d.desc, experience: d.exp, serviceAreas: d.areas, verificationStatus: "APPROVED", averageRating: d.rating, totalReviews: d.reviews, serviceCategories: [...new Set(d.services.map((s) => id[s[0]]))] });
  for (const [cat, serviceName, pricingType, price] of d.services) await Service.create({ categoryId: id[cat], providerId: user._id, serviceName, pricingType, price, description: `${serviceName} by ${d.name}`, estimatedDuration: "1-2 hours" });
}
console.log("Demo data ready");
process.exit(0);

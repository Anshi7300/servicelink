// Extra booking-form fields per category. Add a new category here to get its form automatically.
// "required" must match REQUIRED in server/controllers/bookingController.js
export const CATEGORY_FIELDS = {
  "Home Services": [{ name: "problemDescription", label: "Describe the problem", type: "textarea", required: true }],
  Education: [
    { name: "subject", label: "Subject", required: true },
    { name: "grade", label: "Class or grade", required: true },
    { name: "mode", label: "Online or offline", type: "select", options: ["Online", "Offline"], required: true },
    { name: "preferredSchedule", label: "Preferred schedule" },
  ],
  "Pet Care": [
    { name: "petType", label: "Pet type (dog, cat...)", required: true },
    { name: "breed", label: "Breed", required: true },
    { name: "serviceRequired", label: "Service required", required: true },
    { name: "instructions", label: "Pet instructions", type: "textarea" },
  ],
  "Vehicle Care": [
    { name: "vehicleType", label: "Vehicle type (car, bike)", required: true },
    { name: "brand", label: "Brand", required: true },
    { name: "model", label: "Model", required: true },
    { name: "serviceRequired", label: "Service required", required: true },
    { name: "instructions", label: "Additional instructions", type: "textarea" },
  ],
};

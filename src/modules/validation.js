const requiredTextFields = [
  ["name", "Name as in SSC"],
  ["aadhaar", "Aadhaar number"],
  ["address", "Address"],
  ["city", "City"],
  ["pin", "PIN code"],
  ["email", "Email address"],
  ["mobile", "Mobile number"],
  ["degree", "Degree"],
  ["specialization", "Specialization"],
  ["university", "University name and city"],
  ["year", "Year of passing"],
  ["college", "College name and city"],
  ["cgpa", "CGPA"],
  ["place", "Place"],
  ["date", "Date"]
];

const namePattern = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const skillIds = [
  "python", "php", "node", "sql", "html5", "tailwind", "typescript1",
  "reactjs", "typescript2", "flutter", "dart", "git", "gcp", "llm",
  "claude", "copilot", "wordpress", "seo"
];

export function validateField(name, value) {
  const text = typeof value === "string" ? value.trim() : "";

  if (name === "interest") {
    return value ? "" : "Select one area of interest.";
  }
  if (name === "name") {
    if (!text) return "Name is required.";
    return text.length >= 2 && namePattern.test(text)
      ? ""
      : "Enter a name using letters, spaces, apostrophes, periods, or hyphens.";
  }
  if (name === "aadhaar") {
    return /^\d{12}$/.test(value) ? "" : "Aadhaar number must contain exactly 12 digits.";
  }
  if (name === "pin") {
    return /^\d{6}$/.test(value) ? "" : "PIN code must contain exactly 6 digits.";
  }
  if (name === "mobile") {
    return /^\d{10}$/.test(value) ? "" : "Mobile number must contain exactly 10 digits.";
  }
  if (name === "email") {
    return emailPattern.test(text) ? "" : "Enter a valid email address.";
  }
  if (name === "year") {
    const year = Number(value);
    return /^\d{4}$/.test(value) && year >= 1900 && year <= 2100
      ? ""
      : "Enter a valid four-digit passing year.";
  }
  if (name === "cgpa") {
    const cgpa = Number(value);
    return text && Number.isFinite(cgpa) && cgpa >= 0 && cgpa <= 10
      ? ""
      : "Enter a CGPA between 0 and 10.";
  }
  if (requiredTextFields.some(([field]) => field === name)) {
    return text ? "" : `${requiredTextFields.find(([field]) => field === name)[1]} is required.`;
  }
  return "";
}

export function validateApplication({ form, skills, terms, photo, signature }) {
  const errors = {};

  if (!form.interest) errors.interest = validateField("interest", form.interest);
  for (const [field] of requiredTextFields) {
    const error = validateField(field, form[field]);
    if (error) errors[field] = error;
  }
  for (const id of skillIds) {
    if (!skills[id]) errors[`skill-${id}`] = "Select a skill level.";
  }
  if (terms.some((checked) => !checked)) {
    errors.terms = "Confirm each of the four terms and conditions.";
  }
  if (!photo) errors.photo = "Upload a passport photograph.";
  if (!signature) errors.signature = "Upload your signature.";

  return errors;
}

export { skillIds };

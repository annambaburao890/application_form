const imageTypes = new Map([
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".png", "image/png"]
]);
const documentTypes = new Map([
  ...imageTypes,
  [".pdf", "application/pdf"]
]);

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
export const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024;
export const MAX_DOCUMENT_TOTAL_SIZE = 20 * 1024 * 1024;
export const MAX_DOCUMENT_COUNT = 5;

export function validateUploadFile(file, category) {
  if (!file) return "Choose a file to upload.";

  const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  const allowedTypes = category === "document" ? documentTypes : imageTypes;
  const expectedType = allowedTypes.get(extension);
  if (!expectedType || (file.type && file.type !== expectedType)) {
    const formats = category === "document" ? "JPG, JPEG, PNG, or PDF" : "JPG, JPEG, or PNG";
    return `Use a ${formats} file.`;
  }

  const maxSize = category === "document" ? MAX_DOCUMENT_SIZE : MAX_IMAGE_SIZE;
  if (file.size === 0) return "The selected file is empty.";
  if (file.size > maxSize) {
    const limit = category === "document" ? "10 MB" : "5 MB";
    return `File must be no larger than ${limit}.`;  
  }

  return "";
}

export function validateSupportingFiles(files, existingFiles = []) {
  if (files.length + existingFiles.length > MAX_DOCUMENT_COUNT) {
    return `Upload no more than ${MAX_DOCUMENT_COUNT} supporting documents.`;
  }

  for (const file of files) {
    const error = validateUploadFile(file, "document");
    if (error) return `${file.name}: ${error}`;
  }

  const totalSize = [...existingFiles, ...files].reduce((total, file) => total + file.size, 0);
  if (totalSize > MAX_DOCUMENT_TOTAL_SIZE) {
    return "Supporting documents must total no more than 20 MB.";
  }
  return "";
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("The selected file could not be read."));
      }
    };
    reader.onerror = () => reject(new Error("Could not read the selected file. Please try another file."));
    reader.readAsDataURL(file);
  });
}

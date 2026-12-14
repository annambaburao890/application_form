import { useEffect, useState } from "react";
import {
  MAX_DOCUMENT_COUNT,
  readFileAsDataUrl,
  validateSupportingFiles,
  validateUploadFile
} from "./modules/fileUploads.js";
import { validateApplication } from "./modules/validation.js";

const skillList = [
  { id: "python", name: "Python", side: "left" },
  { id: "php", name: "PHP", side: "left" },
  { id: "node", name: "Node", side: "left" },
  { id: "sql", name: "SQL", side: "left" },
  { id: "html5", name: "HTML 5", side: "left" },
  { id: "tailwind", name: "Tailwind", side: "left" },
  { id: "typescript1", name: "Typescript", side: "left" },
  { id: "reactjs", name: "ReactJS", side: "left" },
  { id: "typescript2", name: "Typescript", side: "left" },
  { id: "flutter", name: "Flutter", side: "right" },
  { id: "dart", name: "Dart", side: "right" },
  { id: "git", name: "Git", side: "right" },
  { id: "gcp", name: "GCP", side: "right" },
  { id: "llm", name: "LLM", side: "right" },
  { id: "claude", name: "Claude Code", side: "right" },
  { id: "copilot", name: "Copilot", side: "right" },
  { id: "wordpress", name: "Wordpress", side: "right" },
  { id: "seo", name: "SEO", side: "right" }
];

const skillLevels = ["No Idea", "Learning", "Using"];

const conditions = [
  "I understand that the Internship is part-time, unpaid and purely online, for 2 months.",
  "I promise to work for 4 hours a day between 9 AM and 1 PM from Monday to Friday, during the internship.",
  "I declare that I have a laptop with required configuration, video calling capabilities and good internet connectivity.",
  "I am aware that the internship doesn’t entitle me to any employment with Koyya Enterprises Private Limited."
];

const emptyForm = {
  interest: "",
  name: "",
  aadhaar: "",
  address: "",
  city: "",
  pin: "",
  email: "",
  mobile: "",
  degree: "",
  specialization: "",
  university: "",
  year: "",
  college: "",
  cgpa: "",
  place: "",
  date: ""
};

function InputField({
  form,
  onChange,
  label,
  name,
  type = "text",
  placeholder,
  min,
  max,
  maxLength,
  inputMode,
  error
}) {
  return (
    <label className="field" data-field={name}>
      <span>{label}</span>
      <input
        type={type}
        name={name}
        value={form[name]}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        max={max}
        maxLength={maxLength}
        inputMode={inputMode}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `error-${name}` : undefined}
      />
      {error && <span className="field-error" id={`error-${name}`}>{error}</span>}
    </label>
  );
}

function SkillRow({ skill, skills, onChange, error }) {
  return (
    <div className="skill-row" data-field={`skill-${skill.id}`}>
      <strong>{skill.name}</strong>
      {skillLevels.map((level) => (
        <label key={level}>
          <input
            type="radio"
            name={`skill-${skill.id}`}
            value={level}
            checked={skills[skill.id] === level}
            onChange={() => onChange(skill.id, level)}
            aria-label={`${skill.name}: ${level}`}
          />
          {level}
        </label>
      ))}
      {error && <span className="skill-error">Choose a level</span>}
    </div>
  );
}

function App() {
  const [form, setForm] = useState(emptyForm);
  const [skills, setSkills] = useState({});
  const [terms, setTerms] = useState([false, false, false, false]);
  const [photo, setPhoto] = useState(null);
  const [signature, setSignature] = useState(null);
  const [supportingDocuments, setSupportingDocuments] = useState([]);
  const [uploadErrors, setUploadErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [pdfError, setPdfError] = useState("");

  useEffect(() => {
    if (!previewUrl) return undefined;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setTouched((previous) => ({ ...previous, [name]: true }));
  }

  function handleSkillChange(id, level) {
    setSkills((previous) => ({ ...previous, [id]: level }));
    setTouched((previous) => ({ ...previous, skills: true }));
  }

  function handleTermChange(index) {
    setTerms((previous) =>
      previous.map((checked, i) => (i === index ? !checked : checked))
    );
  }

  async function handleImageUpload(event, type) {
    const input = event.currentTarget;
    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateUploadFile(file, type);
    if (validationError) {
      setUploadErrors((previous) => ({ ...previous, [type]: validationError }));
      input.value = "";
      return;
    }

    try {
      const data = await readFileAsDataUrl(file);
      const upload = { name: file.name, type: file.type, size: file.size, data };
      if (type === "photo") setPhoto(upload);
      if (type === "signature") setSignature(upload);
      setUploadErrors((previous) => ({ ...previous, [type]: "" }));
    } catch (error) {
      setUploadErrors((previous) => ({
        ...previous,
        [type]: error instanceof Error ? error.message : "The file could not be read."
      }));
    } finally {
      input.value = "";
    }
  }

  async function handleSupportingDocuments(event) {
    const input = event.currentTarget;
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;

    const validationError = validateSupportingFiles(files, supportingDocuments);
    if (validationError) {
      setUploadErrors((previous) => ({ ...previous, documents: validationError }));
      input.value = "";
      return;
    }

    try {
      const uploads = await Promise.all(files.map(async (file, index) => ({
        id: `${file.name}-${Date.now()}-${index}`,
        name: file.name,
        type: file.type,
        size: file.size,
        data: await readFileAsDataUrl(file)
      })));
      setSupportingDocuments((previous) => [...previous, ...uploads]);
      setUploadErrors((previous) => ({ ...previous, documents: "" }));
    } catch (error) {
      setUploadErrors((previous) => ({
        ...previous,
        documents: error instanceof Error ? error.message : "A selected file could not be read."
      }));
    } finally {
      input.value = "";
    }
  }

  function removeSupportingDocument(id) {
    setSupportingDocuments((previous) => previous.filter((file) => file.id !== id));
  }

  const validationErrors = validateApplication({ form, skills, terms, photo, signature });

  function getError(name) {
    return (submitAttempted || touched[name]) ? validationErrors[name] : "";
  }

  function validateBeforeContinue() {
    setSubmitAttempted(true);
    const errors = validateApplication({ form, skills, terms, photo, signature });
    const firstError = Object.keys(errors)[0];
    if (firstError) {
      window.setTimeout(() => {
        const target = document.querySelector(`[data-field="${firstError}"]`);
        target?.scrollIntoView({ behavior: "smooth", block: "center" });
        target?.querySelector("input, textarea")?.focus();
      }, 0);
      return false;
    }
    return true;
  }

  async function createPdfBlob() {
    const { generateApplicationPdf } = await import("./modules/pdfGenerator.js");
    const bytes = await generateApplicationPdf({
      form,
      skills,
      terms,
      photo: photo?.data ?? "",
      signature: signature?.data ?? "",
      supportingDocuments
    });
    return new Blob([bytes], { type: "application/pdf" });
  }

  async function handlePreview() {
    if (!validateBeforeContinue()) return;
    setIsGenerating(true);
    setPdfError("");
    try {
      const blob = await createPdfBlob();
      setPreviewUrl(URL.createObjectURL(blob));
      setPreviewOpen(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown PDF generation error.";
      setPdfError(`Could not create the PDF preview: ${message}`);
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleDownload() {
    if (!validateBeforeContinue()) return;
    setIsGenerating(true);
    setPdfError("");
    try {
      const blob = await createPdfBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "KEPL_Internship_Application.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown PDF generation error.";
      setPdfError(`Could not download the PDF: ${message}`);
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <main className="page">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: white; font-family: Arial, sans-serif; color: #111; }
        .page { width: min(100% - 32px, 920px); margin: 28px auto; padding: 34px 42px; background: white; }
        .header-row { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin-bottom: 12px; }
        .brand { margin: 0; color: #111; font: bold 48px Georgia, serif; letter-spacing: -5px; line-height: 1; }
        .header-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; }
        .header-button { padding: 10px 16px; border: 1px solid #333; border-radius: 3px; background: white; color: #111; font-size: 14px; cursor: pointer; }
        .header-button.primary { background: #111; color: white; }
        .header-button:disabled { cursor: wait; opacity: .65; }
        .form-title { margin: 0; padding: 12px; border: 1px solid #777; text-align: center; font-size: 24px; }
        .note { padding: 4px 14px; border: 1px solid #999; border-top: 0; font-size: 13px; line-height: 1.5; }
        .note p { margin: 12px 0; }
        .section { margin-top: 22px; }
        .section-title { margin: 0 0 10px; padding-bottom: 7px; border-bottom: 1px solid #b9bec5; font-size: 17px; }
        .field { display: flex; flex-direction: column; gap: 5px; min-width: 0; margin: 0; font-size: 13px; font-weight: 600; }
        .field input, .field textarea { width: 100%; padding: 9px 10px; border: 1px solid #adb5bf; border-radius: 2px; color: #222; font: inherit; font-weight: 400; }
        .field input[aria-invalid="true"], .field textarea[aria-invalid="true"] { border-color: #b42318; }
        .field-error, .upload-error { color: #b42318; font-size: 12px; font-weight: 400; }
        .field textarea { resize: vertical; }
        .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 13px; }
        .choices { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 28px; font-size: 13px; }
        .choices label, .terms label, .skill-row label { display: flex; align-items: center; gap: 5px; }
        input[type="radio"], input[type="checkbox"] { accent-color: #111; }
        .address-layout { display: grid; grid-template-columns: minmax(0, 1fr) 190px; gap: 18px; align-items: start; }
        .address-fields { display: grid; gap: 12px; }
        .photo-panel { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        .upload-card { display: grid; align-content: start; gap: 9px; min-width: 0; }
        .photo-box { display: grid; place-items: center; min-height: 150px; padding: 10px; border: 1px dashed #8a929c; color: #626b76; text-align: center; font-size: 13px; }
        .photo-box img { max-width: 100%; max-height: 165px; object-fit: contain; }
        .upload { display: block; font-size: 12px; }
        .upload input { display: block; width: 100%; margin-top: 5px; font-size: 12px; }
        .remove-upload { justify-self: start; padding: 5px 8px; border: 1px solid #8a929c; border-radius: 3px; background: white; cursor: pointer; font-size: 12px; }
        .document-list { display: grid; gap: 8px; margin: 10px 0 0; padding: 0; list-style: none; }
        .document-item { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px; border: 1px solid #d5d9df; font-size: 12px; }
        .document-name { overflow-wrap: anywhere; }
        .skill-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 12px; }
        .skill-column { min-width: 0; }
        .skill-row { display: grid; grid-template-columns: minmax(76px, 1fr) repeat(3, auto); align-items: center; gap: 5px; min-height: 39px; padding: 6px 5px; border-bottom: 1px solid #d5d9df; font-size: 11px; }
        .skill-row strong { font-size: 12px; }
        .skill-row label { white-space: nowrap; gap: 3px; }
        .skill-error { grid-column: 1 / -1; color: #b42318; font-size: 10px; }
        .terms { display: grid; gap: 12px; font-size: 13px; }
        .terms label { align-items: flex-start; line-height: 1.45; }
        .terms input { flex: 0 0 auto; margin-top: 2px; }
        .declaration-heading { margin: 24px 0 10px; text-align: center; font-size: 17px; }
        .declaration { line-height: 1.65; font-size: 13px; }
        .inline-name { width: min(230px, 50%); padding: 2px 4px; border: 0; border-bottom: 1px solid #333; font: inherit; }
        .signature-preview { min-height: 56px; padding: 6px; border-bottom: 1px solid #333; }
        .signature-preview img { max-height: 44px; max-width: 220px; object-fit: contain; }
        .footer { margin-top: 22px; padding: 14px 0; border-top: 1px solid #555; color: #111; font-size: 12px; line-height: 1.6; }
        .pdf-error { margin-top: 14px; padding-left: 10px; border-left: 2px solid #111; color: #111; font-size: 14px; }
        .preview-backdrop { position: fixed; inset: 0; z-index: 20; display: grid; place-items: center; padding: 20px; background: #0009; }
        .preview-dialog { display: flex; flex-direction: column; width: min(100%, 1000px); height: min(92vh, 1050px); padding: 16px; border-radius: 6px; background: white; box-shadow: 0 12px 40px #0005; }
        .preview-header { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding-bottom: 12px; }
        .preview-header h2 { margin: 0; font-size: 18px; }
        .preview-frame { flex: 1; width: 100%; min-height: 0; border: 1px solid #999; }
        @media (max-width: 700px) {
          .page { width: 100%; margin: 0; padding: 22px 16px; box-shadow: none; }
          .header-row { align-items: flex-start; flex-direction: column; }
          .header-actions { justify-content: flex-start; }
          .address-layout { grid-template-columns: minmax(0, 1fr); }
          .photo-panel { grid-template-columns: minmax(0, 1fr); }
          .skill-grid { grid-template-columns: minmax(0, 1fr); }
        }
        @media (max-width: 420px) {
          .grid { grid-template-columns: minmax(0, 1fr); }
          .skill-row { grid-template-columns: minmax(68px, 1fr) repeat(3, auto); gap: 3px; font-size: 10px; }
          .skill-row strong { font-size: 11px; }
          .choices { gap: 10px; }
          .preview-backdrop { padding: 8px; }
          .preview-dialog { height: 96vh; padding: 10px; }
        }
      `}</style>

      <header>
        <div className="header-row">
          <p className="brand" aria-label="Koyya">koyya</p>
          <div className="header-actions">
            <button
              className="header-button"
              type="button"
              onClick={handlePreview}
              disabled={isGenerating}
            >
              {isGenerating ? "Preparing PDF..." : "Preview PDF"}
            </button>
            <button
              className="header-button primary"
              type="button"
              onClick={handleDownload}
              disabled={isGenerating}
            >
              Download PDF
            </button>
          </div>
        </div>
        <h1 className="form-title">Application for Internship</h1>
        <div className="note">
          <p>• Print this application form, fill-in, sign and mail the scanned copy to positions@koyya.in</p>
          <p>• Incomplete or incorrect applications will be rejected without any intimation.</p>
          <p>• If shortlisted, the candidate will have to attempt an online assignment and interview.</p>
        </div>
      </header>

      <section className="section">
        <h2 className="section-title">Area of Interest <small>(Tick only one)</small></h2>
        <div className="choices" data-field="interest">
          {["Enterprise/Web/Mobile/AI", "Sales/Marketing"].map((item) => (
            <label key={item}>
              <input
                type="radio"
                name="interest"
                value={item}
                checked={form.interest === item}
                onChange={handleChange}
              />
              {item}
            </label>
          ))}
          {getError("interest") && <span className="field-error" role="alert">{getError("interest")}</span>}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Personal Details</h2>
        <div className="grid">
          <InputField form={form} onChange={handleChange} label="Name as in SSC" name="name" error={getError("name")} />
          <InputField
            form={form}
            onChange={handleChange}
            label="Aadhaar Number"
            name="aadhaar"
            inputMode="numeric"
            maxLength={12}
            error={getError("aadhaar")}
          />
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Postal Address</h2>
        <div className="address-layout">
          <div className="address-fields">
            <label className="field">
              <span>Address</span>
              <textarea
                rows="2"
                name="address"
                value={form.address}
                onChange={handleChange}
                aria-invalid={Boolean(getError("address"))}
                aria-describedby={getError("address") ? "error-address" : undefined}
              />
              {getError("address") && <span className="field-error" id="error-address">{getError("address")}</span>}
            </label>
            <div className="grid">
              <InputField form={form} onChange={handleChange} label="City" name="city" error={getError("city")} />
              <InputField
                form={form}
                onChange={handleChange}
                label="Pin"
                name="pin"
                inputMode="numeric"
                maxLength={6}
                error={getError("pin")}
              />
            </div>
            <InputField form={form} onChange={handleChange} label="Email ID" name="email" type="email" error={getError("email")} />
            <InputField
              form={form}
              onChange={handleChange}
              label="Mobile Number"
              name="mobile"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              error={getError("mobile")}
            />
          </div>
          <div className="photo-panel">
            <div className="upload-card" data-field="photo">
              <div className="photo-box">
                {photo ? <img src={photo.data} alt="Passport photograph preview" /> : <span>Passport photograph</span>}
              </div>
              <label className="upload">
                Passport photograph (JPG, JPEG, or PNG; max 5 MB)
                <input
                  type="file"
                  name="photo"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  onChange={(event) => handleImageUpload(event, "photo")}
                  aria-invalid={Boolean(uploadErrors.photo || getError("photo"))}
                />
              </label>
              {photo && (
                <button className="remove-upload" type="button" onClick={() => setPhoto(null)}>
                  Remove {photo.name}
                </button>
              )}
              {(uploadErrors.photo || getError("photo")) && (
                <span className="upload-error" role="alert">{uploadErrors.photo || getError("photo")}</span>
              )}
            </div>
            <div className="upload-card" data-field="signature">
              <div className="photo-box">
                {signature ? <img src={signature.data} alt="Signature preview" /> : <span>Applicant signature</span>}
              </div>
              <label className="upload">
                Signature (JPG, JPEG, or PNG; max 5 MB)
                <input
                  type="file"
                  name="signature"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  onChange={(event) => handleImageUpload(event, "signature")}
                  aria-invalid={Boolean(uploadErrors.signature || getError("signature"))}
                />
              </label>
              {signature && (
                <button className="remove-upload" type="button" onClick={() => setSignature(null)}>
                  Remove {signature.name}
                </button>
              )}
              {(uploadErrors.signature || getError("signature")) && (
                <span className="upload-error" role="alert">{uploadErrors.signature || getError("signature")}</span>
              )}
            </div>
          </div>
        </div>
        <div className="section" data-field="documents">
          <h3 className="section-title">Supporting Documents <small>(Optional; up to {MAX_DOCUMENT_COUNT}, 10 MB each, 20 MB total)</small></h3>
          <label className="upload">
            Add supporting documents (JPG, JPEG, PNG, or PDF)
            <input
              type="file"
              name="documents"
              accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
              multiple
              onChange={handleSupportingDocuments}
              aria-invalid={Boolean(uploadErrors.documents)}
            />
          </label>
          {uploadErrors.documents && <p className="upload-error" role="alert">{uploadErrors.documents}</p>}
          {supportingDocuments.length > 0 && (
            <ul className="document-list" aria-label="Uploaded supporting documents">
              {supportingDocuments.map((file) => (
                <li className="document-item" key={file.id}>
                  <span className="document-name">{file.name}</span>
                  <button className="remove-upload" type="button" onClick={() => removeSupportingDocument(file.id)}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Qualification</h2>
        <div className="grid">
          <InputField form={form} onChange={handleChange} label="Degree" name="degree" error={getError("degree")} />
          <InputField form={form} onChange={handleChange} label="Specialization" name="specialization" error={getError("specialization")} />
          <InputField form={form} onChange={handleChange} label="University Name and City" name="university" error={getError("university")} />
          <InputField
            form={form}
            onChange={handleChange}
            label="Year of pass (YYYY)"
            name="year"
            placeholder="2027"
            inputMode="numeric"
            maxLength={4}
            error={getError("year")}
          />
          <InputField form={form} onChange={handleChange} label="College Name and City" name="college" error={getError("college")} />
          <InputField form={form} onChange={handleChange} label="CGPA" name="cgpa" inputMode="decimal" error={getError("cgpa")} />
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Skills <small>— Tick your level of expertise against each skill</small></h2>
        <div className="skill-grid">
          {["left", "right"].map((side) => (
            <div className="skill-column" key={side}>
              {skillList.filter((skill) => skill.side === side).map((skill) => (
                <SkillRow
                  key={skill.id}
                  skill={skill}
                  skills={skills}
                  onChange={handleSkillChange}
                  error={(submitAttempted || touched.skills) && validationErrors[`skill-${skill.id}`]}
                />
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Terms and Conditions</h2>
        <p>Tick against each of the terms and conditions below:</p>
        <div className="terms" data-field="terms">
          {conditions.map((condition, index) => (
            <label key={condition}>
              <input
                type="checkbox"
                name="terms"
                checked={terms[index]}
                onChange={() => handleTermChange(index)}
              />
              {condition}
            </label>
          ))}
          {getError("terms") && <span className="field-error" role="alert">{getError("terms")}</span>}
        </div>
      </section>

      <section className="section">
        <h2 className="declaration-heading">DECLARATION</h2>
        <p className="declaration">
          I{" "}
          <input
            className="inline-name"
            name="name"
            value={form.name}
            onChange={handleChange}
            aria-label="Name in declaration"
            aria-invalid={Boolean(getError("name"))}
          />{" "}
          am applying for an internship at Koyya Enterprises Private Limited, to get myself exposed to the contemporary industry practices. By signing, I hereby declare that the above information is correct to the best of my knowledge. I understand that falsification of information may prevent me from being hired or lead to my dismissal if hired. Also, I agree to the terms and conditions specified above.
        </p>
        <div className="grid">
          <InputField form={form} onChange={handleChange} label="Place" name="place" error={getError("place")} />
          <InputField form={form} onChange={handleChange} label="Date" name="date" type="date" error={getError("date")} />
        </div>
        <div className="upload">
          Signature preview
          <div className="signature-preview">
            {signature && <img src={signature.data} alt="Applicant signature preview" />}
          </div>
        </div>
      </section>

      <footer className="footer">
        <strong>Koyya Enterprises Private Limited</strong><br />
        Registered Office: 13th floor, WeWork Salarpuria Magneficia, Tin Factory,<br />
        78, Old Madras Road, Dooravani Nagar, Bengaluru – 560016 India<br />
        CIN: U62013KA2023PTC179278 | GSTN: 29AAKCK5466D1Z8<br />
        www.koyya.in | contactus@koyya.in
      </footer>

      {pdfError && <p className="pdf-error" role="alert">{pdfError}</p>}

      {previewOpen && previewUrl && (
        <div className="preview-backdrop">
          <section className="preview-dialog" role="dialog" aria-modal="true" aria-labelledby="preview-title">
            <div className="preview-header">
              <h2 id="preview-title">Filled Application PDF Preview</h2>
              <div className="header-actions">
                <button
                  type="button"
                  className="header-button primary"
                  onClick={handleDownload}
                  disabled={isGenerating}
                >
                  {isGenerating ? "Preparing PDF..." : "Confirm and download"}
                </button>
                <button type="button" className="header-button" onClick={() => setPreviewOpen(false)}>
                  Back to edit
                </button>
              </div>
            </div>
            <iframe className="preview-frame" src={previewUrl} title="Filled internship application PDF" />
          </section>
        </div>
      )}
    </main>
  );
}

export default App;

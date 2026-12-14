import { useEffect, useState } from "react";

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

function InputField({ form, onChange, label, name, type = "text", placeholder, min, max, step }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        name={name}
        value={form[name]}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        max={max}
        step={step}
      />
    </label>
  );
}

function SkillRow({ skill, skills, onChange }) {
  return (
    <div className="skill-row">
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
    </div>
  );
}

function App() {
  const [form, setForm] = useState(emptyForm);
  const [skills, setSkills] = useState({});
  const [terms, setTerms] = useState([false, false, false, false]);
  const [photo, setPhoto] = useState("");
  const [signature, setSignature] = useState("");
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
  }

  function handleSkillChange(id, level) {
    setSkills((previous) => ({ ...previous, [id]: level }));
  }

  function handleTermChange(index) {
    setTerms((previous) =>
      previous.map((checked, i) => (i === index ? !checked : checked))
    );
  }

  function readImage(event, type) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setPdfError(`The selected ${type} image could not be loaded.`);
        return;
      }
      if (type === "photo") setPhoto(reader.result);
      if (type === "signature") setSignature(reader.result);
    };
    reader.onerror = () => {
      setPdfError(`Could not read the selected ${type} image. Please try another file.`);
    };
    reader.readAsDataURL(file);
  }

  async function createPdfBlob() {
    const { generateApplicationPdf } = await import("./modules/pdfGenerator.js");
    const bytes = await generateApplicationPdf({ form, skills, terms, photo, signature });
    return new Blob([bytes], { type: "application/pdf" });
  }

  async function handlePreview() {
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
        .field textarea { resize: vertical; }
        .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 13px; }
        .choices { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 28px; font-size: 13px; }
        .choices label, .terms label, .skill-row label { display: flex; align-items: center; gap: 5px; }
        input[type="radio"], input[type="checkbox"] { accent-color: #111; }
        .address-layout { display: grid; grid-template-columns: minmax(0, 1fr) 190px; gap: 18px; align-items: start; }
        .address-fields { display: grid; gap: 12px; }
        .photo-panel { display: grid; gap: 9px; }
        .photo-box { display: grid; place-items: center; min-height: 190px; padding: 10px; border: 1px dashed #8a929c; color: #626b76; text-align: center; font-size: 13px; }
        .photo-box img { max-width: 100%; max-height: 165px; object-fit: contain; }
        .upload { display: block; font-size: 12px; }
        .upload input { display: block; width: 100%; margin-top: 5px; font-size: 12px; }
        .skill-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 12px; }
        .skill-column { min-width: 0; }
        .skill-row { display: grid; grid-template-columns: minmax(76px, 1fr) repeat(3, auto); align-items: center; gap: 5px; min-height: 39px; padding: 6px 5px; border-bottom: 1px solid #d5d9df; font-size: 11px; }
        .skill-row strong { font-size: 12px; }
        .skill-row label { white-space: nowrap; gap: 3px; }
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
        .preview-frame { flex: 1; width: 100%; min-height: 0; border: 1px solid #999; filter: grayscale(100%); }
        @media (max-width: 700px) {
          .page { width: 100%; margin: 0; padding: 22px 16px; box-shadow: none; }
          .header-row { align-items: flex-start; flex-direction: column; }
          .header-actions { justify-content: flex-start; }
          .address-layout { grid-template-columns: minmax(0, 1fr); }
          .photo-panel { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; }
          .photo-box { min-height: 150px; }
          .skill-grid { grid-template-columns: minmax(0, 1fr); }
        }
        @media (max-width: 420px) {
          .grid { grid-template-columns: minmax(0, 1fr); }
          .photo-panel { grid-template-columns: minmax(0, 1fr); }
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
        <div className="choices">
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
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Personal Details</h2>
        <div className="grid">
          <InputField form={form} onChange={handleChange} label="Name as in SSC" name="name" />
          <InputField form={form} onChange={handleChange} label="Aadhaar Number" name="aadhaar" />
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Postal Address</h2>
        <div className="address-layout">
          <div className="address-fields">
            <label className="field">
              <span>Address</span>
              <textarea rows="2" name="address" value={form.address} onChange={handleChange} />
            </label>
            <div className="grid">
              <InputField form={form} onChange={handleChange} label="City" name="city" />
              <InputField form={form} onChange={handleChange} label="Pin" name="pin" />
            </div>
            <InputField form={form} onChange={handleChange} label="Email ID" name="email" type="email" />
            <InputField form={form} onChange={handleChange} label="Mobile Number" name="mobile" type="tel" />
          </div>
          <div className="photo-panel">
            <div className="photo-box">
              {photo ? <img src={photo} alt="Passport photograph preview" /> : <span>Affix your passport photograph and sign across it</span>}
            </div>
            <label className="upload">
              Passport photograph
              <input type="file" accept="image/png,image/jpeg" onChange={(event) => readImage(event, "photo")} />
            </label>
            <label className="upload">
              Signature
              <input type="file" accept="image/png,image/jpeg" onChange={(event) => readImage(event, "signature")} />
            </label>
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Qualification</h2>
        <div className="grid">
          <InputField form={form} onChange={handleChange} label="Degree" name="degree" />
          <InputField form={form} onChange={handleChange} label="Specialization" name="specialization" />
          <InputField form={form} onChange={handleChange} label="University Name and City" name="university" />
          <InputField
            form={form}
            onChange={handleChange}
            label="Year of pass (YYYY)"
            name="year"
            type="number"
            placeholder="2027"
            min="1900"
            max="2100"
            step="1"
          />
          <InputField form={form} onChange={handleChange} label="College Name and City" name="college" />
          <InputField form={form} onChange={handleChange} label="CGPA" name="cgpa" />
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Skills <small>— Tick your level of expertise against each skill</small></h2>
        <div className="skill-grid">
          {["left", "right"].map((side) => (
            <div className="skill-column" key={side}>
              {skillList.filter((skill) => skill.side === side).map((skill) => (
                <SkillRow key={skill.id} skill={skill} skills={skills} onChange={handleSkillChange} />
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Terms and Conditions</h2>
        <p>Tick against each of the terms and conditions below:</p>
        <div className="terms">
          {conditions.map((condition, index) => (
            <label key={condition}>
              <input
                type="checkbox"
                checked={terms[index]}
                onChange={() => handleTermChange(index)}
              />
              {condition}
            </label>
          ))}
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
          />{" "}
          am applying for an internship at Koyya Enterprises Private Limited, to get myself exposed to the contemporary industry practices. By signing, I hereby declare that the above information is correct to the best of my knowledge. I understand that falsification of information may prevent me from being hired or lead to my dismissal if hired. Also, I agree to the terms and conditions specified above.
        </p>
        <div className="grid">
          <InputField form={form} onChange={handleChange} label="Place" name="place" />
          <InputField form={form} onChange={handleChange} label="Date" name="date" type="date" />
        </div>
        <label className="upload">
          Signature
          <div className="signature-preview">
            {signature && <img src={signature} alt="Applicant signature preview" />}
          </div>
        </label>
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
              <button type="button" className="header-button" onClick={() => setPreviewOpen(false)}>
                Close preview
              </button>
            </div>
            <iframe className="preview-frame" src={previewUrl} title="Filled internship application PDF" />
          </section>
        </div>
      )}
    </main>
  );
}

export default App;


import { useState } from "react";

function PersonalDetails() {
  const [name, setName] = useState("");
  const [aadhaar, setAadhaar] = useState("");

  return (
    <div>
      <h3>Personal Details</h3>

      <label>Name as in SSC:</label>
      <input
        type="text"
        placeholder="Enter your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <br /><br />

      <label>Aadhaar Number:</label>
      <input
        type="password"
        placeholder="Enter Aadhaar number"
        maxLength={12}
        value={aadhaar}
        onChange={(e) => setAadhaar(e.target.value)}
      />
    </div>
  );
}

export default PersonalDetails;

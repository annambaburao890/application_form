
import { useState } from "react";

function AreaOfInterest() {

  const [interest, setInterest] = useState("");

  return (
    <div>
      <h3>Area of Interest</h3>

      <label>
        <input
          type="radio"
          name="interest"
          value="Enterprise/Web/Mobile/AI"
          checked={interest === "Enterprise/Web/Mobile/AI"}
          onChange={(e) => setInterest(e.target.value)}
        />
        Enterprise/Web/Mobile/AI
      </label>

      <br />

      <label>
        <input
          type="radio"
          name="interest"
          value="Sales/Marketing"
          checked={interest === "Sales/Marketing"}
          onChange={(e) => setInterest(e.target.value)}
        />
        Sales/Marketing
      </label>

      <p>Selected Interest: {interest || "Not selected"}</p>

    </div>
  );
}

export default AreaOfInterest;

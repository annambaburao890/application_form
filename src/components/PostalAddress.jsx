
import { useState } from "react";
function PostalAddress() {
    const [address, setAddress] = useState("");
    const [city, setCity] = useState("");
    const [pin, setPin] = useState("");
    const [email, setEmail] = useState("");
    const [mobile, setMobile] = useState("");

    const [submitted, setSubmitted] = useState(false);

  // Validation
    const addressError = !address.trim()
    ? "Address is required"
    : "";

  const cityError = !city.trim()
    ? "City is required"
    : "";

  const pinError = !/^\d{6}$/.test(pin)
    ? "PIN must contain exactly 6 digits"
    : "";

  const emailError = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? "Enter a valid email"
    : "";

  const mobileError = !/^[6-9]\d{9}$/.test(mobile)
    ? "Enter a valid 10-digit mobile number"
    : "";

  // Check whether any error exists
  const hasErrors =
    addressError ||
    cityError ||
    pinError ||
    emailError ||
    mobileError;

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);

    if (hasErrors) {
      return;
    }

    const formData = {
      address,
      city,
      pin,
      email,
      mobile
    };

    console.log("Form Data:", formData);
    alert("Postal address submitted successfully!");
  }

  return (
    <div>
      <h2>Postal Address</h2>

      <form onSubmit={handleSubmit}>

        <label>Address:</label>
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter your address"
        />
        {submitted && <p style={{ color: "red" }}>{addressError}</p>}

        <br />

        <label>City:</label>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city"
        />
        {submitted && <p style={{ color: "red" }}>{cityError}</p>}

        <br />

        <label>PIN Code:</label>
        <input
          type="text"
          value={pin}
          maxLength={6}
          onChange={(e) =>
            setPin(e.target.value.replace(/\D/g, ""))
          }
          placeholder="Enter 6-digit PIN"
        />
        {submitted && <p style={{ color: "red" }}>{pinError}</p>}

        <br />

        <label>Email ID:</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter email"
        />
        {submitted && <p style={{ color: "red" }}>{emailError}</p>}

        <br />

        <label>Mobile Number:</label>
        <input
          type="tel"
          value={mobile}
          maxLength={10}
          onChange={(e) =>
            setMobile(e.target.value.replace(/\D/g, ""))
          }
          placeholder="Enter mobile number"
        />
        {submitted && <p style={{ color: "red" }}>{mobileError}</p>}

        <br />

        <button type="submit">Submit</button>

      </form>
    </div>
  );
}

export default PostalAddress;

import { createElement as h } from "react";
import { Document, Image, Page, pdf, Text, View } from "@react-pdf/renderer";
import { PDFDocument } from "pdf-lib";

const templateUrl = "/koyya-internship-template.pdf";
const referenceSize = { width: 1324, height: 1855 };

export function createOverlayDocument({ form, skills, terms, photo, signature, pageSize }) {
  const scaleX = pageSize.width / referenceSize.width;
  const scaleY = pageSize.height / referenceSize.height;
  const x = (value) => value * scaleX;
  const y = (value) => value * scaleY;
  const children = [];
  const declarationName =
    [form.name, form.declarationName].find(
      (value) => typeof value === "string" && value.trim()
    )?.trim() ?? "";

  function valueField(key, value, left, baseline, width, options = {}) {
    if (!value) return;

    const fontSize = options.fontSize ?? 9;
    if (options.mask !== false) {
      children.push(
        h(View, {
          key: `${key}-mask`,
          style: {
            position: "absolute",
            left: x(left),
            top: y(baseline - 18),
            width: x(width),
            height: y(options.maskHeight ?? 21),
            backgroundColor: "#fff"
          }
        })
      );
    }

    children.push(
      h(
        Text,
        {
          key: `${key}-text`,
          style: {
            position: "absolute",
            left: x(left),
            top: y(baseline - 17),
            width: x(width),
            fontFamily: options.bold ? "Helvetica-Bold" : "Helvetica",
            fontSize,
            color: options.color ?? "#161616",
            lineHeight: fontSize + 1
          }
        },
        String(value)
      )
    );
  }

  function checkbox(key, checked, left, baseline, width = 24) {
    if (checked) valueField(key, "[X]", left, baseline, width, { fontSize: 8, maskHeight: 19 });
  }

  checkbox("interest-enterprise", form.interest === "Enterprise/Web/Mobile/AI", 430, 399);
  checkbox("interest-sales", form.interest === "Sales/Marketing", 712, 399);
  valueField("name", form.name, 324, 449, 530, { mask: false });
  valueField("aadhaar", form.aadhaar, 324, 493, 530, { mask: false });
  valueField("address", form.address, 325, 537, 535);
  valueField("city", form.city, 325, 581, 380);
  valueField("pin", form.pin, 758, 581, 125);
  valueField("email", form.email, 325, 625, 520);
  valueField("mobile", form.mobile, 325, 669, 520);
  valueField("degree", form.degree, 325, 711, 540);
  valueField("specialization", form.specialization, 325, 755, 540);
  valueField("university", form.university, 325, 799, 520);
  valueField("year", form.year, 919, 799, 250);
  valueField("college", form.college, 325, 842, 520);
  valueField("cgpa", form.cgpa, 888, 842, 280);
  valueField("declaration-name", declarationName, 145, 1481, 455, {
    maskHeight: 17,
    fontSize: 9.5
  });
  valueField(
    "place-date",
    [form.place && `Place: ${form.place}`, form.date && `Date: ${form.date}`]
      .filter(Boolean)
      .join("     "),
    126,
    1642,
    650,
    { maskHeight: 22 }
  );
  valueField("footer-name", declarationName, 1005, 1594, 250, {
    mask: false,
    fontSize: 8
  });

  const skillRows = [
    ["python", "flutter"],
    ["php", "dart"],
    ["node", "git"],
    ["sql", "gcp"],
    ["html5", "llm"],
    ["tailwind", "claude"],
    ["typescript1", "copilot"],
    ["reactjs", "wordpress"],
    ["typescript2", "seo"]
  ];
  const levelPositions = [
    [435, 541, 647],
    [884, 990, 1095]
  ];

  skillRows.forEach((row, rowIndex) => {
    const baseline = 883 + rowIndex * 43.8;
    row.forEach((skillId, columnIndex) => {
      const levelIndex = ["No Idea", "Learning", "Using"].indexOf(skills[skillId]);
      if (levelIndex !== -1) {
        checkbox(
          `skill-${skillId}`,
          true,
          levelPositions[columnIndex][levelIndex],
          baseline,
          25
        );
      }
    });
  });

  [1322, 1351, 1380, 1409].forEach((baseline, index) => {
    checkbox(`term-${index}`, Boolean(terms[index]), 126, baseline);
  });

  if (photo || signature) {
    children.push(
      h(View, {
        key: "photo-placeholder-mask",
        style: {
          position: "absolute",
          left: x(913),
          top: y(547),
          width: x(245),
          height: y(91),
          backgroundColor: "#fff"
        }
      })
    );
  }

  if (photo) {
    children.push(
      h(Image, {
        key: "passport-photo",
        src: photo,
        style: {
          position: "absolute",
          left: x(925),
          top: y(430),
          width: x(225),
          height: y(300),
          objectFit: "contain"
        }
      })
    );
  }

  if (signature) {
    children.push(
      h(Image, {
        key: "photo-signature",
        src: signature,
        style: {
          position: "absolute",
          left: x(895),
          top: y(photo ? 690 : 588),
          width: x(270),
          height: y(48),
          objectFit: "contain"
        }
      })
    );
    children.push(
      h(Image, {
        key: "footer-signature",
        src: signature,
        style: {
          position: "absolute",
          left: x(1000),
          top: y(1598),
          width: x(190),
          height: y(34),
          objectFit: "contain"
        }
      })
    );
  }

  return h(
    Document,
    null,
    h(
      Page,
      { size: [pageSize.width, pageSize.height] },
      h(
        View,
        {
          style: {
            position: "absolute",
            left: 0,
            top: 0,
            width: pageSize.width,
            height: pageSize.height
          }
        },
        ...children
      )
    )
  );
}

export async function generateApplicationPdf({ form, skills, terms, photo, signature }) {
  const response = await fetch(templateUrl);
  if (!response.ok) {
    throw new Error(`Could not load the original PDF template (${response.status}).`);
  }

  const template = await PDFDocument.load(await response.arrayBuffer());
  if (template.getPageCount() !== 1) {
    throw new Error("The original application template must contain exactly one page.");
  }

  const page = template.getPage(0);
  const pageSize = page.getSize();
  const overlayBlob = await pdf(
    createOverlayDocument({ form, skills, terms, photo, signature, pageSize })
  ).toBlob();
  const [overlayPage] = await template.embedPdf(
    new Uint8Array(await overlayBlob.arrayBuffer())
  );

  page.drawPage(overlayPage, {
    x: 0,
    y: 0,
    width: pageSize.width,
    height: pageSize.height
  });

  template.setTitle("KEPL Internship Application");
  return template.save();
}

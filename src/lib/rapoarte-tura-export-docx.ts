import "server-only";

import {
  Document,
  ExternalHyperlink,
  HeadingLevel,
  ImageRun,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import type { RaportTuraExportPayload } from "@/lib/rapoarte-tura-export-data";

async function fetchImageData(url: string): Promise<{ data: Buffer; type: "jpg" | "png" | "gif" | "bmp" } | null> {
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) {
      return null;
    }
    const contentType = response.headers.get("content-type") ?? "";
    const buffer = Buffer.from(await response.arrayBuffer());
    if (contentType.includes("png")) {
      return { data: buffer, type: "png" };
    }
    if (contentType.includes("gif")) {
      return { data: buffer, type: "gif" };
    }
    if (contentType.includes("bmp")) {
      return { data: buffer, type: "bmp" };
    }
    return { data: buffer, type: "jpg" };
  } catch {
    return null;
  }
}

function textParagraphs(body: string) {
  const blocks = body.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean);
  if (blocks.length === 0) {
    return [];
  }

  return blocks.flatMap((block) => {
    const lines = block.split("\n");
    return lines.map(
      (line) =>
        new Paragraph({
          children: [new TextRun(line)],
          spacing: { after: 120 },
        }),
    );
  });
}

function fieldParagraph(label: string, value: string) {
  return new Paragraph({
    spacing: { after: 120 },
    children: [
      new TextRun({ text: `${label}: `, bold: true }),
      new TextRun(value),
    ],
  });
}

export async function buildRaportTuraDocx(payload: RaportTuraExportPayload): Promise<Buffer> {
  const children: Paragraph[] = [
    new Paragraph({
      text: payload.title,
      heading: HeadingLevel.TITLE,
      spacing: { after: 200 },
    }),
    new Paragraph({
      text: payload.subtitle,
      spacing: { after: 300 },
    }),
    new Paragraph({
      text: "Speo Cristal — document generat din administrare",
      spacing: { after: 400 },
    }),
  ];

  for (const field of payload.fields) {
    children.push(fieldParagraph(field.label, field.value));
  }

  for (const section of payload.sections) {
    children.push(
      new Paragraph({
        text: section.heading,
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 280, after: 160 },
      }),
    );
    children.push(...textParagraphs(section.body));
  }

  if (payload.attachments.length > 0) {
    children.push(
      new Paragraph({
        text: "Imagini",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 280, after: 160 },
      }),
    );

    for (const attachment of payload.attachments) {
      children.push(
        new Paragraph({
          spacing: { before: 160, after: 80 },
          children: [new TextRun({ text: attachment.label, bold: true })],
        }),
      );

      const image = await fetchImageData(attachment.url);
      if (image) {
        children.push(
          new Paragraph({
            spacing: { after: 240 },
            children: [
              new ImageRun({
                data: image.data,
                type: image.type,
                transformation: { width: 480, height: 360 },
              }),
            ],
          }),
        );
      } else {
        children.push(
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new ExternalHyperlink({
                link: attachment.url,
                children: [
                  new TextRun({
                    text: attachment.url,
                    style: "Hyperlink",
                  }),
                ],
              }),
            ],
          }),
        );
      }
    }
  }

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  return Packer.toBuffer(doc);
}

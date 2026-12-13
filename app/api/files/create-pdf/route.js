import fontkit from "@pdf-lib/fontkit";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { exportBlocks } from "@/lib/virtus-export-blocks.mjs";
import { createAdminClient } from "@/lib/supabase-admin";
import { createClient } from "@/lib/supabase-server";
import {hasOrganizationMentorAccess} from "@/lib/virtus-org-entitlement.mjs";
import {
  PDFDocument,
  rgb,
} from "pdf-lib";

export const runtime = "nodejs";

const MAX_GENERATED_CONTENT_CHARS = 500000;

const BOARD_DOCUMENT_TITLE = "EWS Academy";
const BOARD_DOCUMENT_SUBTITLE = "Board Summary Document";
const BOARD_DOCUMENT_VERSION = "Version 1.0";

function makeSafeFileName(name) {
  return String(name || "virtus-document")
    .replace(/\.pdf$/i, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(0, 80);
}

function cleanPdfText(text) {
  return String(text ?? "").normalize("NFC").replace(/[\uFEFF]/g, "");
}

function cleanGeneratedFileContent(text) {
  const doubleQuote = String.fromCharCode(34);

  const cleaned = String(text || "")
    .normalize("NFC")
    .replace(/\uFEFF/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/This version is ready to place into a DOCX or PDF\./gi, "")
    .replace(/DOCX\/PDF content ready\. Click DOCX or PDF below to generate and save it\./gi, "")
    .replace(/PDF content ready\. Click PDF below to generate and save it\./gi, "")
    .replace(/Click PDF below to generate and save it\./gi, "")
    .replace(/\bwiil\b/gi, "will")
    .replace(new RegExp(`\\bone${doubleQuote}s\\b`, "g"), "one's")
    .replace(new RegExp(`\\bperson${doubleQuote}s\\b`, "g"), "person's")
    .replace(new RegExp(`\\bacademy${doubleQuote}s\\b`, "g"), "academy's")
    .replace(new RegExp(`\\bstudent${doubleQuote}s\\b`, "g"), "student's")
    .replace(new RegExp(`\\bchild${doubleQuote}s\\b`, "g"), "child's");

  const lines = cleaned.split("\n").filter((line, index) => {
    const value = line.trim();
    const lower = value.toLowerCase();

    if (!value) return true;

    if (/^(docx|pdf|pptx|image|\.\.\.)$/i.test(value)) return false;

    const openingWithoutName = lower.replace(/^sir sebastian,\s*/, "");

    const isChatStyleDocumentOpening =
      index < 12 &&
      (/^(here is|here's|below is|i prepared|i have prepared|i created|this is)\b/.test(
        openingWithoutName
      ) ||
        openingWithoutName.startsWith("good.")) &&
      (openingWithoutName.includes("document") ||
        openingWithoutName.includes("pdf") ||
        openingWithoutName.includes("docx") ||
        openingWithoutName.includes("board-ready") ||
        openingWithoutName.includes("proposal") ||
        openingWithoutName.includes("draft") ||
        openingWithoutName.includes("content") ||
        openingWithoutName.includes("version"));

    const isInterfaceInstruction =
      lower.includes("click pdf below to generate") ||
      lower.includes("click docx below to generate") ||
      lower.includes("pdf content ready") ||
      lower.includes("docx/pdf content ready");

    if (
      index < 12 &&
      (isChatStyleDocumentOpening ||
        isInterfaceInstruction ||
        lower === "prepared for ews academy foundational development")
    ) {
      return false;
    }

    return true;
  });

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function cleanMarkdownLine(line) {
  return cleanPdfText(line)
    .replace(/^#{1,6}\s+/, "")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .trim();
}

function wrapText(text, font, fontSize, maxWidth) {
  const words = cleanMarkdownLine(text).split(/[\t ]+/).filter(Boolean);
  const lines = [];
  let line = "";

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    const width = font.widthOfTextAtSize(testLine, fontSize);

    if (width <= maxWidth) {
      line = testLine;
    } else {
      if (line) lines.push(line);
      line = "";
      for (const character of word) {
        if (line && font.widthOfTextAtSize(line + character, fontSize) > maxWidth) {
          lines.push(line);
          line = "";
        }
        line += character;
      }
    }
  }

  if (line) lines.push(line);

  return lines;
}

function shouldSkipPdfLine({ line, index, title }) {
  const cleanLine = cleanMarkdownLine(line).toLowerCase();
  const titleClean = cleanMarkdownLine(title).toLowerCase();

  const isDuplicateTitle = cleanLine === titleClean;

  const isGenericDocumentHeading =
    index < 8 &&
    (cleanLine === "proposal" ||
      cleanLine === "short proposal" ||
      cleanLine === "clean proposal" ||
      cleanLine === "professional proposal" ||
      cleanLine === "leadership proposal" ||
      cleanLine === "development proposal" ||
      cleanLine === "training proposal");

  const isConversationalOpening =
    index < 4 &&
    (cleanLine.startsWith("yes") ||
      cleanLine.startsWith("here is") ||
      cleanLine.startsWith("certainly") ||
      cleanLine.startsWith("of course")) &&
    (cleanLine.includes("proposal") ||
      cleanLine.includes("document") ||
      cleanLine.includes("file") ||
      cleanLine.includes("module"));

  const isDivider = /^---+$/.test(cleanLine);

  return (
    isDuplicateTitle ||
    isGenericDocumentHeading ||
    isConversationalOpening ||
    isDivider
  );
}

class UnsupportedPdfCharacterError extends Error {
  constructor() {
    super("This document contains characters the PDF cannot render reliably. Export to Word to keep the original text.");
  }
}

async function createPdfBuffer({ title, content }) {
  const pdfDoc = await PDFDocument.create();

  pdfDoc.registerFontkit(fontkit);
  const [regularBytes, boldBytes] = await Promise.all([
    readFile(path.join(process.cwd(), "assets/pdf-fonts/DejaVuSans.ttf.gz")),
    readFile(path.join(process.cwd(), "assets/pdf-fonts/DejaVuSans-Bold.ttf.gz")),
  ]);
  const regularFont = await pdfDoc.embedFont(gunzipSync(regularBytes), { subset: true });
  const boldFont = await pdfDoc.embedFont(gunzipSync(boldBytes), { subset: true });
  const characterSets = new Map([regularFont, boldFont].map((font) => [font, new Set(font.getCharacterSet())]));

  function requireSupportedText(text, font) {
    const supported = characterSets.get(font);
    for (const character of text) {
      if (!supported.has(character.codePointAt(0))) {
        throw new UnsupportedPdfCharacterError();
      }
    }
  }

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 60;
  const footerSafeY = 86;
  const maxWidth = pageWidth - margin * 2;

  const brandBlue = rgb(0.03, 0.41, 0.62);
  const lightBlue = rgb(0.73, 0.91, 0.98);
  const darkText = rgb(0.08, 0.1, 0.14);
  const mutedText = rgb(0.38, 0.43, 0.5);

  function getDocumentSubtitle() {
    const titleClean = cleanMarkdownLine(title).toLowerCase();

    const blockedSubtitles = new Set([
      "scientific explanation",
      "psychological explanation",
      "spiritual explanation",
      "practical exercise",
      "reflection",
      "journal prompt",
      "homework",
      "summary",
      "conclusion",
      "introduction",
    ]);

    return (
      String(content || "")
        .split("\n")
        .map((line) => cleanMarkdownLine(line))
        .find((line) => {
          const lower = line.toLowerCase();
          const wordCount = line.split(/\s+/).filter(Boolean).length;

          return (
            line &&
            lower !== titleClean &&
            wordCount <= 10 &&
            !blockedSubtitles.has(lower) &&
            !/^day\s+\d+\s*[-:]/i.test(line) &&
            !/^[-*]\s+/.test(line) &&
            !/^\d+[.)]\s+/.test(line) &&
            !lower.startsWith("version ") &&
            !lower.startsWith("prepared for") &&
            !/[|:−≤≥±]/.test(line)
          );
        }) || ""
    );
  }

  const detectedSubtitle = getDocumentSubtitle();
  const subtitle = cleanMarkdownLine(detectedSubtitle || "Professional Document");
  const version = cleanMarkdownLine(BOARD_DOCUMENT_VERSION);
  const fixedHeaderLines = new Set(
    [BOARD_DOCUMENT_TITLE, BOARD_DOCUMENT_SUBTITLE, BOARD_DOCUMENT_VERSION].map(
      (value) => cleanMarkdownLine(value).toLowerCase()
    )
  );
  const subtitleClean = subtitle.toLowerCase();
  const detectedSubtitleClean = detectedSubtitle.toLowerCase();

  function createPage() {
    const nextPage = pdfDoc.addPage([pageWidth, pageHeight]);

    nextPage.drawRectangle({
      x: margin,
      y: pageHeight - margin + 12,
      width: maxWidth,
      height: 2,
      color: brandBlue,
    });

    return nextPage;
  }

  const topContentY = pageHeight - margin - 34;

  let page = createPage();
  let y = topContentY;

  function addPageIfNeeded(requiredSpace = 24) {
    if (y < footerSafeY + requiredSpace) {
      page = createPage();
      y = topContentY;
    }
  }

  function drawWrappedText(text, options = {}) {
    const font = options.bold ? boldFont : regularFont;
    const fontSize = options.size || 11;
    const lineGap = options.lineGap || 16;
    const after = options.after || 8;
    const indent = options.indent || 0;
    const color = options.color || darkText;
    const align = options.align || "left";
    const availableWidth = maxWidth - indent;
    requireSupportedText(cleanMarkdownLine(text).replace(/\t/g, " "), font);
    const lines = wrapText(text, font, fontSize, availableWidth);

    for (const line of lines) {
      addPageIfNeeded(lineGap + after);

      const textWidth = font.widthOfTextAtSize(line, fontSize);
      const x =
        align === "center"
          ? margin + indent + Math.max(0, (availableWidth - textWidth) / 2)
          : margin + indent;

      page.drawText(line, {
        x,
        y,
        size: fontSize,
        font,
        color,
      });

      y -= lineGap;
    }

    y -= after;
  }

  function isBoardSectionHeading(line) {
    if (!line || /^[-*]\s+/.test(line)) return false;

    const clean = cleanMarkdownLine(line).replace(/^\d+[.)]\s+/, "").trim();

    if (!clean) return false;

    const lower = clean.toLowerCase();
    const wordCount = clean.split(/\s+/).filter(Boolean).length;

    if (lower.startsWith("version ")) return false;
    if (lower.startsWith("prepared for")) return false;
    if (/[.!?]$/.test(clean) || /[:−≤≥±=<>]/.test(clean)) return false;

    return wordCount <= 7 && /^[A-Z]/.test(clean);
  }

  drawWrappedText(title || "Virtus Document", {
    bold: true,
    size: 26,
    lineGap: 31,
    after: 5,
    color: darkText,
    align: "center",
  });

  drawWrappedText(subtitle, {
    bold: true,
    size: 14,
    lineGap: 19,
    after: 4,
    color: brandBlue,
    align: "center",
  });


  page.drawRectangle({
    x: margin,
    y: y + 6,
    width: maxWidth,
    height: 1.2,
    color: lightBlue,
  });

  y -= 30;

  function drawTable(rows) {
    const cellWidth = maxWidth / rows[0].length;
    const padding = 6;
    const fontSize = 9;
    const step = 13;
    const maximumLines = Math.max(1, Math.floor((topContentY - footerSafeY - 2 * padding) / step));
    for (let ri = 0; ri < rows.length; ri += 1) {
      const font = ri === 0 ? boldFont : regularFont;
      const wrapped = rows[ri].map((cell) => {
        requireSupportedText(cleanMarkdownLine(cell).replace(/\t/g, " "), font);
        return wrapText(cell, font, fontSize, cellWidth - 2 * padding);
      });
      const lineCount = Math.max(1, ...wrapped.map((lines) => lines.length));
      for (let start = 0; start < lineCount; start += maximumLines) {
        const count = Math.min(maximumLines, lineCount - start);
        const height = count * step + 2 * padding;
        addPageIfNeeded(height);
        wrapped.forEach((lines, ci) => {
          const x = margin + ci * cellWidth;
          page.drawRectangle({
            x, y: y - height, width: cellWidth, height,
            borderColor: lightBlue, borderWidth: 0.6,
            color: ri === 0 ? rgb(0.90, 0.96, 0.99) : rgb(1, 1, 1),
          });
          lines.slice(start, start + count).forEach((line, li) => {
            page.drawText(line, { x: x + padding, y: y - padding - fontSize - li * step, size: fontSize, font, color: darkText });
          });
        });
        y -= height;
      }
    }
    y -= 12;
  }

  exportBlocks(content).forEach(({ line: paragraph, index, rows }) => {
    if (rows) {
      drawTable(rows);
      return;
    }
    const originalLine = paragraph.trim();

    if (!originalLine) {
      y -= 7;
      return;
    }

    const cleanLine = cleanMarkdownLine(originalLine);
    const lowerCleanLine = cleanLine.toLowerCase();

    if (
      fixedHeaderLines.has(lowerCleanLine) ||
      (subtitleClean && lowerCleanLine === subtitleClean) ||
      (detectedSubtitleClean && lowerCleanLine === detectedSubtitleClean)
    ) {
      return;
    }

    if (shouldSkipPdfLine({ line: originalLine, index, title })) {
      return;
    }

    const isHeading1 = originalLine.startsWith("# ");
    const isHeading2 = originalLine.startsWith("## ");
    const isHeading3 = originalLine.startsWith("### ");
    const isBullet = /^[-*]\s+/.test(originalLine);

    if (isHeading1) {
      drawWrappedText(originalLine, {
        bold: true,
        size: 17,
        lineGap: 22,
        after: 12,
        color: brandBlue,
      });
      return;
    }

    if (isHeading2 || isHeading3 || isBoardSectionHeading(originalLine)) {
      drawWrappedText(originalLine, {
        bold: true,
        size: 14,
        lineGap: 18,
        after: 9,
        color: brandBlue,
      });
      return;
    }

    if (isBullet) {
      drawWrappedText(`- ${originalLine.replace(/^[-*]\s+/, "")}`, {
        size: 10.8,
        lineGap: 16,
        after: 4,
        indent: 14,
        color: darkText,
      });
      return;
    }

    const hasBoldMarkdown = originalLine.includes("**");

    drawWrappedText(originalLine, {
      bold: hasBoldMarkdown,
      size: 11,
      lineGap: 16.2,
      after: 8,
      color: darkText,
    });
  });

  const footerLabel = Array.from(cleanPdfText(`${title || "Virtus Document"} | ${subtitle}`).replace(/\s+/g, " ")).slice(0, 58).join("");
  requireSupportedText(footerLabel, regularFont);
  const pages = pdfDoc.getPages();

  pages.forEach((pdfPage, index) => {
    pdfPage.drawRectangle({
      x: margin,
      y: 64,
      width: maxWidth,
      height: 0.75,
      color: lightBlue,
    });

    pdfPage.drawText(footerLabel, {
      x: margin,
      y: 46,
      size: 8,
      font: regularFont,
      color: mutedText,
    });

    pdfPage.drawText(`Page ${index + 1} of ${pages.length}`, {
      x: pageWidth - margin - 70,
      y: 46,
      size: 8,
      font: regularFont,
      color: mutedText,
    });
  });

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

export async function POST(req) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return Response.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { data: profile } = await admin
      .from("profiles")
      .select("plan, plan_status")
      .eq("id", user.id)
      .single();

    const organizationMentorActive = await hasOrganizationMentorAccess({userId:user.id,userClient:supabase,adminClient:admin});
    const currentPlan = organizationMentorActive ? "premium" : (profile?.plan ?? "free");
    const currentPlanStatus = organizationMentorActive ? "active" : (profile?.plan_status ?? "active");
    const canCreateFiles =
      currentPlanStatus === "active" &&
      ["plus", "premium"].includes(currentPlan);

    if (!canCreateFiles) {
      return Response.json(
        {
          error:
            "File creation is available on Plus and Premium. Free accounts cannot create Word, PDF, PowerPoint, or image files.",
        },
        { status: 403 }
      );
    }

    const body = await req.json();

    const title = String(body.title || "Virtus Document").trim();
    const content = cleanGeneratedFileContent(body.content);
    const requestedFileName = String(
      body.fileName || title || "virtus-document"
    );

    if (!content) {
      return Response.json(
        { error: "Document content is required" },
        { status: 400 }
      );
    }

    if (content.length > MAX_GENERATED_CONTENT_CHARS) {
      return Response.json(
        { error: "Document exceeds the 500,000-character export limit. Split it into volumes." },
        { status: 400 }
      );
    }

    const safeName = makeSafeFileName(requestedFileName);
    const fileName = `${safeName}.pdf`;
    const fileType = "application/pdf";

    const buffer = await createPdfBuffer({
      title,
      content,
    });

    const storagePath = `${user.id}/generated/${Date.now()}-${fileName}`;

    const { error: uploadError } = await admin.storage
      .from("user-files")
      .upload(storagePath, buffer, {
        contentType: fileType,
        upsert: false,
      });

    if (uploadError) {
      return Response.json({ error: uploadError.message }, { status: 500 });
    }
    const { data: savedFile, error: dbError } = await admin
      .from("user_files")
      .insert({
        user_id: user.id,
        file_name: fileName,
        file_type: fileType,
        storage_path: storagePath,
        extracted_text: `${title}\n\n${content}`,
      })
      .select()
      .single();

    if (dbError) {
      return Response.json({ error: dbError.message }, { status: 500 });
    }

    return Response.json({
      success: true,
      file: savedFile,
    });
  } catch (error) {
    if (error instanceof UnsupportedPdfCharacterError) {
      return Response.json({ error: error.message }, { status: 422 });
    }
    return Response.json({ error: error.message }, { status: 500 });
  }
}


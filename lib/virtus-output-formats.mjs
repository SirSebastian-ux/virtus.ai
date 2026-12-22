const pausedGenerationLabels = new Map([
  ["pptx", "PowerPoint creation"],
  ["image", "Image creation"],
]);

export function pausedVirtusGeneration(format) {
  const label = pausedGenerationLabels.get(format);
  return label
    ? Response.json({ error: label + " is unavailable for now. You can still upload supported files for Virtus to read." }, { status: 410, headers: { "Cache-Control": "private, no-store" } })
    : null;
}

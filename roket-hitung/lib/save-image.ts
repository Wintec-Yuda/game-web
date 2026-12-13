/** Unduh gambar yang sudah diwarnai sebagai PNG. */
export function saveAsImage(svg: SVGSVGElement, name: string) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width", "1200");
  copy.setAttribute("height", "1200");
  // Gaya dari CSS tidak ikut terbawa, jadi ditulis langsung.
  copy.querySelectorAll("path").forEach((path) => {
    const solid = path.classList.contains("solid");
    if (path.closest(".details") && !solid) path.setAttribute("fill", "none");
    if (solid) path.setAttribute("fill", "#27304a");
    path.setAttribute("stroke", "#27304a");
    path.setAttribute("stroke-width", "2.5");
    path.setAttribute("stroke-linejoin", "round");
    path.setAttribute("stroke-linecap", "round");
  });

  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1200;
    canvas.getContext("2d")!.drawImage(image, 0, 0);
    const link = document.createElement("a");
    link.download = `roket-hitung-${name.toLowerCase().replace(/\s+/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
}

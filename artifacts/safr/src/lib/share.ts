// Turns a family's dish photo into a shareable story-sized card (1080×1350),
// then opens the phone's share sheet, or downloads it where sharing isn't supported.

export type IftarCard = {
  photo: string; // data URL
  dish: string;
  dishArabic?: string;
  night: number;
  journey: string; // e.g. "Baghdad, 950"
};

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII"];

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function renderIftarCard(card: IftarCard): Promise<Blob> {
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  try {
    await document.fonts.ready;
  } catch {
    /* fonts optional */
  }

  // ivory page
  g.fillStyle = "#f3ecdf";
  g.fillRect(0, 0, W, H);

  // photo inside a pointed arch
  const ax = 110, ay = 110, aw = W - 220, ah = 860;
  g.save();
  g.beginPath();
  g.moveTo(ax, ay + ah);
  g.lineTo(ax, ay + ah * 0.37);
  g.bezierCurveTo(ax, ay + ah * 0.16, ax + aw * 0.26, ay + ah * 0.05, ax + aw / 2, ay);
  g.bezierCurveTo(ax + aw * 0.74, ay + ah * 0.05, ax + aw, ay + ah * 0.16, ax + aw, ay + ah * 0.37);
  g.lineTo(ax + aw, ay + ah);
  g.closePath();
  g.clip();
  const img = await loadImage(card.photo);
  const scale = Math.max(aw / img.width, ah / img.height);
  const iw = img.width * scale, ih = img.height * scale;
  g.drawImage(img, ax + (aw - iw) / 2, ay + (ah - ih) / 2, iw, ih);
  g.restore();

  // gold frames
  g.strokeStyle = "rgba(185,140,55,0.8)";
  g.lineWidth = 2;
  g.strokeRect(28, 28, W - 56, H - 56);
  g.strokeStyle = "rgba(185,140,55,0.35)";
  g.strokeRect(40, 40, W - 80, H - 80);

  // words
  g.textAlign = "center";
  g.fillStyle = "#231a15";
  g.font = "italic 34px Newsreader, Georgia, serif";
  g.fillText(`Night ${ROMAN[card.night] ?? card.night} · ${card.journey}`, W / 2, 1050);
  g.font = "84px Newsreader, Georgia, serif";
  g.fillText(`Our ${card.dish.toLowerCase().startsWith("dates") ? card.dish : card.dish.toLowerCase()}`, W / 2, 1150);
  if (card.dishArabic) {
    g.fillStyle = "#b0532f";
    g.font = "54px Amiri, serif";
    g.fillText(card.dishArabic, W / 2, 1228);
  }
  g.fillStyle = "rgba(35,26,21,0.6)";
  g.font = "26px 'Instrument Sans', sans-serif";
  g.fillText("Cooked with Safr · every iftar is a journey", W / 2, 1290);

  return await new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("no blob"))), "image/jpeg", 0.92));
}

/** Share via the share sheet when available, otherwise download. Returns how it went. */
export async function shareIftar(card: IftarCard): Promise<"shared" | "downloaded" | "cancelled"> {
  const blob = await renderIftarCard(card);
  const name = `safr-${card.dish.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpg`;
  const file = new File([blob], name, { type: "image/jpeg" });
  const text = `Our iftar tonight: ${card.dish}, from ${card.journey}. Every iftar is a journey.`;
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: `${card.dish} · Safr`, text });
      return "shared";
    }
  } catch (e) {
    if ((e as Error)?.name === "AbortError") return "cancelled";
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  return "downloaded";
}

export function launchGoodSearch(query: string) {
  return `https://www.launchgood.com/discover#!?search=${encodeURIComponent(query)}`;
}

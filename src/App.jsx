import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Download, FileUp, Menu, Play, Trash2, Upload, X } from "lucide-react";
import NestingPreview from "./components/NestingPreview";
import { COMPANY_NAME, DEFAULT_PRICES } from "./data/pricing";
import { money, number } from "./lib/format";
import { parseDxfGeometry, parseSvgGeometry } from "./lib/geometry";

const navItems = [
  { href: "/", label: "Нүүр" },
  { href: "/#services", label: "Үйлчилгээ" },
  { href: "/#about", label: "Бидний тухай" },
  { href: "/#projects", label: "Төслүүд" },
  { href: "/nesting", label: "DXF Тооцоолуур" },
  { href: "/#contact", label: "Холбоо барих" }
];

const images = {
  hero: "/images/plasma-cutting.jpg",
  stock: "/images/stainless-rounds.jpg",
  fabrication: "/images/fabrication.jpg",
  cutting: "/images/sheet-cutting.jpeg",
  metal: "/images/metal-stock.jpg"
};

const services = [
  {
    title: "Хэрэглээний төмрийн худалдаа",
    body: "Бүх төрлийн хар, цагаан, нерж квадрат, турба, лист, угольник, полоса, швеллер, двухтавр"
  },
  {
    title: "Төмөр хийцийн үйлдвэрлэл",
    body: "CNC лазер зүсвэр, нугалаа, хуйлаа, токарь, призер, гагнуур, будаг"
  },
  {
    title: "Бэлэн бүтээгдэхүүн",
    body: "Монголдоо өөрсдөө ур ухаанаа шингээн үйлдвэрлэсэн бүтээгдэхүүнүүд"
  },
  {
    title: "3D Метал хөшөө",
    body: "Морь, нохой, муур, арслан, чоно гэх мэт бүх төрлийн амьтанг металаар 3D хөшөө хийлгэх боломжтой"
  },
  {
    title: "CNC лазер зүсвэрийн бэлэн зураг",
    body: "Морь, нохой, муур, арслан, чоно гэх мэт бүх төрлийн амьтанг металаар 3D хөшөө хийлгэх боломжтой"
  }
];

const projects = [
  {
    title: "HERO HOUSE",
    body: "HERO HOUSE гэр ахуйн болон аялал амралт, машин тоног төхөөрөмжтой холбоотой бүх төрлийн бүтээгдэхүүн үйлдвэрлэлийн шинэ салбар"
  },
  { title: "METAL DECORE", body: "The united mind of HERO & FOXY" },
  {
    title: "Бэлэн файл",
    body: "CNC лазер төхөөрөмжтэй бол биднээс шууд зүсэхэд бэлэн ажлын зураг аваарай"
  }
];

const defaultSettings = {
  spacing: 10,
  margin: 15,
  scrap: 14,
  timeout: 300,
  nestingInHoles: true,
  mirror: true,
  rotations: "free"
};

export default function App() {
  const path = window.location.pathname;
  return path === "/nesting" ? <NestingSystem /> : <LandingPage />;
}

function Header({ dense = false }) {
  const [open, setOpen] = useState(false);
  return (
    <header className={`site-header ${dense ? "site-header--dense" : ""}`}>
      <a className="brand" href="/">
        <span>HCH</span>
        <strong>{COMPANY_NAME}</strong>
      </a>
      <nav className="desktop-nav">
        {navItems.map((item) => (
          <a key={item.label} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>
      <button className="icon-btn mobile-only" type="button" onClick={() => setOpen(!open)} aria-label="Цэс">
        {open ? <X size={18} /> : <Menu size={18} />}
      </button>
      {open && (
        <nav className="mobile-nav">
          {navItems.map((item) => (
            <a key={item.label} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

function LandingPage() {
  return (
    <div className="page-shell">
      <Header />
      <main>
        <section className="hero-section">
          <motion.div className="hero-copy" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <p className="eyebrow">MONGOLIAN METAL MANUFACTURING</p>
            <h1>
              ХЭРЭГЛЭЭНИЙ ТӨМӨР.
              <br />
              ТӨМӨР ХИЙЦ.
              <br />
              CNC ЛАЗЕР ЗҮСВЭР.
            </h1>
            <p>
              Бүх төрлийн хар, цагаан, нерж квадрат, турба, лист, угольник, полоса, швеллер, двухтавр худалдаа
              болон CNC лазер зүсвэрийн үйлдвэрлэл.
            </p>
            <div className="button-row">
              <a className="btn btn-primary" href="/nesting">
                DXF Тооцоолуур <ArrowRight size={16} />
              </a>
              <a className="btn" href="#contact">
                Холбоо барих
              </a>
            </div>
          </motion.div>
          <div className="hero-media">
            <img src={images.hero} alt="CNC лазер зүсвэр" />
          </div>
        </section>

        <section id="services" className="section-grid">
          <div className="section-title">
            <p className="eyebrow">SERVICES</p>
            <h2>Үйлчилгээ</h2>
          </div>
          <div className="service-list">
            {services.map((service, index) => (
              <motion.article
                className="line-card"
                key={service.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.28 }}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{service.title}</h3>
                <p>{service.body}</p>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="image-band">
          <img src={images.stock} alt="Металл материал" />
          <img src={images.fabrication} alt="Төмөр хийцийн үйлдвэрлэл" />
        </section>

        <section id="about" className="section-grid section-grid--text">
          <div className="section-title">
            <p className="eyebrow">ABOUT</p>
            <h2>БИДНИЙ ТУХАЙ</h2>
          </div>
          <div className="text-column">
            <p>
              “Херо метал” ХХК нь 2013 онд авто кран түрээсийн үйлчилгээний чиглэлээр байгуулагдан
              “Хөгжлийн хүндийг бид” уриан дор өнөөг хүртэл барилга угсралт, зам гүүр, хүнд машин механизмын
              засвар үйлчилгээ, уул уурхай, эрчим хүчний салбарт үйл ажиллагаа явуулж байна.
            </p>
            <p>
              Бид 2023 оноос үйл ажиллагааныхаа чиглэлийг өргөжүүлэн бүх төрлийн хэрэгцээний төмөр оруулж ирсэн
              бөөний болон жижиглэнгийнээр борлуулж байна. Мөн төмөр хийцлэлийн үйлдвэр байгуулан лазераар зүсэгч,
              СИ ЭН СИ (CNC) төхөөрөмж, нугалагч, хайчлагч, төмөр бэлдцээр зорох токарь, призер машин гэх мэт
              төхөөрөмжүүдээр тоноглогдон төмөр хийцлэл, бэлдэц, бэлэн бүтээгдэхүүнүүдийг чанарын өндөр түвшинд
              хурдан найдвартай хийж гүйцэтгэн уул уурхай, барилгын салбарын үйл ажиллагаа явуулдаг компаниудын
              бэлтгэн нийлүүлэгчээр хамтран ажиллаж байна.
            </p>
            <p>
              Бид хийх бүтээнэ гэсэн сэтгэлтэй залуу баг хамт олонтой, төмрийн худалдаа болон төмөр хийцийн
              үйлдвэрлэлээрээ олон улсын чанарын стандартыг хангасан үндэсний үйлдвэрлэгч болох зорилго тавин
              ажиллаж байгаа билээ.
            </p>
          </div>
        </section>

        <section id="projects" className="section-grid">
          <div className="section-title">
            <p className="eyebrow">PROJECTS</p>
            <h2>ОНЦЛОХ ТӨСЛҮҮДЭЭС</h2>
          </div>
          <div className="project-grid">
            {projects.map((project) => (
              <article className="project-card" key={project.title}>
                <h3>{project.title}</h3>
                <p>{project.body}</p>
                <button className="text-btn" type="button">
                  Дэлгэрэнгүй унших <ArrowRight size={14} />
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="image-band image-band--large">
          <img src={images.cutting} alt="CNC лазерын лист зүсвэр" />
          <img src={images.metal} alt="Угольник болон лист металл" />
        </section>

        <section id="contact" className="section-grid contact-grid">
          <div className="section-title">
            <p className="eyebrow">CONTACT</p>
            <h2>Холбоо барих</h2>
            <dl className="contact-list">
              <dt>Phone</dt>
              <dd>+976 9911-2233</dd>
              <dt>Email</dt>
              <dd>sales@herometal.mn</dd>
              <dt>Address</dt>
              <dd>Улаанбаатар хот, үйлдвэрлэлийн бүс</dd>
            </dl>
          </div>
          <form className="contact-form">
            <input placeholder="Нэр" />
            <input placeholder="Утас" />
            <input placeholder="Имэйл" />
            <textarea rows="5" placeholder="Захиалгын мэдээлэл" />
            <button className="btn btn-primary" type="button">
              Илгээх <ArrowRight size={16} />
            </button>
          </form>
          <div className="map-placeholder">MAP / LOCATION</div>
        </section>
      </main>
      <footer className="footer">© 2026 {COMPANY_NAME}. Industrial metal systems.</footer>
    </div>
  );
}

function NestingSystem() {
  const [parts, setParts] = useState([]);
  const [settings, setSettings] = useState(defaultSettings);
  const [material, setMaterial] = useState({
    thickness: 3,
    width: 1250,
    height: 2500,
    type: "Хар төмөр"
  });
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState("Файл оруулаад Deepnest тооцоолол эхлүүлнэ.");
  const [busy, setBusy] = useState(false);

  const selectedPrice = useMemo(
    () => DEFAULT_PRICES.find((item) => item.thickness === Number(material.thickness)) || DEFAULT_PRICES[0],
    [material.thickness]
  );

  const totals = useMemo(() => {
    const area = result?.usedArea || parts.reduce((sum, part) => sum + part.area * part.quantity, 0);
    const perimeter = result?.perimeter || parts.reduce((sum, part) => sum + part.perimeter * part.quantity, 0);
    const sheetArea = Number(material.width) * Number(material.height);
    const sheets = result?.sheets?.length || (area ? Math.ceil(area / Math.max(1, sheetArea * 0.86)) : 0);
    const materialArea = sheets * sheetArea;
    const scrapArea = Math.max(0, materialArea - area);
    const scrap = materialArea ? (scrapArea / materialArea) * 100 : Number(settings.scrap);
    const cuttingCost = Math.round((perimeter / 1000) * 900);
    const materialCost = (materialArea / 1_000_000) * selectedPrice.price;
    return {
      area,
      perimeter,
      sheets,
      materialArea,
      scrapArea,
      scrap,
      cuttingCost,
      total: Math.round(materialCost + cuttingCost)
    };
  }, [material.height, material.width, parts, result, selectedPrice.price, settings.scrap]);

  async function addFiles(fileList) {
    const nextParts = [];
    for (const file of Array.from(fileList || [])) {
      const text = await file.text();
      const extension = file.name.split(".").pop()?.toLowerCase();
      const shapes = extension === "svg" ? parseSvgGeometry(text, file.name) : parseDxfGeometry(text, file.name);
      const merged = mergeShapes(shapes, file.name);
      if (merged) nextParts.push(merged);
    }
    setParts((current) => [...current, ...nextParts]);
    setResult(null);
    setStatus(nextParts.length ? "Файл уншигдлаа. Nesting эхлүүлэхэд бэлэн." : "DXF/SVG геометр олдсонгүй.");
  }

  function updatePart(id, quantity) {
    setParts((current) => current.map((part) => (part.id === id ? { ...part, quantity: Math.max(1, Number(quantity) || 1) } : part)));
    setResult(null);
  }

  function removePart(id) {
    setParts((current) => current.filter((part) => part.id !== id));
    setResult(null);
  }

  async function runNesting() {
    if (!parts.length) {
      setStatus("Эхлээд DXF/SVG файл оруулна уу.");
      return;
    }
    setBusy(true);
    setStatus("Deepnest engine job ажиллаж байна...");
    try {
      const response = await fetch("/api/nest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ parts, material, settings, price: selectedPrice })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Nesting failed");
      setResult(payload);
      setStatus(`Deepnest job complete. ${payload.placements.length} байршуулалт.`);
    } catch (error) {
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  }

  function exportDxf() {
    if (!result?.placements?.length) {
      setStatus("Эхлээд nesting тооцоолол ажиллуулна уу.");
      return;
    }
    const dxf = buildNestedDxf(result, material);
    const blob = new Blob([dxf], { type: "application/dxf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `herometal-nesting-${Date.now()}.dxf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatus("Nested DXF экспорт бэлэн боллоо.");
  }

  return (
    <div className="app-shell">
      <Header dense />
      <main className="nest-layout">
        <aside className="nest-panel">
          <PanelTitle title="PARTS" detail="DXF / SVG" />
          <label
            className="drop-zone"
            onDrop={(event) => {
              event.preventDefault();
              addFiles(event.dataTransfer.files);
            }}
            onDragOver={(event) => event.preventDefault()}
          >
            <Upload size={18} />
            <span>Drag DXF/SVG files</span>
            <input multiple accept=".dxf,.dfx,.svg" type="file" onChange={(event) => addFiles(event.target.files)} />
          </label>
          <div className="part-table">
            {parts.map((part) => (
              <div className="part-row" key={part.id}>
                <div>
                  <strong>{part.name}</strong>
                  <span>
                    {number(part.width, 0)} x {number(part.height, 0)} mm
                  </span>
                </div>
                <input
                  aria-label={`${part.name} quantity`}
                  min="1"
                  type="number"
                  value={part.quantity}
                  onChange={(event) => updatePart(part.id, event.target.value)}
                />
                <button className="icon-btn" type="button" onClick={() => removePart(part.id)} aria-label="Remove part">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </aside>

        <section className="nest-workspace">
          <div className="nest-toolbar">
            <div>
              <p>DXF NESTING SYSTEM</p>
              <strong>Deepnest автомат байршуулалт</strong>
            </div>
            <div className="toolbar-actions">
              <button className="btn btn-primary" type="button" onClick={runNesting} disabled={busy}>
                <Play size={15} />
                {busy ? "Тооцоолж байна" : "Start nesting"}
              </button>
              <button className="btn" type="button" onClick={exportDxf} disabled={!result?.placements?.length}>
                <Download size={15} />
                Export DXF
              </button>
            </div>
          </div>
          <NestingPreview result={result} material={material} parts={parts} />
          <div className="status-line">
            <FileUp size={14} />
            {status}
          </div>
        </section>

        <aside className="nest-panel nest-panel--right">
          <PanelTitle title="NESTING MODE" detail="GENERAL" />
          <Setting label="Distance part-part [mm]">
            <input value={settings.spacing} type="number" onChange={(event) => setSettings({ ...settings, spacing: Number(event.target.value) })} />
          </Setting>
          <Setting label="Distance part-material [mm]">
            <input value={settings.margin} type="number" onChange={(event) => setSettings({ ...settings, margin: Number(event.target.value) })} />
          </Setting>
          <ReadonlyRow label="Mirror control" value="Allow" />
          <ReadonlyRow label="Rotation control" value="Free" />
          <ReadonlyRow label="Nesting in holes" value="Enabled" />
          <ReadonlyRow label="Stop conditions" value="All parts nested" />
          <Setting label="Scrap [%]">
            <input value={settings.scrap} type="number" onChange={(event) => setSettings({ ...settings, scrap: Number(event.target.value) })} />
          </Setting>
          <Setting label="Timeout [s]">
            <input value={settings.timeout} type="number" onChange={(event) => setSettings({ ...settings, timeout: Number(event.target.value) })} />
          </Setting>

          <PanelTitle title="MATERIAL" detail="SHEET" />
          <Setting label="Thickness">
            <select value={material.thickness} onChange={(event) => setMaterial({ ...material, thickness: Number(event.target.value) })}>
              {DEFAULT_PRICES.map((item) => (
                <option key={item.thickness} value={item.thickness}>
                  {item.label} / {money(item.price)}
                </option>
              ))}
            </select>
          </Setting>
          <Setting label="Sheet width [mm]">
            <input value={material.width} type="number" onChange={(event) => setMaterial({ ...material, width: Number(event.target.value) })} />
          </Setting>
          <Setting label="Sheet height [mm]">
            <input value={material.height} type="number" onChange={(event) => setMaterial({ ...material, height: Number(event.target.value) })} />
          </Setting>
          <Setting label="Material type">
            <select value={material.type} onChange={(event) => setMaterial({ ...material, type: event.target.value })}>
              <option>Хар төмөр</option>
              <option>Нерж</option>
              <option>Цагаан төмөр</option>
            </select>
          </Setting>

          <PanelTitle title="PRICE" detail="OUTPUT" />
          <Metric label="Total area" value={`${number(totals.materialArea / 1_000_000)} м²`} />
          <Metric label="Used area" value={`${number(totals.area / 1_000_000)} м²`} />
          <Metric label="Scrap" value={`${number(totals.scrap, 1)}%`} />
          <Metric label="Total sheets" value={totals.sheets} />
          <Metric label="Cutting cost" value={money(totals.cuttingCost)} />
          <Metric label="Final price" value={money(totals.total)} strong />
        </aside>
      </main>
    </div>
  );
}

function PanelTitle({ title, detail }) {
  return (
    <div className="panel-title">
      <span>{detail}</span>
      <strong>{title}</strong>
    </div>
  );
}

function Setting({ label, children }) {
  return (
    <label className="setting">
      <span>{label}</span>
      {children}
    </label>
  );
}

function ReadonlyRow({ label, value }) {
  return (
    <div className="readonly-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Metric({ label, value, strong = false }) {
  return (
    <div className={`metric-row ${strong ? "metric-row--strong" : ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function mergeShapes(shapes, fileName) {
  const valid = shapes.filter(Boolean);
  if (!valid.length) return null;
  const absolutePaths = valid.map((shape) =>
    shape.points.map((point) => ({
      x: point.x + (shape.offsetX || 0),
      y: point.y + (shape.offsetY || 0)
    }))
  );
  const bounds = getPathBounds(absolutePaths.flat());
  const paths = absolutePaths.map((path) =>
    path.map((point) => ({
      x: point.x - bounds.minX,
      y: point.y - bounds.minY
    }))
  );
  const area = valid.reduce((sum, shape) => sum + shape.area, 0);
  const perimeter = valid.reduce((sum, shape) => sum + shape.perimeter, 0);
  return {
    id: crypto.randomUUID(),
    name: fileName.replace(/\.(dxf|dfx|svg)$/i, ""),
    fileName,
    quantity: 1,
    width: bounds.width,
    height: bounds.height,
    area,
    perimeter,
    paths
  };
}

function getPathBounds(points) {
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const maxX = Math.max(...xs);
  const maxY = Math.max(...ys);
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
}

function buildNestedDxf(result, material) {
  const sheetWidth = Number(material.width) || 1250;
  const sheetHeight = Number(material.height) || 2500;
  const sheetGap = Math.max(100, sheetWidth * 0.08);
  const lines = [
    "0",
    "SECTION",
    "2",
    "HEADER",
    "9",
    "$ACADVER",
    "1",
    "AC1015",
    "0",
    "ENDSEC",
    "0",
    "SECTION",
    "2",
    "ENTITIES"
  ];

  for (const sheet of result.sheets || []) {
    const sheetOffsetX = (sheet.id - 1) * (sheetWidth + sheetGap);
    addPolyline(lines, sheetRectangle(sheetOffsetX, 0, sheetWidth, sheetHeight), "SHEET", true);

    for (const placement of sheet.placements || []) {
      for (const path of placement.paths || []) {
        const points = path.map((point) => ({
          x: sheetOffsetX + placement.x + Number(point.x || 0),
          y: placement.y + Number(point.y || 0)
        }));
        addPolyline(lines, points, "PARTS", true);
      }
    }

    if (sheet.remnant?.type === "vertical") {
      addLine(lines, sheetOffsetX + sheet.remnant.x, sheet.remnant.y1, sheetOffsetX + sheet.remnant.x, sheet.remnant.y2, "REMNANT_CUT");
    }
    if (sheet.remnant?.type === "horizontal") {
      addLine(lines, sheetOffsetX + sheet.remnant.x1, sheet.remnant.y, sheetOffsetX + sheet.remnant.x2, sheet.remnant.y, "REMNANT_CUT");
    }
  }

  lines.push("0", "ENDSEC", "0", "EOF");
  return `${lines.join("\n")}\n`;
}

function sheetRectangle(x, y, width, height) {
  return [
    { x, y },
    { x: x + width, y },
    { x: x + width, y: y + height },
    { x, y: y + height }
  ];
}

function addPolyline(lines, points, layer, closed) {
  if (!points.length) return;
  lines.push("0", "LWPOLYLINE", "8", layer, "90", String(points.length), "70", closed ? "1" : "0");
  for (const point of points) {
    lines.push("10", formatDxfNumber(point.x), "20", formatDxfNumber(point.y));
  }
}

function addLine(lines, x1, y1, x2, y2, layer) {
  lines.push("0", "LINE", "8", layer, "10", formatDxfNumber(x1), "20", formatDxfNumber(y1), "11", formatDxfNumber(x2), "21", formatDxfNumber(y2));
}

function formatDxfNumber(value) {
  return String(Math.round(Number(value || 0) * 1000) / 1000);
}

import { type FormEvent, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PALIKAS, palikaById } from "../data/palikas";
import { PROVINCES, provinceById } from "../data/provinces";
import { FORMER_VDC_LOOKUP, WARD7_OFFICE } from "../data/wards";
import { formatCount } from "../lib/format";
import { fetchFormerVdc, fetchPalikas } from "../lib/api";
import type { Palika } from "../data/types";

export default function WardExplorer() {
  const [q, setQ] = useState("");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [palikaId, setPalikaId] = useState("");

  const [fProvince, setFProvince] = useState("");
  const [fDistrict, setFDistrict] = useState("");
  const [fPalika, setFPalika] = useState("");
  const [fWard, setFWard] = useState("");
  const [tole, setTole] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [palikasAll, setPalikasAll] = useState<Palika[]>(PALIKAS);

  useEffect(() => {
    let cancelled = false;
    fetchPalikas().then((rows) => {
      if (!cancelled && rows) setPalikasAll(rows);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const districts = useMemo(() => {
    const s = new Set<string>();
    for (const p of palikasAll) if (!province || p.provinceId === province) s.add(p.district);
    return [...s].sort();
  }, [province, palikasAll]);

  const palikaOptions = useMemo(
    () => palikasAll.filter((p) => (!province || p.provinceId === province) && (!district || p.district === district)),
    [province, district, palikasAll]
  );

  const fDistricts = useMemo(() => {
    const s = new Set<string>();
    for (const p of palikasAll) if (!fProvince || p.provinceId === fProvince) s.add(p.district);
    return [...s].sort();
  }, [fProvince, palikasAll]);

  const fPalikas = useMemo(
    () => palikasAll.filter((p) => (!fProvince || p.provinceId === fProvince) && (!fDistrict || p.district === fDistrict)),
    [fProvince, fDistrict, palikasAll]
  );

  const fPalikaObj = fPalika ? palikaById(fPalika) : undefined;
  const fWardOptions = fPalikaObj ? Array.from({ length: fPalikaObj.wards }, (_, i) => i + 1) : [];

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return palikasAll.filter((p) => {
      if (province && p.provinceId !== province) return false;
      if (district && p.district !== district) return false;
      if (palikaId && p.id !== palikaId) return false;
      if (needle) {
        const hay = `${p.name} ${provinceById(p.provinceId)?.name ?? ""} ${p.district} ${p.type}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [q, province, district, palikaId, palikasAll]);

  async function onFind(e: FormEvent) {
    e.preventDefault();
    const t = tole.trim().toLowerCase();
    if (t) {
      const apiHits = await fetchFormerVdc(tole.trim());
      const apiHit = apiHits?.[0];
      if (apiHit) {
        setResult(
          `${apiHit.name} is in ${apiHit.ward}, ${apiHit.palika} (${apiHit.province} Province · ${apiHit.district} District). That ward office handles questions about contracts in this area.`
        );
        return;
      }
      const hit = FORMER_VDC_LOOKUP.find((x) => x.name.toLowerCase() === t || x.name.toLowerCase().includes(t) || t.includes(x.name.toLowerCase()));
      if (hit) {
        setResult(
          `${hit.name} is in ${hit.ward}, ${hit.palika} (${hit.province} Province · ${hit.district} District). That ward office handles questions about contracts in this area.`
        );
        return;
      }
    }
    if (fPalikaObj) {
      const w = fWard ? `Ward ${fWard}` : "its wards";
      setResult(
        `${fPalikaObj.name} (${provinceById(fPalikaObj.provinceId)?.name} Province · ${fPalikaObj.district} District) has ${fPalikaObj.wards} wards and ${formatCount(fPalikaObj.openContracts)} open contracts. ${w} — ask at the ward office, or browse its contracts in the register.`
      );
      return;
    }
    setResult("Choose your province, district and palika — or enter a tole or former VDC name — and we will point you to the right ward office.");
  }

  return (
    <main>
      <div className="container" style={{ paddingBottom: 48 }}>
      <div className="page-head">
        <p className="eyebrow">Local level explorer · Province → District → Palika → Ward</p>
        <h1 className="display" style={{ fontSize: 40, marginTop: 8 }}>Find your palika, your ward, your office.</h1>
        <p className="muted" style={{ margin: "12px 0 0", fontSize: 15 }}>
          Every province, district, municipality and ward office in Nepal — with open contracts and hearing days.
        </p>
        <form onSubmit={(e) => e.preventDefault()} style={{ marginTop: 28, maxWidth: 640 }}>
          <div className="search-combo">
            <input
              className="input"
              placeholder="Search by province, district, palika or ward"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search by province, district, palika or ward"
            />
            <button className="btn-soft" type="submit">Search</button>
          </div>
          <div className="hint">e.g. Bagmati · Bhaktapur · Ward 7 · Chitapole</div>
        </form>

        <div className="filters-row" style={{ marginTop: 16 }}>
          <select className="select" value={province} onChange={(e) => { setProvince(e.target.value); setDistrict(""); setPalikaId(""); }} aria-label="Filter by province">
            <option value="">All provinces</option>
            {PROVINCES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select className="select" value={district} onChange={(e) => { setDistrict(e.target.value); setPalikaId(""); }} aria-label="Filter by district">
            <option value="">All districts</option>
            {districts.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select className="select" value={palikaId} onChange={(e) => setPalikaId(e.target.value)} aria-label="Filter by local level">
            <option value="">All local levels</option>
            {palikaOptions.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      </div>

      <div className="detail-grid" style={{ marginTop: 48 }}>
        <div>
          <img className="hero-photo" src="/images/ward-office.jpg" alt="Ward 7 office, Suryabinayak" style={{ height: 520 }} />
          <p className="hint" style={{ marginTop: 10 }}>Ward 7 office · Suryabinayak-7, Bhaktapur</p>
        </div>
        <div>
          <p className="eyebrow">Featured ward</p>
          <h2 className="display" style={{ fontSize: 32, marginTop: 8 }}>Ward 7 — Suryabinayak</h2>
          <p className="muted" style={{ margin: "12px 0 0", fontSize: 15 }}>
            Covers Chitapole and the settlements along the Suryabinayak–Chitapole road. The road rehabilitation contract
            (SBM/2079/W7-014) is the ward&rsquo;s largest current work.
          </p>
          <div style={{ marginTop: 24 }}>
            {[
              ["Province", WARD7_OFFICE.province],
              ["District", WARD7_OFFICE.district],
              ["Local level", WARD7_OFFICE.palika],
              ["Former VDC", WARD7_OFFICE.formerVdc],
              ["Address", WARD7_OFFICE.address],
              ["Hours", WARD7_OFFICE.hours],
              ["Phone", WARD7_OFFICE.phone],
              ["Public hearing", WARD7_OFFICE.hearing],
              ["Ward secretary", WARD7_OFFICE.secretary],
              ["Open contracts", `${WARD7_OFFICE.openContracts} · ${WARD7_OFFICE.allocatedLabel}`],
              ["Spent", WARD7_OFFICE.spentLabel],
            ].map(([k, v]) => (
              <div className="fact-row" key={k}>
                <span className="k">{k}</span>
                <span className="val">{v}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 28, marginTop: 20, flexWrap: "wrap" }}>
            <Link to="/wards/suryabinayak-7" className="text-link" style={{ textDecoration: "underline", textUnderlineOffset: 4, fontSize: 14 }}>
              Open Ward 7 profile →
            </Link>
            <Link to="/budget/suryabinayak" className="muted" style={{ textDecoration: "underline", textUnderlineOffset: 4, fontSize: 14 }}>
              Suryabinayak budget →
            </Link>
            <Link to="/ask" className="muted" style={{ textDecoration: "underline", textUnderlineOffset: 4, fontSize: 14 }}>
              Ask the ward office
            </Link>
          </div>
        </div>
      </div>

      </div>

      <section className="band band-white">
        <div className="container">
        <p className="eyebrow">Local levels</p>
        <h2 className="display" style={{ fontSize: 28, marginTop: 8 }}>Palikas across Nepal.</h2>
        <div style={{ marginTop: 28 }}>
          <div style={{ display: "flex", gap: 16, paddingBottom: 12 }} className="mono">
            <span style={{ width: 52 }} />
            <span style={{ fontFamily: "var(--mono)", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--muted)", flex: 1 }}>Local level</span>
            <span className="hide-sm mono" style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--muted)" }}>Wards</span>
            <span className="mono" style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--muted)" }}>Open contracts</span>
            <span style={{ width: 24 }} />
          </div>
          {filtered.map((p, i) => {
            const prov = provinceById(p.provinceId)!;
            return (
              <Link to={`/projects?palika=${p.id}`} className="exp-row" key={p.id}>
                <span className="num">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="name">{p.name}</span>
                  <span className="area" style={{ display: "block" }}>{prov.name} · {p.district} District</span>
                </span>
                <span className="mono hide-sm">{p.wards} wards</span>
                <span className="mono">{formatCount(p.openContracts)} open contracts</span>
                <span className="arrow">→</span>
              </Link>
            );
          })}
          {filtered.length === 0 && (
            <p className="muted" style={{ padding: "32px 0" }}>No palikas match this search. Clear the filters above to see all local levels.</p>
          )}
        </div>
      </div>
      </section>

      <section id="find-ward" className="band band-brick">
        <div className="container">
        <div className="ask-grid">
        <div className="ask-left">
          <p className="eyebrow">Not sure?</p>
          <h2 className="display" style={{ fontSize: 28 }}>Which palika and ward am I in?</h2>
          <p>Ward boundaries follow the main roads, and former VDC areas sit inside present wards. Choose your province, district and palika — or enter your tole name.</p>
          {result && (
            <div className="notice result-line" role="status">
              <span className="mono" style={{ color: "var(--green)" }}>RESULT&nbsp;&nbsp;</span>
              {result}
            </div>
          )}
        </div>
        <div />
        <form onSubmit={onFind} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <select className="select" value={fProvince} onChange={(e) => { setFProvince(e.target.value); setFDistrict(""); setFPalika(""); setFWard(""); }} aria-label="Province">
              <option value="">All provinces</option>
              {PROVINCES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <select className="select" value={fDistrict} onChange={(e) => { setFDistrict(e.target.value); setFPalika(""); setFWard(""); }} aria-label="District">
              <option value="">All districts</option>
              {fDistricts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select className="select" value={fPalika} onChange={(e) => { setFPalika(e.target.value); setFWard(""); }} aria-label="Local level">
              <option value="">All local levels</option>
              {fPalikas.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <select className="select" value={fWard} onChange={(e) => setFWard(e.target.value)} aria-label="Ward" disabled={!fPalikaObj}>
              <option value="">All wards</option>
              {fWardOptions.map((w) => <option key={w} value={w}>Ward {w}</option>)}
            </select>
          </div>
          <div className="search-combo">
            <input
              className="input"
              placeholder="Your tole or former VDC name"
              value={tole}
              onChange={(e) => setTole(e.target.value)}
              aria-label="Your tole or former VDC name"
            />
            <button className="btn-black" type="submit" style={{ width: 150 }}>Find ward office</button>
          </div>
        </form>
      </div>
        </div>
      </section>
    </main>
  );
}

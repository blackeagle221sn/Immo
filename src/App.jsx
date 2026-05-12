import { useState, useMemo } from "react";

// ─── DATA ────────────────────────────────────────────────────────────────────

const MOIS = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];

const LOCATAIRES_INIT = [
{ id: 1, client: "Cabinet Armor", niveau: "RDC", loyer_ht: 500000, tva: 90000, tom: 18000, loyer_ttc: 608000, debut_bail: "01/01/2023", fin_bail: "31/12/2025", duree: 3, statut: "actif", bailleur_id: 1 },
{ id: 2, client: "SARL Diagne & Fils", niveau: "1er étage", loyer_ht: 350000, tva: 0, tom: 12600, loyer_ttc: 362600, debut_bail: "15/03/2023", fin_bail: "14/03/2025", duree: 2, statut: "actif", bailleur_id: 1 },
{ id: 3, client: "Fall Consulting", niveau: "2ème étage", loyer_ht: 420000, tva: 75600, tom: 15120, loyer_ttc: 510720, debut_bail: "01/06/2022", fin_bail: "31/05/2025", duree: 3, statut: "actif", bailleur_id: 2 },
{ id: 4, client: "Mme Ndiaye Aminata", niveau: "3ème étage", loyer_ht: 280000, tva: 0, tom: 10080, loyer_ttc: 290080, debut_bail: "01/09/2021", fin_bail: "31/08/2024", duree: 3, statut: "expiré", bailleur_id: 2 },
{ id: 5, client: "Sow & Associés", niveau: "4ème étage", loyer_ht: 600000, tva: 108000, tom: 21600, loyer_ttc: 729600, debut_bail: "01/01/2024", fin_bail: "31/12/2026", duree: 3, statut: "actif", bailleur_id: 1 },
];

const BAILLEURS_INIT = [
{
id: 1,
nom: "Mme Fam Maimouna MBOW",
tel: "+221 77 712 36 78",
email: "maimouna.mbow@gmail.com",
adresse: "Nº442, Lot Djily Mbaye - Yoff",
rib: "BICIS : SN010 01520 011738400026 50",
biens: [
{ id: 101, nom: "Immeuble Mermoz", adresse: "Mermoz Pyrotechnique, Dakar", type: "Immeuble commercial", surface: 600, nb_niveaux: 5 },
{ id: 102, nom: "Villa Yoff", adresse: "Yoff, Dakar", type: "Villa résidentielle", surface: 280, nb_niveaux: 2 },
]
},
{
id: 2,
nom: "M. Ibrahima Seck",
tel: "+221 76 543 21 00",
email: "ibrahima.seck@outlook.com",
adresse: "Almadies, Dakar",
rib: "CBAO : SN020 05000 004521000018 72",
biens: [
{ id: 201, nom: "Résidence Les Palmiers", adresse: "Plateau, Dakar", type: "Immeuble résidentiel", surface: 400, nb_niveaux: 3 },
]
},
];

// ─── UTILS ───────────────────────────────────────────────────────────────────

const fmt = (n) => new Intl.NumberFormat("fr-FR").format(n) + " FCFA";

const generateDoc = (loc, bailleur, type, mois, annee) => {
const isFacture = type === "facture";
const bien = bailleur?.biens?.find(b => b.id === loc.bien_id) || bailleur?.biens?.[0];
const bienNom = bien?.nom || "Immeuble";
const bienAdresse = bien?.adresse || "";
if (type === "caution") return `CAUTION LOYER - ${bienNom}\n${bienAdresse}\n\nLocataire : ${loc.client}\nNiveau : ${loc.niveau}\n\nCaution (1 mois de loyer) : ${fmt(loc.loyer_ttc)}\n\nFait pour servir et valoir ce que de droit.\n\n${bailleur?.nom || ""}\n\n${bailleur?.adresse || ""}\nRIB : ${bailleur?.rib || ""}`;
return `
══════════════════════════════════════════════════════
${bailleur?.nom || ""}
Tél : ${bailleur?.tel || ""}
══════════════════════════════════════════════════════


                    Dakar, le 01/${String(mois).padStart(2,"0")}/${annee}
 Réf : ${isFacture ? "Facture" : "Reçu"}-${bienNom}-${annee}-${String(mois).padStart(2,"0")}

     ${isFacture ? "FACTURE" : "REÇU"} DE LOYER
     ${bienNom} - ${bienAdresse}
     (Période du 01/${String(mois).padStart(2,"0")}/${annee} au 30/${String(mois).padStart(2,"0")}/${annee})


Locataire : ${loc.client}     Niveau : ${loc.niveau}

┌──────────────────────────────────┬──────────────────┐
│ Désignation                      │ Montant (FCFA)   │
├──────────────────────────────────┼──────────────────┤
│ Loyer HT                         │ ${String(fmt(loc.loyer_ht)).padStart(16," ")} │
${loc.tva > 0 ? `│ TVA 18%                          │ ${String(fmt(loc.tva)).padStart(16," ")} │\n` : ""}│ TOM 3,6%                         │ ${String(fmt(loc.tom)).padStart(16," ")} │
├──────────────────────────────────┼──────────────────┤
│ TOTAL TTC                        │ ${String(fmt(loc.loyer_ttc)).padStart(16," ")} │
└──────────────────────────────────┴──────────────────┘

Fait pour servir et valoir ce que de droit.


                          ${bailleur?.nom || ""}


──────────────────────────────────────────────────────
${bailleur?.nom || ""} - ${bailleur?.adresse || ""}
RIB : ${bailleur?.rib || ""}
══════════════════════════════════════════════════════`.trim();
};

// ─── SHARED COMPONENTS ───────────────────────────────────────────────────────

const S = {
card: { background: "#fff", borderRadius: 16, border: "1px solid #eef0f7", boxShadow: "0 2px 12px rgba(26,42,74,0.07)" },
input: { padding: "9px 12px", borderRadius: 9, border: "1.5px solid #dde1ee", background: "#f7f8fc", color: "#1a2a4a", fontWeight: 600, fontSize: 13, outline: "none", width: "100%" },
label: { fontSize: 11, fontWeight: 700, color: "#8892a4", letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 5, display: "block" },
btn: (variant = "primary") => ({
padding: "10px 20px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13,
background: variant === "primary" ? "linear-gradient(135deg, #1a2a4a, #2d4a7a)" : variant === "danger" ? "#fde8e8" : "#f7f8fc",
color: variant === "primary" ? "#fff" : variant === "danger" ? "#c0392b" : "#1a2a4a",
}),
};

const Badge = ({ statut }) => (
<span style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700, letterSpacing:"0.08em", textTransform:"uppercase", background: statut==="actif"?"#d4f5e2":"#fde8e8", color: statut==="actif"?"#1a7a45":"#c0392b" }}>
<span style={{ width:6, height:6, borderRadius:"50%", background: statut==="actif"?"#27ae60":"#e74c3c" }} />{statut}
</span>
);

const Stat = ({ label, value, accent, sub }) => (

  <div style={{ ...S.card, padding:"16px 20px", background: accent?"linear-gradient(135deg,#1a2a4a,#243860)":"#f7f8fc", border: accent?"none":undefined, boxShadow: accent?"0 4px 20px rgba(26,42,74,0.25)":undefined }}>
    <div style={{ fontSize:12, fontWeight:600, letterSpacing:"0.07em", textTransform:"uppercase", color: accent?"#8ba8d4":"#8892a4", marginBottom:6 }}>{label}</div>
    <div style={{ fontSize:20, fontWeight:800, color: accent?"#fff":"#1a2a4a", fontFamily:"'Syne',sans-serif" }}>{value}</div>
    {sub && <div style={{ fontSize:11, color: accent?"#6a90c4":"#aab2c4", marginTop:4 }}>{sub}</div>}
  </div>
);

const DocModal = ({ content, onClose }) => (

  <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(10,15,30,0.72)", backdropFilter:"blur(6px)", zIndex:2000, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
    <div onClick={e=>e.stopPropagation()} style={{ background:"#fff", borderRadius:16, maxWidth:680, width:"100%", maxHeight:"85vh", overflow:"hidden", display:"flex", flexDirection:"column", boxShadow:"0 30px 80px rgba(0,0,0,0.3)" }}>
      <div style={{ padding:"16px 20px", borderBottom:"1px solid #eef0f7", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <span style={{ fontWeight:700, color:"#1a2a4a", fontFamily:"'Syne',sans-serif" }}>Aperçu du document</span>
        <button onClick={onClose} style={{ background:"none", border:"none", fontSize:22, cursor:"pointer", color:"#8892a4" }}>×</button>
      </div>
      <pre style={{ margin:0, padding:24, overflow:"auto", flex:1, fontFamily:"'Courier New',monospace", fontSize:12.5, lineHeight:1.7, background:"#fafbfe", color:"#1a2a4a", whiteSpace:"pre-wrap" }}>{content}</pre>
      <div style={{ padding:"12px 20px", borderTop:"1px solid #eef0f7", display:"flex", justifyContent:"flex-end", gap:10 }}>
        <button onClick={onClose} style={{ ...S.btn("ghost"), border:"1px solid #dde1ee" }}>Fermer</button>
        <button onClick={()=>{ const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([content],{type:"text/plain"})); a.download="document.txt"; a.click(); }} style={S.btn()}>⬇ Télécharger</button>
      </div>
    </div>
  </div>
);

// ─── LOCATAIRES ──────────────────────────────────────────────────────────────

const LocataireCard = ({ loc, bailleurs, onDoc, onDelete }) => {
const [open, setOpen] = useState(false);
const [mois, setMois] = useState(new Date().getMonth()+1);
const [annee, setAnnee] = useState(new Date().getFullYear());
const bailleur = bailleurs.find(b=>b.id===loc.bailleur_id);

return (
<div style={{ ...S.card, overflow:"hidden" }}>
<div onClick={()=>setOpen(o=>!o)} style={{ padding:"18px 22px", cursor:"pointer", display:"flex", alignItems:"center", gap:16, background: open?"linear-gradient(135deg,#1a2a4a,#243860)":"#fff", transition:"background 0.25s" }}>
<div style={{ width:44, height:44, borderRadius:12, flexShrink:0, background: open?"rgba(255,255,255,0.12)":"#eef2ff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>🏢</div>
<div style={{ flex:1, minWidth:0 }}>
<div style={{ fontWeight:800, fontSize:15, color: open?"#fff":"#1a2a4a", fontFamily:"'Syne',sans-serif", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{loc.client}</div>
<div style={{ fontSize:12, color: open?"#8ba8d4":"#8892a4", marginTop:2 }}>{loc.niveau} {bailleur ? `· ${bailleur.nom.split(" ").slice(-1)[0]}` : ""}</div>
</div>
<div style={{ display:"flex", alignItems:"center", gap:10, flexShrink:0 }}>
<Badge statut={loc.statut} />
<span style={{ color: open?"#fff":"#8892a4", fontSize:18, display:"inline-block", transition:"transform 0.25s", transform: open?"rotate(180deg)":"none" }}>›</span>
</div>
</div>
{open && (
<div style={{ padding:"20px 22px" }}>
<div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginBottom:16 }}>
<Stat label="Loyer HT" value={fmt(loc.loyer_ht)} />
<Stat label="TOM 3,6%" value={fmt(loc.tom)} />
<Stat label="Loyer TTC" value={fmt(loc.loyer_ttc)} accent />
</div>
<div style={{ display:"flex", gap:10, marginBottom:16, flexWrap:"wrap" }}>
{[["📅 Début","debut_bail"],["🏁 Fin","fin_bail"],["⏱ Durée","duree"]].map(([k,v])=>(
<div key={k} style={{ flex:"1 1 110px", background:"#f7f8fc", borderRadius:10, padding:"10px 14px", border:"1px solid #eef0f7" }}>
<div style={{ fontSize:11, color:"#8892a4", fontWeight:600, marginBottom:3 }}>{k}</div>
<div style={{ fontWeight:700, color:"#1a2a4a", fontSize:13 }}>{v==="duree"?`${loc[v]} an(s)`:loc[v]}</div>
</div>
))}
</div>
<div style={{ borderTop:"1px solid #eef0f7", paddingTop:16 }}>
<div style={{ fontSize:11, fontWeight:700, color:"#8892a4", letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:10 }}>Générer un document</div>
<div style={{ display:"flex", gap:10, marginBottom:12, flexWrap:"wrap" }}>
<select value={mois} onChange={e=>setMois(Number(e.target.value))} style={{ ...S.input, flex:"1 1 140px", width:"auto" }}>
{MOIS.map((m,i)=><option key={i} value={i+1}>{m}</option>)}
</select>
<input type="number" value={annee} min={2020} max={2030} onChange={e=>setAnnee(Number(e.target.value))} style={{ ...S.input, flex:"1 1 80px", width:"auto" }} />
</div>
<div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
{[["📄 Facture","facture","#243860"],["📑 Reçu","recu","#1a5940"],["💰 Caution","caution","#7a2d1a"]].map(([lbl,t,col])=>(
<button key={t} onClick={()=>onDoc(loc, bailleur, t, mois, annee)} style={{ flex:"1 1 90px", padding:"10px 12px", borderRadius:10, border:"none", background:col, color:"#fff", fontWeight:700, cursor:"pointer", fontSize:13 }}>{lbl}</button>
))}
</div>
<div style={{ marginTop:12, display:"flex", justifyContent:"flex-end" }}>
<button onClick={()=>onDelete(loc.id)} style={{ ...S.btn("danger"), fontSize:12, padding:"7px 14px" }}>🗑 Supprimer</button>
</div>
</div>
</div>
)}
</div>
);
};

const LocataireForm = ({ bailleurs, onClose, onSave }) => {
const [f, setF] = useState({ client:"", niveau:"", loyer_ht:"", tva:"", tom:"", loyer_ttc:"", debut_bail:"", fin_bail:"", duree:"", statut:"actif", bailleur_id:"" });
const set = (k,v) => {
const upd = {...f,[k]:v};
if (k==="loyer_ht"||k==="tva") {
const ht=Number(k==="loyer_ht"?v:f.loyer_ht)||0;
const tva=Number(k==="tva"?v:f.tva)||0;
const tom=Math.round(ht*0.036);
setF({...upd, tom, loyer_ttc: ht+tva+tom});
} else setF(upd);
};
const row = (label,key,type="text",extra={}) => (
<div style={{ display:"flex", flexDirection:"column" }}>
<label style={S.label}>{label}</label>
<input type={type} value={f[key]||""} onChange={e=>set(key,e.target.value)} style={S.input} {...extra} />
</div>
);
return (
<div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(10,15,30,0.7)", backdropFilter:"blur(6px)", zIndex:1500, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
<div onClick={e=>e.stopPropagation()} style={{ background:"#fff", borderRadius:18, maxWidth:520, width:"100%", maxHeight:"90vh", overflow:"auto", boxShadow:"0 30px 80px rgba(0,0,0,0.3)" }}>
<div style={{ padding:"20px 24px", borderBottom:"1px solid #eef0f7", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
<span style={{ fontWeight:800, fontSize:17, color:"#1a2a4a", fontFamily:"'Syne',sans-serif" }}>Nouveau locataire</span>
<button onClick={onClose} style={{ background:"none", border:"none", fontSize:22, cursor:"pointer", color:"#8892a4" }}>×</button>
</div>
<div style={{ padding:24, display:"flex", flexDirection:"column", gap:14 }}>
{row("Nom / Raison sociale","client")}
<div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
{row("Niveau","niveau")}
<div>
<label style={S.label}>Bailleur</label>
<select value={f.bailleur_id} onChange={e=>set("bailleur_id",Number(e.target.value))} style={S.input}>
<option value="">- Sélectionner -</option>
{bailleurs.map(b=><option key={b.id} value={b.id}>{b.nom.split(" ").slice(-2).join(" ")}</option>)}
</select>
</div>
</div>
<div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
{row("Loyer HT (FCFA)","loyer_ht","number")}
{row("TVA (FCFA)","tva","number")}
</div>
<div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
<div><label style={S.label}>TOM (auto)</label><input readOnly value={f.tom||""} style={{ ...S.input, background:"#f0f2f8", color:"#aab2c4" }} /></div>
<div><label style={S.label}>TTC (auto)</label><input readOnly value={f.loyer_ttc||""} style={{ ...S.input, background:"#f0f2f8", color:"#aab2c4" }} /></div>
</div>
<div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12 }}>
{row("Début bail","debut_bail")}
{row("Fin bail","fin_bail")}
{row("Durée (ans)","duree","number")}
</div>
<div>
<label style={S.label}>Statut</label>
<select value={f.statut} onChange={e=>set("statut",e.target.value)} style={S.input}>
<option value="actif">Actif</option>
<option value="expiré">Expiré</option>
</select>
</div>
</div>
<div style={{ padding:"14px 24px", borderTop:"1px solid #eef0f7", display:"flex", justifyContent:"flex-end", gap:10 }}>
<button onClick={onClose} style={{ ...S.btn("ghost"), border:"1px solid #dde1ee" }}>Annuler</button>
<button onClick={()=>{ onSave(f); onClose(); }} style={S.btn()}>Ajouter</button>
</div>
</div>
</div>
);
};

// ─── BAILLEURS ───────────────────────────────────────────────────────────────

const BienForm = ({ onSave, onClose }) => {
const [f, setF] = useState({ nom:"", adresse:"", type:"Immeuble commercial", surface:"", nb_niveaux:"" });
return (
<div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(10,15,30,0.5)", zIndex:2500, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
<div onClick={e=>e.stopPropagation()} style={{ background:"#fff", borderRadius:16, maxWidth:440, width:"100%", boxShadow:"0 20px 60px rgba(0,0,0,0.25)" }}>
<div style={{ padding:"18px 22px", borderBottom:"1px solid #eef0f7", display:"flex", justifyContent:"space-between" }}>
<span style={{ fontWeight:800, color:"#1a2a4a", fontFamily:"'Syne',sans-serif" }}>Nouveau bien</span>
<button onClick={onClose} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:"#8892a4" }}>×</button>
</div>
<div style={{ padding:22, display:"flex", flexDirection:"column", gap:12 }}>
{[["Nom du bien","nom"],["Adresse","adresse"]].map(([l,k])=>(
<div key={k}><label style={S.label}>{l}</label><input value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})} style={S.input} /></div>
))}
<div><label style={S.label}>Type</label>
<select value={f.type} onChange={e=>setF({...f,type:e.target.value})} style={S.input}>
{["Immeuble commercial","Immeuble résidentiel","Villa résidentielle","Local commercial","Terrain"].map(t=><option key={t}>{t}</option>)}
</select>
</div>
<div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
{[["Surface (m²)","surface"],["Nb niveaux","nb_niveaux"]].map(([l,k])=>(
<div key={k}><label style={S.label}>{l}</label><input type="number" value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})} style={S.input} /></div>
))}
</div>
</div>
<div style={{ padding:"12px 22px", borderTop:"1px solid #eef0f7", display:"flex", justifyContent:"flex-end", gap:10 }}>
<button onClick={onClose} style={{ ...S.btn("ghost"), border:"1px solid #dde1ee" }}>Annuler</button>
<button onClick={()=>{ onSave({...f, id:Date.now(), surface:Number(f.surface), nb_niveaux:Number(f.nb_niveaux)}); onClose(); }} style={S.btn()}>Ajouter</button>
</div>
</div>
</div>
);
};

const BailleurForm = ({ onClose, onSave }) => {
const [f, setF] = useState({ nom:"", tel:"", email:"", adresse:"", rib:"", biens:[] });
const [showBienForm, setShowBienForm] = useState(false);
const addBien = (b) => setF(prev=>({...prev, biens:[...prev.biens, b]}));
const removeBien = (id) => setF(prev=>({...prev, biens:prev.biens.filter(b=>b.id!==id)}));
return (
<div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(10,15,30,0.7)", backdropFilter:"blur(6px)", zIndex:1500, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
<div onClick={e=>e.stopPropagation()} style={{ background:"#fff", borderRadius:18, maxWidth:560, width:"100%", maxHeight:"92vh", overflow:"auto", boxShadow:"0 30px 80px rgba(0,0,0,0.3)" }}>
<div style={{ padding:"20px 24px", borderBottom:"1px solid #eef0f7", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
<span style={{ fontWeight:800, fontSize:17, color:"#1a2a4a", fontFamily:"'Syne',sans-serif" }}>Nouveau bailleur</span>
<button onClick={onClose} style={{ background:"none", border:"none", fontSize:22, cursor:"pointer", color:"#8892a4" }}>×</button>
</div>
<div style={{ padding:24, display:"flex", flexDirection:"column", gap:13 }}>
<div style={{ fontSize:11, fontWeight:800, color:"#4e8ef7", letterSpacing:"0.1em", textTransform:"uppercase" }}>Informations personnelles</div>
{[["Nom complet","nom"],["Téléphone","tel"],["Email","email"],["Adresse","adresse"],["RIB / Coordonnées bancaires","rib"]].map(([l,k])=>(
<div key={k}><label style={S.label}>{l}</label><input value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})} style={S.input} /></div>
))}
<div style={{ borderTop:"1px solid #eef0f7", paddingTop:14 }}>
<div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
<div style={{ fontSize:11, fontWeight:800, color:"#4e8ef7", letterSpacing:"0.1em", textTransform:"uppercase" }}>Biens immobiliers</div>
<button onClick={()=>setShowBienForm(true)} style={{ ...S.btn(), fontSize:12, padding:"6px 14px" }}>+ Ajouter un bien</button>
</div>
{f.biens.length === 0 && <div style={{ padding:"16px", background:"#f7f8fc", borderRadius:10, textAlign:"center", color:"#aab2c4", fontSize:13 }}>Aucun bien ajouté</div>}
{f.biens.map(b=>(
<div key={b.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", background:"#f7f8fc", borderRadius:10, padding:"11px 14px", marginBottom:8, border:"1px solid #eef0f7" }}>
<div>
<div style={{ fontWeight:700, color:"#1a2a4a", fontSize:13 }}>{b.nom}</div>
<div style={{ fontSize:11, color:"#8892a4" }}>{b.type} · {b.surface}m² · {b.nb_niveaux} niv.</div>
</div>
<button onClick={()=>removeBien(b.id)} style={{ background:"none", border:"none", cursor:"pointer", color:"#e74c3c", fontSize:16 }}>🗑</button>
</div>
))}
</div>
</div>
<div style={{ padding:"14px 24px", borderTop:"1px solid #eef0f7", display:"flex", justifyContent:"flex-end", gap:10 }}>
<button onClick={onClose} style={{ ...S.btn("ghost"), border:"1px solid #dde1ee" }}>Annuler</button>
<button onClick={()=>{ onSave({...f, id:Date.now()}); onClose(); }} style={S.btn()}>Enregistrer</button>
</div>
</div>
{showBienForm && <BienForm onClose={()=>setShowBienForm(false)} onSave={addBien} />}
</div>
);
};

const BailleurCard = ({ bailleur, locataires, onAddBien, onDelete }) => {
const [open, setOpen] = useState(false);
const [showBienForm, setShowBienForm] = useState(false);
const locsB = locataires.filter(l=>l.bailleur_id===bailleur.id);
const revenu = locsB.filter(l=>l.statut==="actif").reduce((s,l)=>s+l.loyer_ttc,0);

return (
<div style={{ ...S.card, overflow:"hidden" }}>
<div onClick={()=>setOpen(o=>!o)} style={{ padding:"18px 22px", cursor:"pointer", display:"flex", alignItems:"center", gap:16, background: open?"linear-gradient(135deg,#0f2a1a,#1a4a2e)":"#fff", transition:"background 0.25s" }}>
<div style={{ width:48, height:48, borderRadius:13, flexShrink:0, background: open?"rgba(255,255,255,0.12)":"#e8f7ef", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>👤</div>
<div style={{ flex:1, minWidth:0 }}>
<div style={{ fontWeight:800, fontSize:15, color: open?"#fff":"#1a2a4a", fontFamily:"'Syne',sans-serif", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{bailleur.nom}</div>
<div style={{ fontSize:12, color: open?"#7abf9a":"#8892a4", marginTop:2 }}>{bailleur.biens.length} bien{bailleur.biens.length>1?"s":""} · {locsB.length} locataire{locsB.length>1?"s":""}</div>
</div>
<div style={{ textAlign:"right", flexShrink:0 }}>
<div style={{ fontSize:13, fontWeight:800, color: open?"#7adf9a":"#1a7a45" }}>{fmt(revenu)}<span style={{ fontSize:10, fontWeight:500, color: open?"#7abf9a":"#8892a4" }}>/mois</span></div>
<span style={{ color: open?"#fff":"#8892a4", fontSize:18, display:"inline-block", transition:"transform 0.25s", transform: open?"rotate(180deg)":"none" }}>›</span>
</div>
</div>


  {open && (
    <div style={{ padding:"20px 22px" }}>
      {/* Contact */}
      <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:18 }}>
        {[["📞",bailleur.tel],["✉️",bailleur.email],["📍",bailleur.adresse],["🏦",bailleur.rib]].filter(([,v])=>v).map(([icon,val])=>(
          <div key={val} style={{ display:"flex", alignItems:"center", gap:7, background:"#f7f8fc", borderRadius:9, padding:"8px 12px", border:"1px solid #eef0f7", fontSize:12, color:"#1a2a4a", fontWeight:600 }}>
            <span>{icon}</span><span>{val}</span>
          </div>
        ))}
      </div>

      {/* Biens */}
      <div style={{ marginBottom:18 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
          <div style={{ fontSize:11, fontWeight:800, color:"#2a7a4a", letterSpacing:"0.1em", textTransform:"uppercase" }}>Biens immobiliers</div>
          <button onClick={()=>setShowBienForm(true)} style={{ ...S.btn(), fontSize:11, padding:"5px 12px" }}>+ Ajouter un bien</button>
        </div>
        {bailleur.biens.length===0 && <div style={{ padding:14, background:"#f7f8fc", borderRadius:10, textAlign:"center", color:"#aab2c4", fontSize:13 }}>Aucun bien enregistré</div>}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:10 }}>
          {bailleur.biens.map(b=>(
            <div key={b.id} style={{ background:"linear-gradient(135deg,#f0faf4,#e8f5ee)", borderRadius:12, padding:"14px 16px", border:"1px solid #c8e8d4" }}>
              <div style={{ fontSize:16, marginBottom:6 }}>🏗</div>
              <div style={{ fontWeight:800, color:"#1a3a2a", fontSize:13, marginBottom:4 }}>{b.nom}</div>
              <div style={{ fontSize:11, color:"#4a7a5a", fontWeight:600 }}>{b.type}</div>
              <div style={{ fontSize:11, color:"#6a9a7a", marginTop:4 }}>{b.surface}m² · {b.nb_niveaux} niveau{b.nb_niveaux>1?"x":""}</div>
              <div style={{ fontSize:11, color:"#8ab29a", marginTop:2 }}>{b.adresse}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Locataires liés */}
      {locsB.length>0 && (
        <div style={{ borderTop:"1px solid #eef0f7", paddingTop:14 }}>
          <div style={{ fontSize:11, fontWeight:800, color:"#2a7a4a", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:10 }}>Locataires associés</div>
          {locsB.map(l=>(
            <div key={l.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"9px 14px", borderRadius:9, background:"#f7f8fc", marginBottom:6, border:"1px solid #eef0f7" }}>
              <div>
                <div style={{ fontWeight:700, color:"#1a2a4a", fontSize:13 }}>{l.client}</div>
                <div style={{ fontSize:11, color:"#8892a4" }}>{l.niveau}</div>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <Badge statut={l.statut} />
                <div style={{ fontWeight:700, color:"#1a2a4a", fontSize:13 }}>{fmt(l.loyer_ttc)}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display:"flex", justifyContent:"flex-end", marginTop:12 }}>
        <button onClick={()=>onDelete(bailleur.id)} style={{ ...S.btn("danger"), fontSize:12, padding:"7px 14px" }}>🗑 Supprimer le bailleur</button>
      </div>
    </div>
  )}
  {showBienForm && <BienForm onClose={()=>setShowBienForm(false)} onSave={b=>onAddBien(bailleur.id,b)} />}
</div>


);
};

// ─── MAIN APP ────────────────────────────────────────────────────────────────

const NAV = [
{ id:"locataires", icon:"🏢", label:"Locataires" },
{ id:"bailleurs",  icon:"👤", label:"Bailleurs" },
{ id:"dashboard",  icon:"📊", label:"Tableau de bord" },
];

export default function App() {
const [locataires, setLocataires] = useState(LOCATAIRES_INIT);
const [bailleurs, setBailleurs]   = useState(BAILLEURS_INIT);
const [view, setView]             = useState("locataires");
const [search, setSearch]         = useState("");
const [filter, setFilter]         = useState("tous");
const [searchB, setSearchB]       = useState("");
const [docModal, setDocModal]     = useState(null);
const [showLocForm, setShowLocForm] = useState(false);
const [showBailForm, setShowBailForm] = useState(false);

const filteredLoc = useMemo(()=>locataires.filter(l=>{
const ms = l.client.toLowerCase().includes(search.toLowerCase())||l.niveau.toLowerCase().includes(search.toLowerCase());
const mf = filter==="tous"||l.statut===filter;
return ms&&mf;
}),[locataires,search,filter]);

const filteredBailleurs = useMemo(()=>bailleurs.filter(b=>
b.nom.toLowerCase().includes(searchB.toLowerCase())||
b.biens.some(bi=>bi.nom.toLowerCase().includes(searchB.toLowerCase()))
),[bailleurs,searchB]);

const totalRevenu = locataires.filter(l=>l.statut==="actif").reduce((s,l)=>s+l.loyer_ttc,0);

const addLocataire = (f) => setLocataires(p=>[...p,{...f,id:Date.now(),loyer_ht:Number(f.loyer_ht),tva:Number(f.tva),tom:Number(f.tom),loyer_ttc:Number(f.loyer_ttc),duree:Number(f.duree),bailleur_id:Number(f.bailleur_id)}]);
const delLocataire = (id) => setLocataires(p=>p.filter(l=>l.id!==id));
const addBailleur  = (f) => setBailleurs(p=>[...p,f]);
const delBailleur  = (id) => setBailleurs(p=>p.filter(b=>b.id!==id));
const addBienToBailleur = (bid, bien) => setBailleurs(p=>p.map(b=>b.id===bid?{...b,biens:[...b.biens,bien]}:b));

const handleDoc = (loc, bailleur, type, mois, annee) => setDocModal(generateDoc(loc,bailleur,type,mois,annee));

return (
<>
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
<style>{`*{box-sizing:border-box;margin:0;padding:0}body{font-family:'DM Sans',sans-serif;background:#f0f2f8}::-webkit-scrollbar{width:6px}::-webkit-scrollbar-thumb{background:#c5cce0;border-radius:3px}`}</style>


  <div style={{ display:"flex", minHeight:"100vh" }}>
    {/* SIDEBAR */}
    <div style={{ width:230, flexShrink:0, background:"linear-gradient(180deg,#0b1220 0%,#1a2a4a 100%)", display:"flex", flexDirection:"column", padding:"26px 18px", position:"sticky", top:0, height:"100vh" }}>
      <div style={{ marginBottom:36 }}>
        <div style={{ fontSize:26, fontWeight:800, color:"#fff", fontFamily:"'Syne',sans-serif", letterSpacing:"-0.5px" }}>immo</div>
        <div style={{ fontSize:10, color:"#4e6a94", marginTop:3, letterSpacing:"0.15em", textTransform:"uppercase" }}>Gestion immobilière</div>
      </div>
      {NAV.map(({id,icon,label})=>(
        <button key={id} onClick={()=>setView(id)} style={{ display:"flex", alignItems:"center", gap:10, padding:"11px 13px", borderRadius:10, marginBottom:5, border:"none", cursor:"pointer", background: view===id?"rgba(78,142,247,0.18)":"transparent", color: view===id?"#4e8ef7":"#7a9abf", fontWeight: view===id?700:500, fontSize:14, textAlign:"left", transition:"all 0.18s" }}>
          <span style={{ fontSize:17 }}>{icon}</span>{label}
        </button>
      ))}
      <div style={{ marginTop:"auto", paddingTop:16, borderTop:"1px solid rgba(255,255,255,0.07)" }}>
        <div style={{ fontSize:10, color:"#3a5070", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:6 }}>Version</div>
        <div style={{ fontSize:12, color:"#4e6a94", fontWeight:600 }}>immo v1.0</div>
      </div>
    </div>

    {/* MAIN */}
    <div style={{ flex:1, padding:"32px 36px", overflow:"auto" }}>

      {/* ── LOCATAIRES ── */}
      {view==="locataires" && (
        <div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:24, flexWrap:"wrap", gap:12 }}>
            <div>
              <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:28, fontWeight:800, color:"#1a2a4a", marginBottom:4 }}>Locataires</h1>
              <p style={{ color:"#8892a4" }}>{filteredLoc.length} résultat{filteredLoc.length!==1?"s":""}</p>
            </div>
            <button onClick={()=>setShowLocForm(true)} style={S.btn()}>+ Ajouter un locataire</button>
          </div>
          <div style={{ display:"flex", gap:10, marginBottom:20, flexWrap:"wrap" }}>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Rechercher..." style={{ ...S.input, flex:"1 1 200px", width:"auto", boxShadow:"0 2px 8px rgba(26,42,74,0.06)" }} />
            {["tous","actif","expiré"].map(f=>(
              <button key={f} onClick={()=>setFilter(f)} style={{ padding:"9px 16px", borderRadius:10, border:"1.5px solid", borderColor: filter===f?"#1a2a4a":"#dde1ee", background: filter===f?"#1a2a4a":"#fff", color: filter===f?"#fff":"#8892a4", fontWeight:700, fontSize:13, cursor:"pointer", textTransform:"capitalize" }}>{f}</button>
            ))}
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:11 }}>
            {filteredLoc.length===0
              ? <div style={{ textAlign:"center", padding:60, color:"#8892a4" }}><div style={{ fontSize:44, marginBottom:10 }}>🔍</div><div style={{ fontWeight:700 }}>Aucun résultat</div></div>
              : filteredLoc.map(l=><LocataireCard key={l.id} loc={l} bailleurs={bailleurs} onDoc={handleDoc} onDelete={delLocataire} />)
            }
          </div>
        </div>
      )}

      {/* ── BAILLEURS ── */}
      {view==="bailleurs" && (
        <div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:24, flexWrap:"wrap", gap:12 }}>
            <div>
              <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:28, fontWeight:800, color:"#1a2a4a", marginBottom:4 }}>Bailleurs</h1>
              <p style={{ color:"#8892a4" }}>{filteredBailleurs.length} bailleur{filteredBailleurs.length!==1?"s":""}</p>
            </div>
            <button onClick={()=>setShowBailForm(true)} style={S.btn()}>+ Ajouter un bailleur</button>
          </div>
          <input value={searchB} onChange={e=>setSearchB(e.target.value)} placeholder="🔍 Rechercher un bailleur ou un bien..." style={{ ...S.input, marginBottom:20, boxShadow:"0 2px 8px rgba(26,42,74,0.06)" }} />
          <div style={{ display:"flex", flexDirection:"column", gap:11 }}>
            {filteredBailleurs.length===0
              ? <div style={{ textAlign:"center", padding:60, color:"#8892a4" }}><div style={{ fontSize:44, marginBottom:10 }}>👤</div><div style={{ fontWeight:700 }}>Aucun bailleur</div></div>
              : filteredBailleurs.map(b=><BailleurCard key={b.id} bailleur={b} locataires={locataires} onAddBien={addBienToBailleur} onDelete={delBailleur} />)
            }
          </div>
        </div>
      )}

      {/* ── DASHBOARD ── */}
      {view==="dashboard" && (
        <div>
          <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:28, fontWeight:800, color:"#1a2a4a", marginBottom:6 }}>Tableau de bord</h1>
          <p style={{ color:"#8892a4", marginBottom:28 }}>Vue d'ensemble du portefeuille</p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))", gap:14, marginBottom:28 }}>
            <Stat label="Revenu mensuel TTC" value={fmt(totalRevenu)} accent />
            <Stat label="Locataires actifs" value={locataires.filter(l=>l.statut==="actif").length} sub={`/ ${locataires.length} total`} />
            <Stat label="Bailleurs" value={bailleurs.length} sub={`${bailleurs.reduce((s,b)=>s+b.biens.length,0)} biens`} />
            <Stat label="Baux expirés" value={locataires.filter(l=>l.statut==="expiré").length} />
          </div>

          {/* Répartition par bailleur */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>
            <div style={{ ...S.card, padding:22 }}>
              <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:15, color:"#1a2a4a", marginBottom:16 }}>Revenus par bailleur</div>
              {bailleurs.map(b=>{
                const rev = locataires.filter(l=>l.bailleur_id===b.id&&l.statut==="actif").reduce((s,l)=>s+l.loyer_ttc,0);
                const pct = totalRevenu>0?Math.round(rev/totalRevenu*100):0;
                return (
                  <div key={b.id} style={{ marginBottom:14 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                      <span style={{ fontSize:13, fontWeight:600, color:"#1a2a4a" }}>{b.nom.split(" ").slice(-2).join(" ")}</span>
                      <span style={{ fontSize:13, fontWeight:700, color:"#1a7a45" }}>{fmt(rev)}</span>
                    </div>
                    <div style={{ height:7, background:"#eef0f7", borderRadius:4, overflow:"hidden" }}>
                      <div style={{ height:"100%", width:`${pct}%`, background:"linear-gradient(90deg,#1a4a2e,#27ae60)", borderRadius:4 }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ ...S.card, padding:22 }}>
              <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:15, color:"#1a2a4a", marginBottom:16 }}>Loyers par locataire</div>
              {locataires.map(l=>{
                const total = locataires.reduce((s,x)=>s+x.loyer_ttc,0);
                const pct = total>0?Math.round(l.loyer_ttc/total*100):0;
                return (
                  <div key={l.id} style={{ marginBottom:12 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                      <span style={{ fontSize:12, fontWeight:600, color:"#1a2a4a", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", maxWidth:160 }}>{l.client}</span>
                      <span style={{ fontSize:12, fontWeight:700, color:"#1a2a4a", flexShrink:0, marginLeft:8 }}>{fmt(l.loyer_ttc)}</span>
                    </div>
                    <div style={{ height:6, background:"#eef0f7", borderRadius:3, overflow:"hidden" }}>
                      <div style={{ height:"100%", width:`${pct}%`, background: l.statut==="actif"?"linear-gradient(90deg,#1a2a4a,#4e8ef7)":"#dde1ee", borderRadius:3 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  </div>

  {docModal && <DocModal content={docModal} onClose={()=>setDocModal(null)} />}
  {showLocForm && <LocataireForm bailleurs={bailleurs} onClose={()=>setShowLocForm(false)} onSave={addLocataire} />}
  {showBailForm && <BailleurForm onClose={()=>setShowBailForm(false)} onSave={addBailleur} />}
</>


);
}
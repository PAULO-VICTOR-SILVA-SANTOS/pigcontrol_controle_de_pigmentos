import { useState, useMemo, useCallback, useEffect } from "react";

/* ─── Paleta escura original ─────────────────────────────────────────────── */
const S = {
  bg:          "#0d0e12",
  surface:     "#13151c",
  surface2:    "#1a1d27",
  border:      "#1e2130",
  text:        "#e8e3d5",
  muted:       "#666677",
  accent:      "#f0a500",
  accentLight: "rgba(240,165,0,0.13)",
  green:       "#3ecfb0",
  blue:        "#7e9ef0",
  red:         "#f06070",
};

const TAMANHOS = [
  { key: "xs", label: "240ml",      ml: 240  },
  { key: "p",  label: "450ml",      ml: 450  },
  { key: "m",  label: "900ml",      ml: 900  },
  { key: "g",  label: "Galao 3,6L", ml: 3600 },
];

const COR_CHIPS = [
  "#c0192b","#e05a00","#d4a800","#1a7a4a",
  "#1a4fa0","#7c3aed","#0891b2","#2a2521","#d6cfc4","#c8b99a",
];

/* ─── Dados iniciais ─────────────────────────────────────────────────────── */
const PIGMENTOS_INICIAIS = [
  { id: 1, nome: "Branco Puro",     codigo: "BRC-01", cor: "#d6cfc4", embalagens: [
    { tamanho: "xs", referencia: "BRC-240",  valorVenda: "22.00",  qtdEstoque: "6" },
    { tamanho: "p",  referencia: "BRC-450",  valorVenda: "38.90",  qtdEstoque: "5" },
    { tamanho: "m",  referencia: "BRC-900",  valorVenda: "72.00",  qtdEstoque: "3" },
    { tamanho: "g",  referencia: "BRC-3600", valorVenda: "245.00", qtdEstoque: "1" },
  ]},
  { id: 2, nome: "Preto Intenso",   codigo: "PRT-02", cor: "#2a2521", embalagens: [
    { tamanho: "p", referencia: "PRT-450", valorVenda: "34.50", qtdEstoque: "4" },
    { tamanho: "m", referencia: "PRT-900", valorVenda: "65.00", qtdEstoque: "2" },
  ]},
  { id: 3, nome: "Vermelho Carmim", codigo: "VRM-03", cor: "#c0192b", embalagens: [
    { tamanho: "p", referencia: "VRM-450",  valorVenda: "52.00",  qtdEstoque: "3" },
    { tamanho: "m", referencia: "VRM-900",  valorVenda: "98.00",  qtdEstoque: "2" },
    { tamanho: "g", referencia: "VRM-3600", valorVenda: "340.00", qtdEstoque: "0" },
  ]},
  { id: 4, nome: "Azul Cobalto",    codigo: "AZL-04", cor: "#1a4fa0", embalagens: [
    { tamanho: "m", referencia: "AZL-900",  valorVenda: "110.00", qtdEstoque: "2" },
    { tamanho: "g", referencia: "AZL-3600", valorVenda: "390.00", qtdEstoque: "1" },
  ]},
  { id: 5, nome: "Perola Fina",     codigo: "PRL-05", cor: "#c8b99a", embalagens: [
    { tamanho: "p", referencia: "PRL-450", valorVenda: "89.00",  qtdEstoque: "2" },
    { tamanho: "m", referencia: "PRL-900", valorVenda: "165.00", qtdEstoque: "1" },
  ]},
];

const AJUSTES_INICIAIS = [
  { id: 1, data: "2025-05-10", veiculo: "Honda Civic",    cor: "Prata Metalico",  colorista: "Carlos Silva", placa: "ABC-1234", pigmentosUsados: [{ pigmentoId: 1, ml: "25" }, { pigmentoId: 2, ml: "8"  }, { pigmentoId: 5, ml: "12" }] },
  { id: 2, data: "2025-05-11", veiculo: "Toyota Corolla", cor: "Branco Perolado", colorista: "Ana Paula",    placa: "DEF-5678", pigmentosUsados: [{ pigmentoId: 1, ml: "40" }, { pigmentoId: 5, ml: "15" }] },
  { id: 3, data: "2025-05-12", veiculo: "VW Gol",         cor: "Vermelho Vivo",   colorista: "Carlos Silva", placa: "GHI-9012", pigmentosUsados: [{ pigmentoId: 3, ml: "35" }, { pigmentoId: 1, ml: "10" }] },
  { id: 4, data: "2025-05-13", veiculo: "Ford Ranger",    cor: "Azul Oxford",     colorista: "Marcos Lima",  placa: "JKL-3456", pigmentosUsados: [{ pigmentoId: 4, ml: "50" }, { pigmentoId: 2, ml: "12" }] },
];

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const fmt   = (v) => Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const f4    = (v) => Number(v || 0).toFixed(4);
const fNum  = (s) => parseFloat(String(s || 0).replace(",", ".")) || 0;
const newId = (arr) => Math.max(0, ...arr.map((x) => x.id)) + 1;

function custoPorMl(pig) {
  if (!pig?.embalagens?.length) return 0;
  const custos = pig.embalagens
    .map((e) => { const t = TAMANHOS.find((x) => x.key === e.tamanho); const v = fNum(e.valorVenda); return t && v > 0 ? v / t.ml : Infinity; })
    .filter((c) => isFinite(c));
  return custos.length ? Math.min(...custos) : 0;
}

function calcCustoAjuste(ajuste, pigs) {
  return ajuste.pigmentosUsados.reduce((t, u) => {
    const pig = pigs.find((x) => x.id === u.pigmentoId);
    return t + (pig ? custoPorMl(pig) * fNum(u.ml) : 0);
  }, 0);
}

/* ─── Hook mobile ────────────────────────────────────────────────────────── */
function useIsMobile() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1024);
  useEffect(() => {
    const h = () => setW(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return w < 768;
}

/* ─── Estilos base ───────────────────────────────────────────────────────── */
const inp = { background: S.surface2, border: "1.5px solid " + S.border, borderRadius: 8, padding: "10px 13px", color: S.text, fontSize: 13, fontFamily: "inherit", outline: "none", width: "100%" };
const inpSm = { background: S.bg, border: "1.5px solid " + S.border, borderRadius: 6, padding: "7px 10px", fontSize: 12, fontFamily: "inherit", color: S.text, outline: "none", width: "100%" };
const lbl = { fontSize: 11, color: S.muted, letterSpacing: "1px", textTransform: "uppercase", fontWeight: 500, marginBottom: 5, display: "block" };
const pill = (bg, c) => ({ display: "inline-flex", alignItems: "center", padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 500, background: bg, color: c });
const btn  = (bg, c, ex) => Object.assign({ background: bg, color: c, border: "none", borderRadius: 8, cursor: "pointer", fontFamily: "inherit", fontSize: 13, fontWeight: 600, padding: "9px 16px", transition: "filter .15s" }, ex || {});


/* ═══════════════════════════════════════════════════════════════════════════
   Card de uma embalagem no modo edição de pigmento
   ══════════════════════════════════════════════════════════════════════════ */
function EmbCard({ emb, tamLabel, cpmEmb, onUpdate, onRemove }) {
  return (
    <div style={{ background: S.bg, borderRadius: 10, padding: "12px 14px", marginBottom: 10, border: "1px solid " + S.border }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, background: S.surface2, border: "1px solid " + S.border, borderRadius: 6, padding: "3px 10px", color: S.accent }}>{tamLabel}</span>
          {cpmEmb > 0 && <span style={{ fontSize: 11, color: S.muted }}>R$ {f4(cpmEmb)}/ml</span>}
        </div>
        <button onClick={onRemove} style={{ background: "rgba(240,96,112,0.15)", color: S.red, border: "none", borderRadius: 6, width: 28, height: 28, fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
        <div>
          <div style={{ ...lbl, marginBottom: 3 }}>Referencia</div>
          <input value={emb.referencia} onChange={(e) => onUpdate("referencia", e.target.value)} style={inpSm} placeholder="BRC-240" type="text" />
        </div>
        <div>
          <div style={{ ...lbl, marginBottom: 3 }}>Valor Venda (R$)</div>
          <input value={emb.valorVenda} onChange={(e) => onUpdate("valorVenda", e.target.value)} style={inpSm} placeholder="0.00" type="number" min="0" step="0.01" />
        </div>
        <div>
          <div style={{ ...lbl, marginBottom: 3 }}>Qtd. Estoque</div>
          <input value={emb.qtdEstoque} onChange={(e) => onUpdate("qtdEstoque", e.target.value)} style={inpSm} placeholder="0" type="number" min="0" />
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Card de pigmento com edição inline — estado de draft local
   ══════════════════════════════════════════════════════════════════════════ */
function PigmentoCard({ pig, ajustes, onSave, onDelete }) {
  const [editando,   setEditando]   = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [draft,      setDraft]      = useState(null);

  const totalMl = ajustes.reduce((s, a) => { const u = a.pigmentosUsados.find((x) => x.pigmentoId === pig.id); return s + fNum(u?.ml ?? 0); }, 0);
  const cpm     = custoPorMl(pig);
  const usos    = ajustes.filter((a) => a.pigmentosUsados.some((u) => u.pigmentoId === pig.id)).length;

  const iniciar  = () => { setDraft({ nome: pig.nome, codigo: pig.codigo, cor: pig.cor, embalagens: pig.embalagens.map((e) => ({ ...e })) }); setEditando(true); };
  const cancelar = () => { setDraft(null); setEditando(false); };
  const salvar   = () => { onSave({ ...pig, ...draft }); setDraft(null); setEditando(false); };

  const updateEmb = useCallback((idx, field, val) => {
    setDraft((d) => ({ ...d, embalagens: d.embalagens.map((e, i) => i === idx ? { ...e, [field]: val } : e) }));
  }, []);

  const addEmb    = (k)   => setDraft((d) => ({ ...d, embalagens: [...d.embalagens, { tamanho: k, referencia: "", valorVenda: "", qtdEstoque: "" }] }));
  const removeEmb = (idx) => setDraft((d) => ({ ...d, embalagens: d.embalagens.filter((_, i) => i !== idx) }));

  const corAtual      = editando ? draft?.cor        : pig.cor;
  const embsSrc       = editando ? draft?.embalagens : pig.embalagens;
  const tamDisp       = TAMANHOS.filter((t) => !(embsSrc || []).some((e) => e.tamanho === t.key));

  return (
    <div style={{ background: S.surface, border: "1px solid " + (editando ? S.accent : S.border), borderLeft: "4px solid " + corAtual, borderRadius: 12, padding: "18px 20px", boxShadow: editando ? "0 0 0 3px " + S.accentLight : "none", transition: "box-shadow .2s, border-color .2s" }}>

      {/* Cabeçalho */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: corAtual, border: "2px solid " + S.border, flexShrink: 0 }} />
          {editando && draft ? (
            <div style={{ display: "flex", gap: 8, flex: 1, flexWrap: "wrap" }}>
              <input value={draft.nome}   onChange={(e) => setDraft((d) => ({ ...d, nome: e.target.value }))}   style={{ ...inpSm, flex: "1 1 120px" }} placeholder="Nome" />
              <input value={draft.codigo} onChange={(e) => setDraft((d) => ({ ...d, codigo: e.target.value }))} style={{ ...inpSm, flex: "0 1 90px"  }} placeholder="Codigo" />
            </div>
          ) : (
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: S.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{pig.nome}</div>
              <div style={{ fontSize: 11, color: S.muted }}>{pig.codigo} · <span style={{ color: S.accent, fontWeight: 700 }}>R$ {f4(cpm)}/ml</span></div>
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0, marginLeft: 10 }}>
          {editando ? (
            <>
              <button onClick={salvar}   style={btn(S.accent, S.bg,      { fontSize: 12, padding: "6px 14px" })}>Salvar</button>
              <button onClick={cancelar} style={btn(S.surface2, S.muted, { fontSize: 12, padding: "6px 12px" })}>Cancelar</button>
            </>
          ) : (
            <>
              <button onClick={iniciar} style={btn(S.surface2, S.muted, { fontSize: 11, padding: "5px 12px" })}>✏️ Editar</button>
              {confirmDel ? (
                <>
                  <button onClick={() => onDelete(pig.id)}      style={btn("rgba(240,96,112,0.2)", S.red,  { fontSize: 11, padding: "5px 10px" })}>Confirmar</button>
                  <button onClick={() => setConfirmDel(false)} style={btn(S.surface2, S.muted,             { fontSize: 11, padding: "5px 8px"  })}>✕</button>
                </>
              ) : (
                <button onClick={() => setConfirmDel(true)} style={btn(S.accentLight, S.accent, { fontSize: 11, padding: "5px 10px" })}>🗑</button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Seletor de cor */}
      {editando && draft && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ ...lbl, marginBottom: 6 }}>Cor de identificacao</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {COR_CHIPS.map((c) => (
              <button key={c} onClick={() => setDraft((d) => ({ ...d, cor: c }))}
                style={{ width: 26, height: 26, borderRadius: 6, background: c, border: draft.cor === c ? "3px solid " + S.accent : "2px solid " + S.border, cursor: "pointer" }} />
            ))}
          </div>
        </div>
      )}

      {/* Stats leitura */}
      {!editando && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
          {[
            { label: "Gasto Total",   value: fmt(totalMl * cpm),        color: S.accent },
            { label: "ml Consumidos", value: totalMl.toFixed(1) + " ml", color: S.blue   },
            { label: "Usos",          value: usos + "x",                 color: S.green  },
          ].map((s) => (
            <div key={s.label} style={{ background: S.bg, borderRadius: 8, padding: "10px 10px 8px" }}>
              <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 13, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 10, color: S.muted, marginTop: 3, textTransform: "uppercase", letterSpacing: .4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Embalagens */}
      <div style={{ borderTop: "1px solid " + S.border, paddingTop: 12 }}>
        <div style={{ ...lbl, marginBottom: 10 }}>{editando ? "Embalagens — edite, adicione ou remova" : "Embalagens Cadastradas"}</div>

        {!editando && embsSrc.length === 0 && <div style={{ fontSize: 12, color: S.muted, fontStyle: "italic" }}>Nenhuma embalagem</div>}

        {!editando && embsSrc.map((emb, i) => {
          const t = TAMANHOS.find((x) => x.key === emb.tamanho);
          const c = fNum(emb.valorVenda) > 0 && t ? fNum(emb.valorVenda) / t.ml : 0;
          return (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: S.bg, borderRadius: 8, padding: "8px 12px", fontSize: 12, marginBottom: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontWeight: 700, color: S.accent, minWidth: 82 }}>{t?.label}</span>
                <span style={{ color: S.muted }}>{emb.referencia || "—"}</span>
              </div>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 700, color: S.text }}>{fmt(fNum(emb.valorVenda))}</div>
                  <div style={{ fontSize: 10, color: S.muted }}>R$ {f4(c)}/ml</div>
                </div>
                <span style={pill(fNum(emb.qtdEstoque) > 0 ? "rgba(62,207,176,0.15)" : S.accentLight, fNum(emb.qtdEstoque) > 0 ? S.green : S.accent)}>
                  {fNum(emb.qtdEstoque) > 0 ? emb.qtdEstoque + " un." : "Sem estoque"}
                </span>
              </div>
            </div>
          );
        })}

        {editando && draft?.embalagens.map((emb, i) => {
          const t = TAMANHOS.find((x) => x.key === emb.tamanho);
          const c = fNum(emb.valorVenda) > 0 && t ? fNum(emb.valorVenda) / t.ml : 0;
          return <EmbCard key={emb.tamanho + i} emb={emb} tamLabel={t?.label} cpmEmb={c} onUpdate={(f, v) => updateEmb(i, f, v)} onRemove={() => removeEmb(i)} />;
        })}

        {editando && tamDisp.length > 0 && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
            {tamDisp.map((t) => (
              <button key={t.key} onClick={() => addEmb(t.key)}
                style={{ background: S.surface2, border: "1.5px dashed " + S.border, borderRadius: 8, padding: "8px 14px", fontSize: 12, color: S.muted, cursor: "pointer", fontFamily: "inherit" }}>
                + {t.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Formulário de novo ajuste — todos os campos com estado controlado
   ══════════════════════════════════════════════════════════════════════════ */
function FormAjuste({ pigmentos, onSalvar, onCancelar, isMobile }) {
  const hoje = new Date().toISOString().split("T")[0];

  const [veiculo,   setVeiculo]   = useState("");
  const [cor,       setCor]       = useState("");
  const [placa,     setPlaca]     = useState("");
  const [colorista, setColorista] = useState("");
  const [data,      setData]      = useState(hoje);
  const [lista,     setLista]     = useState([]);
  const [pigSel,    setPigSel]    = useState("");
  const [mlSel,     setMlSel]     = useState("");
  const [erroAdd,   setErroAdd]   = useState("");
  const [erroSalvar,setErroSalvar]= useState("");

  const pigSelecionado = pigmentos.find((p) => p.id === parseInt(pigSel));

  const custoTotal = lista.reduce((s, u) => {
    const pig = pigmentos.find((x) => x.id === u.pigmentoId);
    return s + (pig ? custoPorMl(pig) * fNum(u.ml) : 0);
  }, 0);

  const adicionarPig = () => {
    setErroAdd("");
    const id  = parseInt(pigSel);
    const qty = parseFloat(mlSel);
    if (!id)        { setErroAdd("Selecione um pigmento na lista."); return; }
    if (!(qty > 0)) { setErroAdd("Informe a quantidade em ml (ex: 25)."); return; }
    setLista((prev) =>
      prev.some((x) => x.pigmentoId === id)
        ? prev.map((x) => x.pigmentoId === id ? { ...x, ml: String(qty) } : x)
        : [...prev, { pigmentoId: id, ml: String(qty) }]
    );
    setPigSel("");
    setMlSel("");
  };

  const removerPig = (id) => setLista((prev) => prev.filter((x) => x.pigmentoId !== id));
  const updateMl   = (id, v) => setLista((prev) => prev.map((x) => x.pigmentoId === id ? { ...x, ml: v } : x));

  const salvar = () => {
    setErroSalvar("");
    if (!veiculo.trim())    { setErroSalvar("Preencha o campo Veículo."); return; }
    if (!colorista.trim())  { setErroSalvar("Preencha o campo Colorista."); return; }
    if (lista.length === 0) { setErroSalvar("Adicione pelo menos um pigmento ao ajuste."); return; }
    onSalvar({ veiculo, cor, placa, colorista, data, pigmentosUsados: lista });
  };

  const erroStyle = { marginTop: 8, padding: "8px 12px", background: "rgba(240,96,112,0.15)", border: "1px solid rgba(240,96,112,0.4)", borderRadius: 8, fontSize: 12, color: S.red };

  return (
    <div>
      {/* Campos do ajuste */}
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <div style={{ gridColumn: isMobile ? undefined : "1 / -1" }}>
          <label style={lbl}>Veículo (Modelo) *</label>
          <input value={veiculo} onChange={(e) => setVeiculo(e.target.value)} style={inp} placeholder="Ex: Honda Civic" />
        </div>
        <div>
          <label style={lbl}>Cor da Tonalidade</label>
          <input value={cor} onChange={(e) => setCor(e.target.value)} style={inp} placeholder="Ex: Prata Metálico" />
        </div>
        <div>
          <label style={lbl}>Placa</label>
          <input value={placa} onChange={(e) => setPlaca(e.target.value)} style={inp} placeholder="ABC-1234" />
        </div>
        <div>
          <label style={lbl}>Colorista *</label>
          <input value={colorista} onChange={(e) => setColorista(e.target.value)} style={inp} placeholder="Nome do colorista" />
        </div>
        <div>
          <label style={lbl}>Data</label>
          <input value={data} onChange={(e) => setData(e.target.value)} style={inp} type="date" />
        </div>
      </div>

      {/* Seletor pigmento + ml */}
      <div style={{ borderTop: "1px solid " + S.border, paddingTop: 14, marginBottom: 6 }}>
        <label style={lbl}>Adicionar Pigmento (em ml)</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "stretch" }}>
          <select
            value={pigSel}
            onChange={(e) => { setPigSel(e.target.value); setErroAdd(""); }}
            style={{ ...inp, flex: "1 1 180px", background: S.surface2, color: S.text }}
          >
            <option value="">— Selecionar pigmento —</option>
            {pigmentos.map((p) => {
              const c = custoPorMl(p);
              return (
                <option key={p.id} value={String(p.id)}>
                  {p.nome}{c > 0 ? "  R$ " + f4(c) + "/ml" : "  (sem preco)"}
                </option>
              );
            })}
          </select>
          <input
            value={mlSel}
            onChange={(e) => { setMlSel(e.target.value); setErroAdd(""); }}
            style={{ ...inp, width: 80, flex: "0 0 80px" }}
            type="number"
            placeholder="ml"
            min="0.1"
            step="0.5"
          />
          <button
            type="button"
            onClick={adicionarPig}
            style={{ ...btn(S.accent, S.bg, { fontSize: 20, fontWeight: 900, padding: "0 20px", height: 44, borderRadius: 8, lineHeight: 1 }) }}
          >+</button>
        </div>

        {erroAdd && <div style={erroStyle}>⚠ {erroAdd}</div>}

        {pigSelecionado && fNum(mlSel) > 0 && (
          <div style={{ marginTop: 8, padding: "8px 12px", background: S.accentLight, borderRadius: 8, fontSize: 12, color: S.accent, display: "flex", justifyContent: "space-between" }}>
            <span>Custo estimado · {mlSel} ml de {pigSelecionado.nome}</span>
            <strong>{fmt(custoPorMl(pigSelecionado) * fNum(mlSel))}</strong>
          </div>
        )}
      </div>

      {/* Lista pigmentos adicionados */}
      {lista.length > 0 && (
        <div style={{ background: S.surface2, borderRadius: 12, padding: 14, marginBottom: 16, marginTop: 14 }}>
          <div style={{ ...lbl, marginBottom: 10 }}>Pigmentos no ajuste</div>
          {lista.map((u) => {
            const pig   = pigmentos.find((p) => p.id === u.pigmentoId);
            const cpm   = pig ? custoPorMl(pig) : 0;
            const custo = cpm * fNum(u.ml);
            return (
              <div key={u.pigmentoId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: "1px solid " + S.border }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: pig?.cor || "#888", flexShrink: 0 }} />
                  <span style={{ fontWeight: 600, fontSize: 13, color: S.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{pig?.nome || "?"}</span>
                  <span style={{ color: S.muted, fontSize: 11, flexShrink: 0 }}>R$ {f4(cpm)}/ml</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0, marginLeft: 8 }}>
                  <input value={u.ml} onChange={(e) => updateMl(u.pigmentoId, e.target.value)}
                    style={{ ...inpSm, width: 68, textAlign: "right" }} type="number" min="0" step="0.5" />
                  <span style={{ fontSize: 11, color: S.muted }}>ml</span>
                  <span style={{ fontWeight: 700, color: S.accent, fontSize: 13, minWidth: 68, textAlign: "right" }}>{fmt(custo)}</span>
                  <button type="button" onClick={() => removerPig(u.pigmentoId)}
                    style={{ background: "none", border: "none", color: S.muted, fontSize: 20, cursor: "pointer", lineHeight: 1, padding: "0 2px" }}>×</button>
                </div>
              </div>
            );
          })}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, marginTop: 4 }}>
            <div>
              <div style={{ fontSize: 10, color: S.muted, textTransform: "uppercase", letterSpacing: .5 }}>Custo Total</div>
              <div style={{ fontSize: 11, color: S.muted, marginTop: 2 }}>{lista.reduce((s, u) => s + fNum(u.ml), 0).toFixed(1)} ml utilizados</div>
            </div>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 24, color: S.accent }}>{fmt(custoTotal)}</div>
          </div>
        </div>
      )}

      {lista.length === 0 && (
        <div style={{ textAlign: "center", padding: "14px 0", color: S.muted, fontSize: 13, marginTop: 8 }}>
          Selecione um pigmento, informe os ml e clique em <strong style={{ color: S.accent }}>+</strong>
        </div>
      )}

      {erroSalvar && <div style={{ ...erroStyle, marginBottom: 12 }}>⚠ {erroSalvar}</div>}

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
        <button type="button" onClick={onCancelar} style={btn(S.surface2, S.muted, {})}>Cancelar</button>
        <button type="button" onClick={salvar}     style={btn(S.accent, S.bg, { fontWeight: 700 })}>Salvar Ajuste</button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Formulário de novo pigmento — componente isolado com estado próprio
   ══════════════════════════════════════════════════════════════════════════ */
function FormNovoPig({ onCadastrar, onCancelar, isMobile }) {
  const [nome,       setNome]       = useState("");
  const [codigo,     setCodigo]     = useState("");
  const [cor,        setCor]        = useState("#c0192b");
  const [embalagens, setEmbalagens] = useState([]);
  const [erro,       setErro]       = useState("");

  const tamDisp = TAMANHOS.filter((t) => !embalagens.some((e) => e.tamanho === t.key));

  const addEmb    = (k)            => setEmbalagens((prev) => [...prev, { tamanho: k, referencia: "", valorVenda: "", qtdEstoque: "" }]);
  const removeEmb = (idx)          => setEmbalagens((prev) => prev.filter((_, i) => i !== idx));
  const updateEmb = (idx, f, val)  => setEmbalagens((prev) => prev.map((e, i) => i === idx ? { ...e, [f]: val } : e));

  const salvar = () => {
    setErro("");
    if (!nome.trim())   { setErro("Preencha o Nome do pigmento."); return; }
    if (!codigo.trim()) { setErro("Preencha o Código do pigmento."); return; }
    onCadastrar({ nome: nome.trim(), codigo: codigo.trim(), cor, embalagens });
  };

  const erroStyle = { marginBottom: 12, padding: "8px 12px", background: "rgba(240,96,112,0.15)", border: "1px solid rgba(240,96,112,0.4)", borderRadius: 8, fontSize: 12, color: S.red };

  return (
    <div className="fu" style={{ background: S.surface, border: "2px dashed " + S.accent, borderRadius: 14, padding: "20px", marginBottom: 20 }}>
      <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 15, color: S.accent, marginBottom: 16 }}>Novo Pigmento</div>

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 12, marginBottom: 14 }}>
        <div>
          <label style={lbl}>Nome *</label>
          <input value={nome} onChange={(e) => { setNome(e.target.value); setErro(""); }} style={inp} placeholder="Ex: Azul Cobalto" />
        </div>
        <div>
          <label style={lbl}>Código *</label>
          <input value={codigo} onChange={(e) => { setCodigo(e.target.value); setErro(""); }} style={inp} placeholder="Ex: AZL-04" />
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={lbl}>Cor de identificação</label>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
          {COR_CHIPS.map((c) => (
            <button key={c} type="button" onClick={() => setCor(c)}
              style={{ width: 28, height: 28, borderRadius: 6, background: c, border: cor === c ? "3px solid " + S.accent : "2px solid " + S.border, cursor: "pointer" }} />
          ))}
        </div>
      </div>

      <div style={{ borderTop: "1px solid " + S.border, paddingTop: 14, marginBottom: 14 }}>
        <div style={{ ...lbl, marginBottom: 10 }}>Embalagens (opcional)</div>
        {embalagens.map((emb, i) => {
          const t = TAMANHOS.find((x) => x.key === emb.tamanho);
          const c = fNum(emb.valorVenda) > 0 && t ? fNum(emb.valorVenda) / t.ml : 0;
          return (
            <EmbCard key={emb.tamanho + i} emb={emb} tamLabel={t?.label} cpmEmb={c}
              onUpdate={(f, v) => updateEmb(i, f, v)}
              onRemove={() => removeEmb(i)} />
          );
        })}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {tamDisp.map((t) => (
            <button key={t.key} type="button" onClick={() => addEmb(t.key)}
              style={{ background: S.surface2, border: "1.5px dashed " + S.border, borderRadius: 8, padding: "8px 14px", fontSize: 12, color: S.muted, cursor: "pointer", fontFamily: "inherit" }}>
              + {t.label}
            </button>
          ))}
        </div>
      </div>

      {erro && <div style={erroStyle}>⚠ {erro}</div>}

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancelar} style={btn(S.surface2, S.muted, {})}>Cancelar</button>
        <button type="button" onClick={salvar}     style={btn(S.accent,   S.bg,    { fontWeight: 700 })}>Cadastrar Pigmento</button>
      </div>
    </div>
  );
}


function Modal({ children, maxW = 520, onClose, isMobile }) {
  return (
    <div onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.78)", backdropFilter: "blur(4px)", display: "flex", alignItems: isMobile ? "flex-end" : "center", justifyContent: "center", zIndex: 300, padding: isMobile ? 0 : 20 }}>
      <div style={{ background: S.surface, borderRadius: isMobile ? "16px 16px 0 0" : 14, border: "1px solid " + S.border, width: "100%", maxWidth: maxW, maxHeight: isMobile ? "95vh" : "90vh", overflow: "auto" }}>
        {children}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Editar ajuste existente — igual ao FormAjuste mas pré-preenchido
   ══════════════════════════════════════════════════════════════════════════ */
function EditarAjuste({ ajuste, pigmentos, onSalvar, onCancelar, isMobile }) {
  const [veiculo,    setVeiculo]   = useState(ajuste.veiculo   || "");
  const [cor,        setCor]       = useState(ajuste.cor        || "");
  const [placa,      setPlaca]     = useState(ajuste.placa      || "");
  const [colorista,  setColorista] = useState(ajuste.colorista  || "");
  const [data,       setData]      = useState(ajuste.data       || "");
  const [lista,      setLista]     = useState(ajuste.pigmentosUsados.map((u) => ({ ...u, ml: String(u.ml) })));
  const [pigSel,     setPigSel]    = useState("");
  const [mlSel,      setMlSel]     = useState("");
  const [erroAdd,    setErroAdd]   = useState("");
  const [erroSalvar, setErroSalvar]= useState("");

  const pigSelecionado = pigmentos.find((p) => p.id === parseInt(pigSel));

  const custoTotal = lista.reduce((s, u) => {
    const pig = pigmentos.find((x) => x.id === u.pigmentoId);
    return s + (pig ? custoPorMl(pig) * fNum(u.ml) : 0);
  }, 0);

  const adicionarPig = () => {
    setErroAdd("");
    const id  = parseInt(pigSel);
    const qty = parseFloat(mlSel);
    if (!id)        { setErroAdd("Selecione um pigmento na lista."); return; }
    if (!(qty > 0)) { setErroAdd("Informe a quantidade em ml (ex: 25)."); return; }
    setLista((prev) =>
      prev.some((x) => x.pigmentoId === id)
        ? prev.map((x) => x.pigmentoId === id ? { ...x, ml: String(qty) } : x)
        : [...prev, { pigmentoId: id, ml: String(qty) }]
    );
    setPigSel(""); setMlSel("");
  };

  const removerPig = (id) => setLista((prev) => prev.filter((x) => x.pigmentoId !== id));
  const updateMl   = (id, v) => setLista((prev) => prev.map((x) => x.pigmentoId === id ? { ...x, ml: v } : x));

  const salvar = () => {
    setErroSalvar("");
    if (!veiculo.trim())    { setErroSalvar("Preencha o campo Veículo."); return; }
    if (!colorista.trim())  { setErroSalvar("Preencha o campo Colorista."); return; }
    if (lista.length === 0) { setErroSalvar("Adicione pelo menos um pigmento."); return; }
    onSalvar({ ...ajuste, veiculo, cor, placa, colorista, data, pigmentosUsados: lista });
  };

  const erroStyle = { marginTop: 8, padding: "8px 12px", background: "rgba(240,96,112,0.15)", border: "1px solid rgba(240,96,112,0.4)", borderRadius: 8, fontSize: 12, color: S.red };

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <div style={{ gridColumn: isMobile ? undefined : "1 / -1" }}>
          <label style={lbl}>Veículo *</label>
          <input value={veiculo} onChange={(e) => setVeiculo(e.target.value)} style={inp} placeholder="Ex: Honda Civic" />
        </div>
        <div>
          <label style={lbl}>Cor da Tonalidade</label>
          <input value={cor} onChange={(e) => setCor(e.target.value)} style={inp} placeholder="Ex: Prata Metálico" />
        </div>
        <div>
          <label style={lbl}>Placa</label>
          <input value={placa} onChange={(e) => setPlaca(e.target.value)} style={inp} placeholder="ABC-1234" />
        </div>
        <div>
          <label style={lbl}>Colorista *</label>
          <input value={colorista} onChange={(e) => setColorista(e.target.value)} style={inp} placeholder="Nome do colorista" />
        </div>
        <div>
          <label style={lbl}>Data</label>
          <input value={data} onChange={(e) => setData(e.target.value)} style={inp} type="date" />
        </div>
      </div>

      {/* Adicionar pigmento */}
      <div style={{ borderTop: "1px solid " + S.border, paddingTop: 14, marginBottom: 6 }}>
        <label style={lbl}>Adicionar / Atualizar Pigmento (ml)</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "stretch" }}>
          <select value={pigSel} onChange={(e) => { setPigSel(e.target.value); setErroAdd(""); }}
            style={{ ...inp, flex: "1 1 180px", background: S.surface2, color: S.text }}>
            <option value="">— Selecionar pigmento —</option>
            {pigmentos.map((p) => {
              const c = custoPorMl(p);
              return <option key={p.id} value={String(p.id)}>{p.nome}{c > 0 ? "  R$ " + f4(c) + "/ml" : "  (sem preco)"}</option>;
            })}
          </select>
          <input value={mlSel} onChange={(e) => { setMlSel(e.target.value); setErroAdd(""); }}
            style={{ ...inp, width: 80, flex: "0 0 80px" }} type="number" placeholder="ml" min="0.1" step="0.5" />
          <button type="button" onClick={adicionarPig}
            style={{ ...btn(S.accent, S.bg, { fontSize: 20, fontWeight: 900, padding: "0 20px", height: 44, borderRadius: 8, lineHeight: 1 }) }}>+</button>
        </div>
        {erroAdd && <div style={erroStyle}>⚠ {erroAdd}</div>}
        {pigSelecionado && fNum(mlSel) > 0 && (
          <div style={{ marginTop: 8, padding: "8px 12px", background: S.accentLight, borderRadius: 8, fontSize: 12, color: S.accent, display: "flex", justifyContent: "space-between" }}>
            <span>Custo estimado · {mlSel} ml de {pigSelecionado.nome}</span>
            <strong>{fmt(custoPorMl(pigSelecionado) * fNum(mlSel))}</strong>
          </div>
        )}
      </div>

      {/* Lista pigmentos */}
      {lista.length > 0 && (
        <div style={{ background: S.surface2, borderRadius: 12, padding: 14, marginBottom: 14, marginTop: 14 }}>
          <div style={{ ...lbl, marginBottom: 10 }}>Pigmentos no ajuste</div>
          {lista.map((u) => {
            const pig   = pigmentos.find((p) => p.id === u.pigmentoId);
            const cpm   = pig ? custoPorMl(pig) : 0;
            const custo = cpm * fNum(u.ml);
            return (
              <div key={u.pigmentoId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: "1px solid " + S.border }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: pig?.cor || "#888", flexShrink: 0 }} />
                  <span style={{ fontWeight: 600, fontSize: 13, color: S.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{pig?.nome || "Removido"}</span>
                  <span style={{ color: S.muted, fontSize: 11, flexShrink: 0 }}>R$ {f4(cpm)}/ml</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0, marginLeft: 8 }}>
                  <input value={u.ml} onChange={(e) => updateMl(u.pigmentoId, e.target.value)}
                    style={{ ...inpSm, width: 68, textAlign: "right" }} type="number" min="0" step="0.5" />
                  <span style={{ fontSize: 11, color: S.muted }}>ml</span>
                  <span style={{ fontWeight: 700, color: S.accent, fontSize: 13, minWidth: 68, textAlign: "right" }}>{fmt(custo)}</span>
                  <button type="button" onClick={() => removerPig(u.pigmentoId)}
                    style={{ background: "none", border: "none", color: S.muted, fontSize: 20, cursor: "pointer", lineHeight: 1, padding: "0 2px" }}>×</button>
                </div>
              </div>
            );
          })}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, marginTop: 4 }}>
            <div>
              <div style={{ fontSize: 10, color: S.muted, textTransform: "uppercase", letterSpacing: .5 }}>Custo Total</div>
              <div style={{ fontSize: 11, color: S.muted, marginTop: 2 }}>{lista.reduce((s, u) => s + fNum(u.ml), 0).toFixed(1)} ml utilizados</div>
            </div>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 24, color: S.accent }}>{fmt(custoTotal)}</div>
          </div>
        </div>
      )}

      {erroSalvar && <div style={{ ...erroStyle, marginBottom: 12 }}>⚠ {erroSalvar}</div>}

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
        <button type="button" onClick={onCancelar} style={btn(S.surface2, S.muted, {})}>Cancelar</button>
        <button type="button" onClick={salvar} style={btn(S.accent, S.bg, { fontWeight: 700 })}>Salvar Alterações</button>
      </div>
    </div>
  );
}


/* ═══════════════════════════════════════════════════════════════════════════
   Hook: salva e carrega estado do localStorage automaticamente
   ══════════════════════════════════════════════════════════════════════════ */
function useLocalStorage(key, valorInicial) {
  const [estado, setEstado] = useState(() => {
    try {
      const salvo = localStorage.getItem(key);
      return salvo ? JSON.parse(salvo) : valorInicial;
    } catch {
      return valorInicial;
    }
  });

  const setESalvar = useCallback((novoValor) => {
    setEstado((prev) => {
      const valor = typeof novoValor === "function" ? novoValor(prev) : novoValor;
      try { localStorage.setItem(key, JSON.stringify(valor)); } catch {}
      return valor;
    });
  }, [key]);

  return [estado, setESalvar];
}

export default function App() {
  const [aba,           setAba]          = useState("dashboard");
  const [pigmentos,     setPigmentos]    = useLocalStorage("pigcontrol_pigmentos", PIGMENTOS_INICIAIS);
  const [ajustes,       setAjustes]      = useLocalStorage("pigcontrol_ajustes",   AJUSTES_INICIAIS);
  const [modalAjuste,   setModalAjuste]  = useState(false);
  const [detalheId,     setDetalheId]    = useState(null);
  const [editandoId,    setEditandoId]   = useState(null);
  const [criandoPig,    setCriandoPig]   = useState(false);
  const [confirmLimpar, setConfirmLimpar]= useState(false);

  const isMobile = useIsMobile();
  const detalhe  = ajustes.find((a) => a.id === detalheId);

  const stats = useMemo(() => {
    const totalGasto = ajustes.reduce((s, a) => s + calcCustoAjuste(a, pigmentos), 0);
    const mediaCusto = ajustes.length ? totalGasto / ajustes.length : 0;
    const pigData = pigmentos.map((pig) => {
      const totalMl = ajustes.reduce((s, a) => { const u = a.pigmentosUsados.find((x) => x.pigmentoId === pig.id); return s + fNum(u?.ml ?? 0); }, 0);
      return { ...pig, totalMl, totalCusto: totalMl * custoPorMl(pig) };
    }).sort((a, b) => b.totalCusto - a.totalCusto);
    return { totalGasto, mediaCusto, totalAjustes: ajustes.length, pigData };
  }, [ajustes, pigmentos]);

  /* handlers */
  const salvarPig      = (p)  => setPigmentos((prev) => prev.map((x) => x.id === p.id ? p : x));
  const excluirPig     = (id) => setPigmentos((prev) => prev.filter((x) => x.id !== id));
  const salvarAjuste   = (d)  => { setAjustes((prev) => [...prev, { ...d, id: newId(prev) }]); setModalAjuste(false); };
  const atualizarAjuste = (d) => { setAjustes((prev) => prev.map((a) => a.id === d.id ? d : a)); setEditandoId(null); setDetalheId(null); };
  const excluirAjuste  = (id) => { setAjustes((prev) => prev.filter((a) => a.id !== id)); if (detalheId === id) setDetalheId(null); };
  const limparTudo     = ()   => { setAjustes([]); setConfirmLimpar(false); setDetalheId(null); };

  const navItems = [
    { id: "dashboard", label: "Dashboard" },
    { id: "ajustes",   label: "Ajustes"   },
    { id: "pigmentos", label: "Pigmentos" },
  ];

  /* ── CSS global ── */
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;600&family=Space+Grotesk:wght@400;600;700;800&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    ::-webkit-scrollbar { width: 4px; height: 4px; }
    ::-webkit-scrollbar-thumb { background: #2a2d3a; border-radius: 99px; }
    @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
    .fu  { animation: fadeUp .28s ease both; }
    .d1  { animation-delay:.05s } .d2 { animation-delay:.1s }
    .hov:hover   { background: ${S.surface2} !important; }
    .hov-c { transition: box-shadow .18s, transform .18s; }
    .hov-c:hover { box-shadow: 0 6px 24px rgba(0,0,0,.5); transform: translateY(-2px); }
    button { cursor: pointer; font-family: inherit; }
    button:not([type]) { -webkit-appearance: button; }
    input:focus, select:focus { border-color: ${S.accent} !important; outline: none; }
    select option { background: ${S.surface2}; color: ${S.text}; }
    input[type=number]::-webkit-inner-spin-button { opacity:1; }
  `;

  return (
    <div style={{ fontFamily: "'IBM Plex Mono',monospace", background: S.bg, minHeight: "100vh", color: S.text, display: "flex" }}>
      <style>{css}</style>

      {/* ── SIDEBAR desktop ── */}
      {!isMobile && (
        <div style={{ width: 220, background: "#080a0f", minHeight: "100vh", position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 50, display: "flex", flexDirection: "column", borderRight: "1px solid " + S.border }}>
          <div style={{ padding: "24px 20px 18px", borderBottom: "1px solid rgba(255,255,255,.06)", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, background: S.accent, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🎨</div>
            <div>
              <div style={{ color: S.accent, fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 14, letterSpacing: 1.5, textTransform: "uppercase" }}>PigControl</div>
              <div style={{ color: "rgba(255,255,255,.25)", fontSize: 10, letterSpacing: 1 }}>TINTAS AUTO</div>
            </div>
          </div>
          <nav style={{ flex: 1, paddingTop: 12 }}>
            {navItems.map(({ id, label }) => (
              <div key={id} onClick={() => setAba(id)}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 20px", cursor: "pointer", color: aba === id ? "#fff" : "rgba(255,255,255,.35)", fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", borderLeft: "3px solid " + (aba === id ? S.accent : "transparent"), background: aba === id ? "rgba(240,165,0,0.08)" : "transparent", transition: "all .15s" }}>
                {label}
              </div>
            ))}
          </nav>
          <div style={{ padding: "14px 20px", borderTop: "1px solid rgba(255,255,255,.06)", fontSize: 10, color: "rgba(255,255,255,.15)", letterSpacing: 1 }}>
            v3.1 · {new Date().toLocaleDateString("pt-BR")}
          </div>
        </div>
      )}

      {/* ── TOPBAR mobile ── */}
      {isMobile && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, background: "#080a0f", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid " + S.border }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 30, height: 30, background: S.accent, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>🎨</div>
            <div style={{ color: S.accent, fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 15, letterSpacing: 1 }}>PigControl</div>
          </div>
          <div style={{ color: "rgba(255,255,255,.4)", fontSize: 11, letterSpacing: 1 }}>{navItems.find((n) => n.id === aba)?.label}</div>
        </div>
      )}

      {/* ── CONTEÚDO ── */}
      <div style={{ marginLeft: isMobile ? 0 : 220, flex: 1, paddingTop: isMobile ? 58 : 0, paddingBottom: isMobile ? 72 : 0 }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", padding: isMobile ? "20px 14px" : "32px 28px" }}>

          {/* ════ DASHBOARD ════ */}
          {aba === "dashboard" && (
            <div>
              <div className="fu" style={{ marginBottom: 24 }}>
                <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: isMobile ? 22 : 28, letterSpacing: -1 }}>Visao Geral</div>
                <div style={{ color: S.muted, fontSize: 13, marginTop: 4 }}>Custo calculado por ml consumido por embalagem</div>
              </div>

              {/* KPIs */}
              <div className="fu d1" style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4,1fr)", gap: 12, marginBottom: 18 }}>
                {[
                  { label: "Total Gasto", value: fmt(stats.totalGasto),  accent: S.accent, icon: "💰" },
                  { label: "Ajustes",     value: stats.totalAjustes,      accent: S.blue,   icon: "🔧" },
                  { label: "Custo Medio", value: fmt(stats.mediaCusto),  accent: S.green,  icon: "📊" },
                  { label: "Pigmentos",   value: pigmentos.length,        accent: "#7e9ef0", icon: "🎨" },
                ].map((k, i) => (
                  <div key={i} style={{ background: S.surface, border: "1px solid " + S.border, borderTop: "3px solid " + k.accent, borderRadius: 12, padding: "16px 16px 14px" }}>
                    <div style={{ fontSize: 20, marginBottom: 8 }}>{k.icon}</div>
                    <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: isMobile ? 17 : 21, color: k.accent, lineHeight: 1 }}>{k.value}</div>
                    <div style={{ fontSize: 10, color: S.muted, marginTop: 5, letterSpacing: .8, textTransform: "uppercase" }}>{k.label}</div>
                  </div>
                ))}
              </div>

              <div className="fu d2" style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "3fr 2fr", gap: 16 }}>
                {/* Últimos ajustes */}
                <div style={{ background: S.surface, border: "1px solid " + S.border, borderRadius: 14, overflow: "hidden" }}>
                  <div style={{ padding: "16px 20px 12px", borderBottom: "1px solid " + S.border, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 15 }}>Ultimos Ajustes</div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => setAba("ajustes")} style={btn(S.surface2, S.muted, { fontSize: 11, padding: "5px 12px", borderRadius: 99 })}>Ver todos</button>
                      {ajustes.length > 0 && (confirmLimpar ? (
                        <>
                          <button onClick={limparTudo}                           style={btn("rgba(240,96,112,0.2)", S.red,  { fontSize: 11, padding: "5px 12px", borderRadius: 99 })}>Confirmar</button>
                          <button onClick={() => setConfirmLimpar(false)}        style={btn(S.surface2, S.muted,             { fontSize: 11, padding: "5px 10px", borderRadius: 99 })}>✕</button>
                        </>
                      ) : (
                        <button onClick={() => setConfirmLimpar(true)} style={btn(S.accentLight, S.accent, { fontSize: 11, padding: "5px 12px", borderRadius: 99 })}>🗑 Limpar tudo</button>
                      ))}
                    </div>
                  </div>
                  {ajustes.length === 0 && <div style={{ padding: "28px 20px", textAlign: "center", color: S.muted, fontSize: 13 }}>Nenhum ajuste registrado</div>}
                  {[...ajustes].reverse().slice(0, 5).map((a, i, arr) => {
                    const custo = calcCustoAjuste(a, pigmentos);
                    return (
                      <div key={a.id} className="hov" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 20px", borderBottom: i < arr.length - 1 ? "1px solid " + S.bg : "none", transition: "background .12s" }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: S.surface2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>🚗</div>
                        <div style={{ flex: 1, minWidth: 0, cursor: "pointer" }} onClick={() => setDetalheId(a.id)}>
                          <div style={{ fontWeight: 600, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.veiculo}{a.cor ? " · " + a.cor : ""}</div>
                          <div style={{ fontSize: 11, color: S.muted, marginTop: 2 }}>{a.colorista} · {a.data}</div>
                        </div>
                        <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 15, color: S.accent, flexShrink: 0 }}>{fmt(custo)}</div>
                        <button onClick={() => excluirAjuste(a.id)} style={{ background: "none", border: "none", color: S.muted, fontSize: 16, cursor: "pointer", flexShrink: 0, padding: "2px 4px" }} title="Excluir">🗑</button>
                      </div>
                    );
                  })}
                </div>

                {/* Top pigmentos */}
                <div style={{ background: S.surface, border: "1px solid " + S.border, borderRadius: 14, padding: "16px 20px" }}>
                  <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Top Pigmentos</div>
                  {stats.pigData.filter((p) => p.totalCusto > 0).slice(0, 5).map((pig, i) => {
                    const max = Math.max(...stats.pigData.map((p) => p.totalCusto), 1);
                    const pct = (pig.totalCusto / max) * 100;
                    return (
                      <div key={pig.id} style={{ marginBottom: 14 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 12 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                            <div style={{ width: 10, height: 10, borderRadius: 3, background: pig.cor, border: "1.5px solid rgba(255,255,255,.1)", flexShrink: 0 }} />
                            <span style={{ fontWeight: 500 }}>{pig.nome}</span>
                          </div>
                          <span style={{ fontWeight: 700, color: S.accent }}>{fmt(pig.totalCusto)}</span>
                        </div>
                        <div style={{ background: S.surface2, borderRadius: 99, height: 5, overflow: "hidden" }}>
                          <div style={{ width: pct + "%", background: i === 0 ? S.accent : i === 1 ? "#d4a800" : S.muted, borderRadius: 99, height: "100%", transition: "width .6s ease" }} />
                        </div>
                        <div style={{ fontSize: 10, color: S.muted, marginTop: 3 }}>{pig.totalMl.toFixed(1)} ml consumidos</div>
                      </div>
                    );
                  })}
                  {stats.pigData.filter((p) => p.totalCusto > 0).length === 0 && <div style={{ color: S.muted, fontSize: 13, textAlign: "center", padding: "20px 0" }}>Nenhum uso registrado</div>}
                </div>
              </div>
            </div>
          )}

          {/* ════ AJUSTES ════ */}
          {aba === "ajustes" && (
            <div>
              <div className="fu" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 22, gap: 12, flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: isMobile ? 22 : 28, letterSpacing: -1 }}>Ajustes de Cor</div>
                  <div style={{ color: S.muted, fontSize: 13, marginTop: 4 }}>{ajustes.length} registros</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {ajustes.length > 0 && (confirmLimpar ? (
                    <>
                      <button onClick={limparTudo}                        style={btn("rgba(240,96,112,0.2)", S.red,  {})}>Confirmar limpeza</button>
                      <button onClick={() => setConfirmLimpar(false)}     style={btn(S.surface2, S.muted,            {})}>✕</button>
                    </>
                  ) : (
                    <button onClick={() => setConfirmLimpar(true)} style={btn(S.accentLight, S.accent, {})}>🗑 Limpar tudo</button>
                  ))}
                  <button onClick={() => setModalAjuste(true)} style={btn(S.accent, S.bg, { fontWeight: 700 })}>+ Novo Ajuste</button>
                </div>
              </div>

              {ajustes.length === 0 && (
                <div style={{ background: S.surface, border: "1px solid " + S.border, borderRadius: 14, padding: "40px 20px", textAlign: "center", color: S.muted }}>
                  Nenhum ajuste. Clique em "+ Novo Ajuste" para comecar.
                </div>
              )}

              {isMobile ? (
                <div className="fu d1" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {[...ajustes].reverse().map((a) => {
                    const custo = calcCustoAjuste(a, pigmentos);
                    return (
                      <div key={a.id} className="hov-c" style={{ background: S.surface, border: "1px solid " + S.border, borderRadius: 12, padding: "16px 18px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", cursor: "pointer" }} onClick={() => setDetalheId(a.id)}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 15 }}>{a.veiculo}</div>
                            <div style={{ fontSize: 12, color: S.muted, marginTop: 2 }}>{a.cor} · {a.placa}</div>
                          </div>
                          <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 18, color: S.accent }}>{fmt(custo)}</div>
                        </div>
                        <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap", alignItems: "center" }}>
                          {["👤 " + a.colorista, "📅 " + a.data, "🎨 " + a.pigmentosUsados.length + " pig."].map((t) => (
                            <span key={t} style={pill(S.surface2, S.muted)}>{t}</span>
                          ))}
                          <button onClick={() => excluirAjuste(a.id)} style={{ marginLeft: "auto", ...btn(S.accentLight, S.accent, { fontSize: 11, padding: "4px 10px" }) }}>🗑 Excluir</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="fu d1" style={{ background: S.surface, border: "1px solid " + S.border, borderRadius: 14, overflow: "hidden" }}>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 560 }}>
                      <thead>
                        <tr style={{ background: S.bg, borderBottom: "1px solid " + S.border }}>
                          {["Veiculo / Cor","Colorista","Placa","Data","Pigm.","ml Total","Custo","",""].map((h) => (
                            <th key={h} style={{ textAlign: "left", padding: "11px 14px", color: S.muted, fontWeight: 500, fontSize: 11, letterSpacing: .8, textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {[...ajustes].reverse().map((a) => {
                          const custo   = calcCustoAjuste(a, pigmentos);
                          const totalMl = a.pigmentosUsados.reduce((s, u) => s + fNum(u.ml), 0);
                          return (
                            <tr key={a.id} className="hov" style={{ borderBottom: "1px solid " + S.bg, transition: "background .12s" }}>
                              <td style={{ padding: "12px 14px", cursor: "pointer" }} onClick={() => setDetalheId(a.id)}>
                                <div style={{ fontWeight: 600 }}>{a.veiculo}</div>
                                <div style={{ fontSize: 11, color: S.muted, marginTop: 1 }}>{a.cor}</div>
                              </td>
                              <td style={{ padding: "12px 14px", color: S.muted, whiteSpace: "nowrap" }}>{a.colorista}</td>
                              <td style={{ padding: "12px 14px" }}><span style={pill(S.surface2, S.text)}>{a.placa}</span></td>
                              <td style={{ padding: "12px 14px", color: S.muted, whiteSpace: "nowrap" }}>{a.data}</td>
                              <td style={{ padding: "12px 14px" }}><span style={pill("rgba(126,158,240,0.15)", S.blue)}>{a.pigmentosUsados.length}x</span></td>
                              <td style={{ padding: "12px 14px", color: S.muted }}>{totalMl.toFixed(1)} ml</td>
                              <td style={{ padding: "12px 14px", fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, color: S.accent, fontSize: 15, whiteSpace: "nowrap" }}>{fmt(custo)}</td>
                              <td style={{ padding: "12px 14px" }}><button onClick={() => setDetalheId(a.id)} style={btn(S.surface2, S.muted, { fontSize: 11, padding: "5px 10px" })}>Ver</button></td>
                              <td style={{ padding: "12px 14px" }}><button onClick={() => excluirAjuste(a.id)} style={btn(S.accentLight, S.accent, { fontSize: 11, padding: "5px 10px" })}>🗑</button></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ════ PIGMENTOS ════ */}
          {aba === "pigmentos" && (
            <div>
              <div className="fu" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 22, gap: 12 }}>
                <div>
                  <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: isMobile ? 22 : 28, letterSpacing: -1 }}>Pigmentos</div>
                  <div style={{ color: S.muted, fontSize: 13, marginTop: 4 }}>Clique em ✏️ Editar para alterar nome, embalagens e valores</div>
                </div>
                {!criandoPig && (
                  <button onClick={() => setCriandoPig(true)} style={btn(S.surface2, S.text, { flexShrink: 0, border: "1px solid " + S.border })}>+ Pigmento</button>
                )}
              </div>

              {/* Formulário novo pigmento */}
              {criandoPig && (
                <FormNovoPig
                  isMobile={isMobile}
                  onCancelar={() => setCriandoPig(false)}
                  onCadastrar={(dados) => {
                    setPigmentos((prev) => [...prev, { ...dados, id: newId(prev) }]);
                    setCriandoPig(false);
                  }}
                />
              )}

              <div className="fu d1" style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(2,1fr)", gap: 14 }}>
                {pigmentos.map((pig) => (
                  <PigmentoCard key={pig.id} pig={pig} ajustes={ajustes} onSave={salvarPig} onDelete={excluirPig} />
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* ── BOTTOM NAV mobile ── */}
      {isMobile && (
        <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#080a0f", display: "flex", zIndex: 100, borderTop: "1px solid " + S.border }}>
          {navItems.map(({ id, label }) => (
            <div key={id} onClick={() => setAba(id)}
              style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "10px 0 12px", cursor: "pointer", color: aba === id ? S.accent : "rgba(255,255,255,.3)", fontSize: 10, letterSpacing: .5, textTransform: "uppercase", transition: "color .15s" }}>
              {label}
            </div>
          ))}
        </div>
      )}

      {/* ════ MODAL: Novo Ajuste ════ */}
      {modalAjuste && (
        <Modal maxW={580} onClose={() => setModalAjuste(false)} isMobile={isMobile}>
          <div style={{ padding: "20px 22px 16px", borderBottom: "1px solid " + S.border, display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, background: S.surface, zIndex: 1 }}>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 17 }}>Registrar Ajuste de Cor</div>
            <button onClick={() => setModalAjuste(false)} style={btn(S.surface2, S.muted, { width: 30, height: 30, padding: 0, fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center" })}>×</button>
          </div>
          <div style={{ padding: "18px 22px" }}>
            <FormAjuste pigmentos={pigmentos} onSalvar={salvarAjuste} onCancelar={() => setModalAjuste(false)} isMobile={isMobile} />
          </div>
        </Modal>
      )}

      {/* ════ MODAL: Detalhe / Edição do Ajuste ════ */}
      {detalheId && detalhe && (
        <Modal maxW={560} onClose={() => { setDetalheId(null); setEditandoId(null); }} isMobile={isMobile}>
          <div style={{ padding: "20px 22px 16px", borderBottom: "1px solid " + S.border, display: "flex", justifyContent: "space-between", alignItems: "flex-start", position: "sticky", top: 0, background: S.surface, zIndex: 1 }}>
            <div>
              <div style={{ fontSize: 11, color: S.muted, letterSpacing: 1, textTransform: "uppercase", marginBottom: 3 }}>
                {editandoId === detalhe.id ? "Editando Ajuste #" + detalhe.id : "Ajuste #" + detalhe.id}
              </div>
              <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 18 }}>{detalhe.veiculo}</div>
              {!editandoId && <div style={{ fontSize: 13, color: S.muted, marginTop: 2 }}>{detalhe.cor}</div>}
              {!editandoId && (
                <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                  {["👤 " + detalhe.colorista, "🚗 " + detalhe.placa, "📅 " + detalhe.data].map((t) => (
                    <span key={t} style={pill(S.surface2, S.muted)}>{t}</span>
                  ))}
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: 6, flexShrink: 0, marginLeft: 10 }}>
              {editandoId !== detalhe.id && (
                <button type="button" onClick={() => setEditandoId(detalhe.id)}
                  style={btn(S.surface2, S.text, { fontSize: 12, padding: "6px 12px" })}>✏️ Editar</button>
              )}
              {editandoId !== detalhe.id && (
                <button type="button" onClick={() => { excluirAjuste(detalhe.id); setDetalheId(null); }}
                  style={btn(S.accentLight, S.accent, { fontSize: 12, padding: "6px 12px" })}>🗑 Excluir</button>
              )}
              <button type="button" onClick={() => { setDetalheId(null); setEditandoId(null); }}
                style={btn(S.surface2, S.muted, { width: 30, height: 30, padding: 0, fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center" })}>×</button>
            </div>
          </div>

          <div style={{ padding: "18px 22px" }}>
            {/* MODO EDIÇÃO */}
            {editandoId === detalhe.id ? (
              <EditarAjuste
                key={detalhe.id}
                ajuste={detalhe}
                pigmentos={pigmentos}
                isMobile={isMobile}
                onCancelar={() => setEditandoId(null)}
                onSalvar={atualizarAjuste}
              />
            ) : (
              /* MODO VISUALIZAÇÃO */
              <>
                <div style={{ fontSize: 10, color: S.muted, letterSpacing: .8, textTransform: "uppercase", marginBottom: 12 }}>Pigmentos Utilizados</div>
                {detalhe.pigmentosUsados.map((u) => {
                  const pig   = pigmentos.find((p) => p.id === u.pigmentoId);
                  const cpm   = pig ? custoPorMl(pig) : 0;
                  const custo = cpm * fNum(u.ml);
                  const total = calcCustoAjuste(detalhe, pigmentos);
                  const pct   = total > 0 ? (custo / total) * 100 : 0;
                  return (
                    <div key={u.pigmentoId} style={{ marginBottom: 16 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, minWidth: 0 }}>
                          <div style={{ width: 12, height: 12, borderRadius: 4, background: pig?.cor || "#888", flexShrink: 0 }} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 600 }}>{pig?.nome || "Pigmento removido"}</div>
                            <div style={{ fontSize: 11, color: S.muted }}>{fNum(u.ml)} ml · R$ {f4(cpm)}/ml</div>
                          </div>
                        </div>
                        <span style={{ fontWeight: 800, color: S.accent, fontSize: 14, flexShrink: 0, marginLeft: 8, fontFamily: "'Space Grotesk',sans-serif" }}>{fmt(custo)}</span>
                      </div>
                      <div style={{ background: S.surface2, borderRadius: 99, height: 5, overflow: "hidden" }}>
                        <div style={{ width: pct + "%", background: S.accent, borderRadius: 99, height: "100%", transition: "width .5s ease" }} />
                      </div>
                      <div style={{ fontSize: 10, color: S.muted, marginTop: 3 }}>{pct.toFixed(0)}% do custo total</div>
                    </div>
                  );
                })}
                <div style={{ background: S.surface2, borderRadius: 12, padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                  <div>
                    <div style={{ fontSize: 10, color: S.muted, textTransform: "uppercase", letterSpacing: .5 }}>Custo Total</div>
                    <div style={{ fontSize: 11, color: S.muted, marginTop: 2 }}>{detalhe.pigmentosUsados.reduce((s, u) => s + fNum(u.ml), 0).toFixed(1)} ml utilizados</div>
                  </div>
                  <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 24, color: S.accent }}>{fmt(calcCustoAjuste(detalhe, pigmentos))}</span>
                </div>
              </>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

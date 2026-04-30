import React from "react"
import { useParams, useNavigate, Link } from "react-router"
import { useState, useEffect } from "react"
import Location from "./Location.jsx"

const GROQ_API_KEY = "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"

function ProductPage(props) {
  const navigate = useNavigate()
  const {productId} = useParams()

  let prod = props.theproducts.find(({id})=>{ return id===Number(productId)}) // Find product by id from URL param
  const reviews = prod?.reviews ?? [] // Get reviews or empty array if none
  //Verifies reviews length, reduche method to calculate average rating
  const avgAll = reviews.length > 0 ? reviews.reduce((sum, r) => sum + Number(r?.rating ?? 0), 0) / reviews.length : 0
  const avgText = Number(avgAll.toFixed(2)).toString() // toFixed(2) to show 2 decimals. toString() to convert number to string
  const last3 = reviews.slice(-3) // Get last 3 reviews, considering reviews are already in chronological order (oldest to newest)
  
  // State for AI summary
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState("");
  const [summaryText, setSummaryText] = useState("");

  const [recent, setRecent] = useState(() => JSON.parse(localStorage.getItem('recent')||'[]'));
  const [cantidad, setCantidad] = useState(1);
  const stock = prod?.stock ?? 0;
  const inc = () => setCantidad(c => Math.min(c + 1, stock));
  const dec = () => setCantidad(c => Math.max(c - 1, 1));

  useEffect(() => {
  const id = Number(productId);
  const next = [id, ...recent.filter(x=>x!==id)].slice(0,5);
  setRecent(next);
  localStorage.setItem('recent', JSON.stringify(next));
}, [productId]);


  const handleSummaryClick = async () => {
    try {
      setLoadingSummary(true);
      setSummaryError("");
      setSummaryText("");

      const lines = last3.map((r) => {
        const c = r?.comment ?? "";
        const rt = r?.rating ?? "-";
        return `- ${c} (Rating: ${rt})`;
      });
      const title = prod?.title ?? "";
      const prompt =
        `PROMPT:\n` +
        `Crea un resumen de los siguientes comentarios de un producto. El producto es ${title}.\n` + lines.join("\n");

      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [{ role: "user", content: prompt }],
        }),
      });

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      if (content) {
        setSummaryText(content);
      } else {
        setSummaryError("No se pudo obtener el resumen.");
      }
    } catch (err) {
      setSummaryError("Ocurrió un error al generar el resumen.");
    } finally {
      setLoadingSummary(false);
    }
  };
  

  return (
    <div>
      <Location />
      <h1 id="titulo">{prod ? prod.title : "Producto no encontrado"}</h1>
      <img src={prod?.thumbnail} alt={prod?.title} width="300" height="300" />
      <div id="descripcion">{prod?.description}</div>
      <div id="precio">Precio: ${prod?.price}</div>
      <div id="categoria">Categoría: {prod?.category}</div>
      <div id="stock">Stock: {prod?.stock}</div>

      <button onClick={dec} disabled={cantidad <= 1}>-</button>
      <span>{cantidad}</span>
      <button onClick={inc} disabled={cantidad >= stock}>+</button>
      <div id="total">Total: ${(prod?.price * cantidad)}</div>

      <div id="comments">
        <div>
          <span id="mediaresult">Valor medio ratings: {avgText}</span>
        </div>

        <h5>Últimos 3 comentarios:</h5>
        {last3.map((rev, i) => {
          const date = rev?.date ? new Date(rev.date) : null
          const author = rev?.reviewerName ?? "Anónimo"
          const email = rev?.reviewerEmail ?? ""
          const content = rev?.comment ?? " "
          const rating = rev?.rating ?? "-"
          return (
            <div className="comment" key={rev.id}>
              <div> {date ? date.toLocaleDateString() : "Fecha desconocida"}</div>
              <div><strong>{author} - {email}</strong></div>
              <div>{content}</div>
              <div>Rating: {rating}</div>
              <hr />
            </div>
          )
        })}

        <button id="summarybtn" onClick={handleSummaryClick} disabled={loadingSummary}>
          {loadingSummary ? "Generando resumen..." : "Generar resumen IA"}
        </button>

        {(summaryText || summaryError) && (
          <div className="summary" style={{ marginTop: 8 }}>
            {summaryError ? summaryError : summaryText}
          </div>
        )}
      </div>

      <button id="volver" onClick={() => navigate("/")}>Volver</button>

      <div id="recent">
        <h4>Vistos recientemente</h4>
        <ul>{recent.map(id => {
          const p = props.theproducts.find(x=>x.id===id);
          return p ? <li key={id}><Link to={`/products/${id}`}>{p.title}</Link></li> : null;
        })}</ul>
      </div>
    </div>
  )
}


export default ProductPage;

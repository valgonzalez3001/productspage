import { useState, useEffect } from 'react'
import './App.css'
import Header from './Header.jsx'
import SpinnerLoading from './Spinner.jsx'
import SearchPage from './SearchPage.jsx'
import CONFIG from './config/config.js'
import {mockdata} from './constants/products.js'
import {Route, Routes } from 'react-router'
import ProductPage from './ProductPage.jsx'
import NoMatch from './NoMatch.jsx'
import './config/firebase.js'

function App() {
  const [loading, setLoading] = useState(true) // loading state for spinner
  const [result, setResult] = useState([]) // Result state
  const [lastUpdate, setLastUpdate] = useState(null) // Last update time

 // loading delay on mount
  useEffect(() => { 
    const timeout = setTimeout(() => setLoading(false), CONFIG.loading_timeout_ms) //sets a timer to change loading state to false after a delay
    return () => clearTimeout(timeout) 
  }, []) // empty deps: run when mounted

  useEffect(() => {
    const fetchData = async () => {
      if (CONFIG.use_server == false) { // Using mock data
        console.log("Usando mock")
        setResult(mockdata.products ?? []) 
        setLastUpdate(new Date().toLocaleString());
      } else { // Using real server
        console.log("Usando servidor")
        const url = CONFIG.server_url
        const response = await fetch(url);

    
    if (response.status === 200) { // Successful response
      console.log("Respuesta correcta porque el código es", response.status)
      const data = await response.json().catch(() => ({}));
      setResult(Array.isArray(data) ? data : (data.products ?? []));
      setLastUpdate(new Date().toLocaleString());
    }
    else { // Error response
      console.log("Respuesta incorrecta porque el código es", response.status)
      const data = await response.json(); // Parse JSON response
      console.log("El servidor ha devuelto un error:", data); 
      console.log('La descripción del error es:', data.error.message);
    }
    }
    };
    fetchData();
  }, []) // empty deps: run when mounted

  return (
    <>
      {loading ? <SpinnerLoading /> : <Header />}
      {!loading && lastUpdate && <div id="lastupdate">Última actualización: {lastUpdate}</div>}
      <Routes>
        <Route path="/" element={!loading && <SearchPage theproducts={result} />} />
        <Route path="/products/:productId" element={!loading && <ProductPage theproducts={result} stock={result.stock} />} />
        <Route path="*" element={!loading && <NoMatch />} />
      </Routes>
    </>
  )
}

export default App

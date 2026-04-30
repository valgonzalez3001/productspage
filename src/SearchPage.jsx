import React, { useEffect, useState } from 'react'
import { mockdata } from './constants/products.js'
import Location from './Location.jsx'        
import { useSearchParams, Link } from "react-router" 
import './SearchPage.css'

function SearchPage(props) {
  const [filter, setFilter] = useState('') //input text for product filter
  const [results, setResults] = useState(props.theproducts) //products or filtered products showed on screen
  const [value, setValue] = useState('All') //category selection
  const [value2, setValue2] = useState('Default') //price selection
  const [searchParams, setSearchParams] = useSearchParams() //URL params
  const [minPrice, setMinPrice] = useState(''); // State for minimum price filter
  const [maxPrice, setMaxPrice] = useState(''); // State for maximum price filter
  //const [limit, setLimit] = useState(10); // State for limiting number of displayed products

 
  // Loads each time searchParams changes (URL)
  useEffect(() => {
    let category = searchParams.get('category') //reads category param of URL
    setValue(category ?? 'All') //if there is a category, updates Value, if not, category = All
  }, [searchParams])

  // Loads each time products or value changes
  useEffect(() => {
    if (value === 'All') {
      setSearchParams({}) //URL:/         
    } else {
      setSearchParams({ category: value }) //URL:/?category=value
    }
    const q = (filter ?? '').trim().toLowerCase(); //text in input, if null, empty string.
    const filtered = (props.theproducts ?? []).filter(p => { //if props.theproducts are null, uses empty array. Filter products
      const title = (p?.title ?? '').toLowerCase(); //if p or p.title are null, uses empty string
      const matchesText = q === '' || title.includes(q); //if q is empty, matchesText = true, else checks if title includes q
      const matchesCategory = !value || value === 'All' || p?.category === value; //if no category selected or category is all, matchesCategory = true, else checks if product category matches selected category
    return matchesText && matchesCategory; //returns true if both text and category match
  });
  setResults(filtered); //updates results with filtered products
  }, [props.theproducts, value])

 
  //each time Button search is pressed
function onSearchClick() {
  const q = (filter ?? '').trim().toLowerCase(); //text in input, if null, empty string.

  const filtered = (props.theproducts ?? []).filter(p => { //if props.theproducts are null, uses empty array. Filter products
    const title = (p?.title ?? '').toLowerCase(); //if p or p.title are null, uses empty string
    const matchesText = q === '' || title.includes(q); //if q is empty, matchesText = true, else checks if title includes q
    const matchesCategory = !value || value === 'All' || p?.category === value; //if no category selected or category is all, matchesCategory = true, else checks if product category matches selected category
    return matchesText && matchesCategory; //returns true if both text and category match
  });

  setResults(filtered); //updates results with filtered products
}

  const handleChange2 = (event) => {
    const newValue = event.target.value
    setValue2(newValue)
    let sortedResults = [];

    if (newValue === 'low') {
      sortedResults = [...results].sort((a, b) => a.price - b.price);
    }
    else if (newValue === 'high') {
      sortedResults = [...results].sort((a, b) => b.price - a.price);
    }
    else {
      sortedResults = [...props.theproducts.filter(p => p.category === value && p.title.includes(filter) && p.price >= minPrice && p.price <= maxPrice)];
    }
    setResults(sortedResults);
  }

  useEffect(() => {
    const q = (filter ?? '').trim().toLowerCase();
    const filtered = (props.theproducts ?? []).filter(p => {
      const meetsMin = minPrice === '' || p.price >= Number(minPrice);
      const meetsMax = maxPrice === '' || p.price <= Number(maxPrice);
      const title = (p?.title ?? '').toLowerCase(); //if p or p.title are null, uses empty string
      const matchesText = q === '' || title.includes(q); //if q is empty, matchesText = true, else checks if title includes q
      const matchesCategory = !value || value === 'All' || p?.category === value; //if no category selected or category is all, matchesCategory = true, else checks if product category matches selected category
    return matchesText && matchesCategory && meetsMin && meetsMax; //returns true if both text and category match
    });
    setResults(filtered);
  }, [minPrice, maxPrice]);

  return (
    <div>
      <h2 id="catálogo">catálogo</h2>
      <Location />

      <input
        id="filtro"
        type="text"
        placeholder="Buscar productos..."
        value={filter}
        onChange={e => setFilter(e.target.value)} />
      <button id="buscador" onClick={onSearchClick}>Buscar</button>

      <input
        id="min"
        type="number"
        placeholder="Precio mínimo"
        value={minPrice}
        onChange={e => setMinPrice(e.target.value)} // Update minPrice state on change
      />

      <input
        id="max"
        type="number"
        placeholder="Precio máximo"
        value={maxPrice}
        onChange={e => setMaxPrice(e.target.value)} // Update maxPrice state on change
      />

      {/* dynamic category selector */}
      <select id="miselector" value={value} onChange={e => setValue(e.target.value)}>
        <option key="all" value="All">All</option>
        {/*Reduce reads p products and obtains unique categories */}
        {props.theproducts.reduce((acc, p) => {
          if (p?.category && !acc.includes(p.category)) acc.push(p.category) //if p has category and acc does not include that category, adds it to acc
            return acc //array with unique categories
          }, []).map(category => (
            <option key={category} value={category}>{category}</option>
          ))
        }
      </select>

      <select id="miselector2" value={value2} onChange={handleChange2}>
        <option key="default" value="Default">Default</option>
        <option key="lowprice" value="low">Low Price First</option>
        <option key="highprice" value="high">High Price First</option>
      </select>

      <div id="count">{results.length} resultados</div>
      {results.length === 0 && <div id="nohayproductos">No se han encontrado productos que coincidan con los criterios de búsqueda.</div>}
      
      <div id="productosresultados">
        {results.map((product) => ( // Removed .slice(0, limit) to show all products
          <div className="miproducto" key={product.id}>
              {product.stock === 0 ? (<div className="nostock"> {product.title} SIN STOCK</div>) : (
                <Link to={`/products/${product.id}`}>{product.title}</Link>
              )}
              <h3> ${product.price}</h3>
              <img src= {product.thumbnail} alt={product.title} width="100" height="100" />
              {product.discountPercentage > 0 && <span className="descuento">-{product.discountPercentage}%</span>}
          </div>
        ))}
        {/* {results.length > limit && ( <button id="showmore" onClick={() => setLimit(l => l + 10)}>Mostrar más</button>*/}
      </div>
    </div>
  );
}

export default SearchPage;

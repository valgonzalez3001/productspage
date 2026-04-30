import {useParams, useLocation} from "react-router";
import { useSearchParams } from "react-router";

// Component to show current location, productId param and category param
export default function Location(props) {
  let { productId } = useParams(); // Read productId param if exists
	const location = useLocation();  // Read current location
	let [searchParams, setSearchParams] = useSearchParams(); // Read URL search params
	let category = searchParams.get('category'); // Read category param if exists

	return (
		<div id="info"> 
    	<div id="divlocation">Location es: {location.pathname}</div> 
			{productId && <div id="divproductid">ProductId es: {productId}</div>}
			{category && <div id="divsearch">Category {category}</div>}
		</div>
	)
}
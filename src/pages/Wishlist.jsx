import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import ProductCard from "../components/ProductCard";
export default function Wishlist(){const items=useSelector(s=>s.wishlist.items);return <div className="section"><div className="eyebrow">SAVED PRODUCTS</div><h1>My Wishlist</h1>{items.length?<div className="product-grid">{items.map(p=><ProductCard key={p.id} product={p}/>)}</div>:<div className="empty"><h2>No saved products</h2><p>Save packaging products you want to compare later.</p><Link className="btn primary" to="/shop">Browse Products</Link></div>}</div>}
export const categories = [
  { id: "courier", name: "Courier Bags", icon: "✉️", count: 42 },
  { id: "plastic", name: "Plastic Bags", icon: "🛍️", count: 58 },
  { id: "bubble", name: "Bubble Wrap", icon: "🫧", count: 24 },
  { id: "tape", name: "Packaging Tape", icon: "📦", count: 31 },
  { id: "labels", name: "Labels", icon: "🏷️", count: 37 },
  { id: "boxes", name: "Corrugated Boxes", icon: "🗃️", count: 29 },
  { id: "film", name: "Stretch & Shrink Film", icon: "🧻", count: 18 },
  { id: "custom", name: "Custom Packaging", icon: "✨", count: 15 }
];

export const products = [
  { id:"p1", name:"Tamper Proof Courier Bags", slug:"tamper-proof-courier-bags", category:"courier", material:"LDPE", size:"10 x 12 inch", thickness:"60 Micron", packSize:100, price:499, mrp:699, moq:100, rating:4.8, reviews:126, stock:4800, badge:"Best Seller", image:"https://images.unsplash.com/photo-1586528116493-da8d2e7a8f8d?auto=format&fit=crop&w=900&q=80", description:"Strong self-sealing courier bags for e-commerce shipments. Tamper-evident and water resistant.", tiers:[[1,99,4.99],[100,499,4.49],[500,999,3.99],[1000,999999,3.59]] },
  { id:"p2", name:"Transparent Self Adhesive Bags", slug:"transparent-self-adhesive-bags", category:"plastic", material:"BOPP", size:"8 x 10 inch", thickness:"40 Micron", packSize:100, price:349, mrp:499, moq:100, rating:4.7, reviews:82, stock:7200, badge:"Popular", image:"https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&w=900&q=80", description:"Crystal-clear self adhesive bags for garments, stationery and small products.", tiers:[[1,99,3.49],[100,499,3.05],[500,999,2.79],[1000,999999,2.49]] },
  { id:"p3", name:"Premium Bubble Wrap Roll", slug:"premium-bubble-wrap-roll", category:"bubble", material:"PE", size:"1.2m x 50m", thickness:"3mm", packSize:1, price:899, mrp:1199, moq:1, rating:4.9, reviews:64, stock:390, badge:"Top Rated", image:"https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=900&q=80", description:"Protective air bubble roll for fragile products, electronics, glass and warehouse packing.", tiers:[[1,4,899],[5,9,799],[10,999999,699]] },
  { id:"p4", name:"BOPP Transparent Packaging Tape", slug:"bopp-transparent-tape", category:"tape", material:"BOPP", size:"48mm x 65m", thickness:"40 Micron", packSize:6, price:399, mrp:499, moq:1, rating:4.6, reviews:93, stock:1100, badge:"Bulk Deal", image:"https://images.unsplash.com/photo-1586864387789-628af9feed72?auto=format&fit=crop&w=900&q=80", description:"High-adhesion carton sealing tape for e-commerce and warehouse operations.", tiers:[[1,9,399],[10,49,359],[50,999999,319]] },
  { id:"p5", name:"Thermal Shipping Labels", slug:"thermal-shipping-labels", category:"labels", material:"Thermal Paper", size:"4 x 6 inch", thickness:"80 GSM", packSize:500, price:649, mrp:799, moq:500, rating:4.8, reviews:71, stock:2400, badge:"Seller Essential", image:"https://images.unsplash.com/photo-1612810436541-336c4b4c1f5b?auto=format&fit=crop&w=900&q=80", description:"Sharp, reliable thermal labels for courier and shipping label printers.", tiers:[[500,999,1.30],[1000,4999,1.15],[5000,999999,0.99]] },
  { id:"p6", name:"5 Ply Corrugated Shipping Boxes", slug:"5-ply-corrugated-shipping-boxes", category:"boxes", material:"Corrugated Kraft", size:"12 x 10 x 8 inch", thickness:"5 Ply", packSize:25, price:799, mrp:999, moq:25, rating:4.7, reviews:48, stock:850, badge:"Warehouse Pick", image:"https://images.unsplash.com/photo-1605733160314-4fc7dac4bb16?auto=format&fit=crop&w=900&q=80", description:"Heavy-duty corrugated cartons for shipping and storage.", tiers:[[25,99,31.96],[100,499,28.99],[500,999999,25.99]] },
  { id:"p7", name:"Industrial Stretch Film", slug:"industrial-stretch-film", category:"film", material:"LLDPE", size:"500mm x 300m", thickness:"23 Micron", packSize:1, price:699, mrp:899, moq:1, rating:4.6, reviews:39, stock:560, badge:"Industrial", image:"https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=900&q=80", description:"High stretch pallet wrapping film for warehouses and dispatch operations.", tiers:[[1,9,699],[10,49,629],[50,999999,569]] },
  { id:"p8", name:"Custom Logo Courier Bags", slug:"custom-logo-courier-bags", category:"custom", material:"LDPE", size:"12 x 16 inch", thickness:"60 Micron", packSize:500, price:4999, mrp:5999, moq:1000, rating:4.9, reviews:22, stock:0, badge:"Custom Print", image:"https://images.unsplash.com/photo-1605733160314-4fc7dac4bb16?auto=format&fit=crop&w=900&q=80", description:"Custom printed courier bags with your logo, brand colors and messaging.", tiers:[[1000,4999,9.99],[5000,9999,8.49],[10000,999999,7.49]] }
];

export function getProduct(idOrSlug) {
  return products.find(p => p.id === idOrSlug || p.slug === idOrSlug);
}
export function getTierPrice(product, qty) {
  const tier = product.tiers?.find(([min,max]) => qty >= min && qty <= max);
  return tier ? tier[2] : product.price / product.packSize;
}
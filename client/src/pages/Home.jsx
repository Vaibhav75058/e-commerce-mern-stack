import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import './store.css';

const getCategoryName = (cat) => {
  if (!cat) return 'Uncategorized';
  if (typeof cat === 'object') return cat.name || 'Uncategorized';
  return String(cat);
};

const money = new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR', maximumFractionDigits:2});
const sorters = {
  low: (a,b) => a.price-b.price,
  high: (a,b) => b.price-a.price,
  rating: (a,b) => (b.rating || 0)-(a.rating || 0)
};

export default function Home() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || 'All';
  const [items, setItems] = useState([]);
  const [state, setState] = useState('loading');
  const [attempt, retry] = useState(0);
  const [query, search] = useState('');
  const [sort, order] = useState('');
  const [limit, price] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    axios.get(API_BASE_URL + '/api/products', {signal:controller.signal, timeout:65000})
      .then(({data}) => {
        if (!Array.isArray(data)) throw Error('Invalid catalogue');
        if (!controller.signal.aborted) { setItems(data); setState('ready'); }
      })
      .catch(() => { if (!controller.signal.aborted) setState('failed'); });
    return () => controller.abort();
  }, [attempt]);

  const categories = [...new Set(['All', ...items.map(p => getCategoryName(p.category))])];
  const results = items.filter(p => {
    const cat = getCategoryName(p.category);
    return (category === 'All' || category === cat) &&
      (!limit || p.price <= Number(limit)) &&
      [p.name,p.brand,cat,p.description].join(' ').toLowerCase().includes(query.trim().toLowerCase());
  });
  if (sorters[sort]) results.sort(sorters[sort]);
  function clear() { setParams({}); search(''); price(''); order(''); }

  return <main className="se">
    <section className="se-hero">
      <div><small>SHOPEASE / COLLECTION</small><h1>Everyday picks.<br/><em>Personal style.</em></h1>
        <a href="#browse">Explore the collection ↓</a></div>
      <img alt="" src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1100&q=85"/>
    </section>
    <section id="browse">
      <div className="se-tools">
        <input type="search" aria-label="Search products" placeholder="Search products, brands and categories" value={query} onChange={e=>search(e.target.value)}/>
        <input type="number" min="0" aria-label="Maximum price in rupees" placeholder="Max ₹" value={limit} onChange={e=>price(e.target.value)}/>
        <select value={sort} onChange={e=>order(e.target.value)} aria-label="Sort products">
          <option value="">Featured</option><option value="low">Price ↑</option><option value="high">Price ↓</option><option value="rating">Top rated</option>
        </select>
      </div>
      <div className="se-cats">{categories.map(c=><button key={c} aria-pressed={c===category} onClick={()=>setParams(c==='All'?{}:{category:c})}>{c}</button>)}</div>
      <div role="status">
        {state==='loading' ? 'Loading products…' : state==='failed' ?
          <>Could not reach the store. <button onClick={()=>{setState('loading');retry(attempt+1)}}>Retry</button></> :
          !items.length ? 'No products have been listed yet.' : !results.length ?
          <>No matches. <button onClick={clear}>Clear filters</button></> :
          results.length + (results.length===1?' product':' products')}
      </div>
      <div className="se-grid">{results.map(p=>
        <Link key={p._id} to={'/product/'+p._id}>
          <div className="se-photo">
            <span>ShopEase</span>
            {p.image && !p.image.startsWith('file:') && <img loading="lazy" src={p.image} alt="" onError={e=>{e.currentTarget.hidden=true}}/>}
            {p.stock===0 ? <b>Sold out</b> : p.stock<5 && <b>Only {p.stock} left</b>}
          </div>
          <small>{p.brand || getCategoryName(p.category)} {p.rating>0 && ' · ★ '+p.rating}</small>
          <h3>{p.name}</h3><strong>{money.format(p.price)}</strong>
        </Link>
      )}</div>
    </section>
    <footer>ShopEase · Vaibhav Jha <Link to="/cart">Cart</Link><Link to="/myorders">My orders</Link></footer>
  </main>;
}

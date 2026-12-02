import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { ArrowDownUp, CheckCircle2, CircleAlert, LoaderCircle, Package, Plus, RefreshCw, Search, X } from 'lucide-react';

const endpoint = `${(import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')}/products/`;
const emptyForm = { name: '', description: '', price: '', quantity: '' };
const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const priceFormat = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function isProduct(product) {
  return product && (typeof product.id === 'number' || typeof product.id === 'string') &&
    typeof product.name === 'string' && typeof product.description === 'string' &&
    typeof product.price === 'number' && Number.isFinite(product.price) && product.price >= 0 &&
    Number.isSafeInteger(product.quantity) && product.quantity >= 0;
}

function errorMessage(error) {
  const detail = error.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) return detail.map((item) => item.msg).filter(Boolean).join('. ') || 'The product could not be saved.';
  if (error.response) return `Request failed (${error.response.status}). Please try again.`;
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
  return 'Cannot reach the product server. Check that the API is running and that the API proxy or backend CORS configuration is enabled.';
}

export default function Product() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reload, setReload] = useState(0);
  const [search, setSearch] = useState('');
  const [stock, setStock] = useState('all');
  const [sort, setSort] = useState('recent');
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [notice, setNotice] = useState('');
  const saveController = useRef(null);
  const nameInput = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    axios.get(endpoint, { signal: controller.signal, timeout: 12000 })
      .then(({ data }) => {
        if (!Array.isArray(data) || !data.every(isProduct)) throw new Error('Unexpected product response');
        if (!controller.signal.aborted) setProducts(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setLoadError(error.message === 'Unexpected product response' ? 'The API returned an unexpected product format.' : errorMessage(error));
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [reload]);

  useEffect(() => () => saveController.current?.abort(), []);
  useEffect(() => { if (formOpen) nameInput.current?.focus(); }, [formOpen]);

  function refresh() {
    setLoading(true);
    setLoadError('');
    setReload((value) => value + 1);
  }

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setSaveError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving || loading) return;
    const payload = { name: form.name.trim(), description: form.description.trim(), price: Number(form.price), quantity: Number(form.quantity) };
    if (!payload.name || !payload.description || !form.price.trim() || !form.quantity.trim() ||
      !Number.isFinite(payload.price) || payload.price <= 0 || !Number.isSafeInteger(payload.quantity) || payload.quantity < 0) {
      setSaveError('Enter a name, description, positive price, and a whole-number quantity of zero or more.');
      return;
    }
    setSaving(true);
    setSaveError('');
    setNotice('');
    const controller = new AbortController();
    saveController.current = controller;
    try {
      const { data } = await axios.post(endpoint, payload, { signal: controller.signal, timeout: 12000 });
      if (controller.signal.aborted) return;
      if (isProduct(data)) setProducts((current) => [data, ...current.filter((product) => product.id !== data.id)]);
      else refresh();
      setNotice(`${payload.name} was added successfully.`);
      setForm(emptyForm);
      setFormOpen(false);
    } catch (error) {
      if (!controller.signal.aborted) setSaveError(errorMessage(error));
    } finally {
      if (!controller.signal.aborted) setSaving(false);
    }
  }

  const totalUnits = products.reduce((total, product) => total + product.quantity, 0);
  const inventoryValue = products.reduce((total, product) => total + product.price * product.quantity, 0);
  const lowStock = products.filter((product) => product.quantity > 0 && product.quantity <= 5).length;
  const outOfStock = products.filter((product) => product.quantity === 0).length;
  const visibleProducts = products.filter((product) => {
    const matchesSearch = `${product.name} ${product.description} ${product.id}`.toLowerCase().includes(search.trim().toLowerCase());
    return matchesSearch && (stock === 'all' || (stock === 'available' && product.quantity > 0) ||
      (stock === 'low' && product.quantity > 0 && product.quantity <= 5) || (stock === 'out' && product.quantity === 0));
  }).sort((first, second) => sort === 'name' ? first.name.localeCompare(second.name) : sort === 'price' ? first.price - second.price : 0);

  return (
    <>
      <div className="page-heading">
        <div><p className="eyebrow">WORKSPACE / INVENTORY</p><h1>Products</h1></div>
        <button className="add-button" type="button" aria-expanded={formOpen} aria-controls="product-form-section" onClick={() => setFormOpen(!formOpen)} disabled={saving || loading}>
          {formOpen ? <X size={17} /> : <Plus size={17} />} {formOpen ? 'Close form' : 'Add product'}
        </button>
      </div>

      {notice && <div className="feedback success" role="status"><CheckCircle2 size={18} /><span>{notice}</span><button className="icon-button" type="button" aria-label="Dismiss notification" title="Dismiss notification" onClick={() => setNotice('')}><X size={16} /></button></div>}

      {formOpen && <section id="product-form-section" className="product-form-section" aria-labelledby="new-product-heading">
        <h2 id="new-product-heading">New product</h2>
        <form onSubmit={handleSubmit} className="product-form">
          <fieldset disabled={saving}>
            <div className="field"><label htmlFor="product-name">Product name</label><input ref={nameInput} id="product-name" name="name" placeholder="e.g. Computer" value={form.name} onChange={updateField} required /></div>
            <div className="field"><label htmlFor="product-description">Description</label><input id="product-description" name="description" placeholder="e.g. Desktop computer" value={form.description} onChange={updateField} required /></div>
            <div className="field"><label htmlFor="product-price">Unit price</label><input id="product-price" name="price" type="number" min="0.01" step="0.01" placeholder="0.00" value={form.price} onChange={updateField} required /></div>
            <div className="field"><label htmlFor="product-quantity">Quantity</label><input id="product-quantity" name="quantity" type="number" min="0" step="1" placeholder="0" value={form.quantity} onChange={updateField} required /></div>
          </fieldset>
          {saveError && <div className="feedback error" role="alert"><CircleAlert size={18} /><span>{saveError}</span></div>}
          <div className="form-actions"><button className="secondary-button" type="button" disabled={saving} onClick={() => setFormOpen(false)}>Cancel</button><button className="add-button" type="submit" disabled={saving || loading}>{saving ? <LoaderCircle size={17} className="spin" /> : <Plus size={17} />}{saving ? 'Saving...' : 'Save product'}</button></div>
        </form>
      </section>}

      <section className="inventory-stats" aria-label="Inventory summary" aria-busy={loading}>
        <div><span className="stat-label">TOTAL PRODUCTS</span><strong>{loading ? '...' : numberFormat.format(products.length)}</strong><span className="stat-note">Catalog entries</span></div>
        <div><span className="stat-label">UNITS IN STOCK</span><strong>{loading ? '...' : numberFormat.format(totalUnits)}</strong><span className="stat-note">Across all products</span></div>
        <div><span className="stat-label">INVENTORY VALUE</span><strong>{loading ? '...' : priceFormat.format(inventoryValue)}</strong><span className="stat-note">Unit price x quantity</span></div>
        <div><span className="stat-label">STOCK WATCH</span><strong className="stock-watch">{loading ? '...' : lowStock + outOfStock}</strong><span className="stat-note">{lowStock} low stock / {outOfStock} unavailable</span></div>
      </section>

      <section className="product-directory" aria-labelledby="catalog-heading">
        <div className="directory-heading"><h2 id="catalog-heading">Product catalog <span className="heading-count">{products.length}</span></h2><button type="button" className="icon-button" title="Refresh products" aria-label="Refresh products" onClick={refresh} disabled={loading || saving}><RefreshCw size={18} className={loading ? 'spin' : ''} /></button></div>
        <div className="catalog-toolbar">
          <div className="search-field"><Search size={18} aria-hidden="true" /><input aria-label="Search products" placeholder="Search products..." value={search} onChange={(event) => setSearch(event.target.value)} />{search && <button className="icon-button" title="Clear search" aria-label="Clear search" onClick={() => setSearch('')}><X size={16} /></button>}</div>
          <select aria-label="Filter by stock" value={stock} onChange={(event) => setStock(event.target.value)}><option value="all">All stock levels</option><option value="available">In stock</option><option value="low">Low stock</option><option value="out">Out of stock</option></select>
          <div className="sort-control"><ArrowDownUp size={16} aria-hidden="true" /><select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)}><option value="recent">Default order</option><option value="name">Name: A to Z</option><option value="price">Price: low to high</option></select></div>
        </div>
        {loadError && <div className="feedback error" role="alert"><CircleAlert size={18} /><span>{loadError}</span><button className="secondary-button" onClick={refresh} disabled={loading || saving}>Retry</button></div>}
        <div className="table-wrap product-table" aria-busy={loading}>
          <table><thead><tr><th scope="col">PRODUCT</th><th scope="col">UNIT PRICE</th><th scope="col">QUANTITY</th><th scope="col">STATUS</th></tr></thead>
            <tbody>{loading ? <tr><td colSpan="4" className="empty-state"><LoaderCircle size={24} className="spin" /><strong role="status">Loading products...</strong></td></tr> : visibleProducts.length === 0 ?
              <tr><td colSpan="4" className="empty-state"><Package size={30} /><strong>{loadError ? 'Products unavailable' : products.length === 0 ? 'No products yet' : 'No matching products'}</strong>{!loadError && products.length === 0 && <button className="secondary-button" onClick={() => setFormOpen(true)}><Plus size={16} />Add product</button>}{products.length > 0 && <button className="secondary-button" onClick={() => { setSearch(''); setStock('all'); }}>Clear filters</button>}</td></tr> :
              visibleProducts.map((product) => <tr key={product.id}>
                <td><div className="product-cell"><span className="product-mark" aria-hidden="true"><Package size={21} /></span><div><strong>{product.name}</strong><span className="product-description">{product.description}</span><span className="product-id">#{product.id}</span></div></div></td>
                <td className="numeric price">{priceFormat.format(product.price)}</td><td className="numeric">{numberFormat.format(product.quantity)}</td>
                <td><span className={`stock-badge ${product.quantity === 0 ? 'out' : product.quantity <= 5 ? 'low' : 'available'}`}><span className="status-dot" />{product.quantity === 0 ? 'Out of stock' : product.quantity <= 5 ? 'Low stock' : 'In stock'}</span></td>
              </tr>)}</tbody>
          </table>
        </div>
        <div className="table-footer"><span>{loading ? 'Updating catalog...' : `${visibleProducts.length} of ${products.length} products`}</span><span>Low stock: 1-5 units</span></div>
      </section>
    </>
  );
}
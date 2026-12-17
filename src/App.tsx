import { useEffect, useMemo, useRef, useState } from "react";
import {
  Link,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  CreditCard,
  Heart,
  IndianRupee,
  Landmark,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";
import confetti from "canvas-confetti";
import { useQuery } from "@tanstack/react-query";
import { coupons, Product, products } from "./products";
import { Line, Order, useCommerce } from "./store";

const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
const colorValue = (name: string) =>
  ({
    Chalk: "#e8e1d3",
    Rust: "#a9563d",
    Olive: "#717552",
    Ink: "#252521",
    Stone: "#aaa69b",
    Sand: "#c7b391",
    Cloud: "#d9d9d2",
    Moss: "#73785c",
    Slate: "#73777b",
    Bone: "#dfd7c7",
    Clay: "#b98268",
    Black: "#252521",
  })[name] || "#d9d2c5";
const heroImage = {
  src: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1600&q=90",
  alt: "A sculptural cream sneaker from the FORME collection",
};
function App() {
  const bag = useCommerce((s) => s.bag),
    setBag = useCommerce((s) => s.setBag);
  const wish = useCommerce((s) => s.wish),
    setWish = useCommerce((s) => s.setWish);
  const coupon = useCommerce((s) => s.coupon),
    setCoupon = useCommerce((s) => s.setCoupon);
  const order = useCommerce((s) => s.order),
    setOrder = useCommerce((s) => s.setOrder);
  const [quick, setQuick] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [selectedColor, setSelectedColor] = useState("");
  const [toast, setToast] = useState("");
  const [menu, setMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const paymentLock = useRef(false);
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const openSearch = () => setSearchOpen(true);
    document.addEventListener("forme:search", openSearch);
    return () => document.removeEventListener("forme:search", openSearch);
  }, []);
  useEffect(() => {
    const titles: Record<string, string> = {
      "/": "FORME® — Premium Sneakers for Everyday Movement",
      "/products": "Shop Sneakers — FORME®",
      "/running": "Running Sneakers — FORME®",
      "/lifestyle": "Lifestyle Sneakers — FORME®",
      "/bag": "Your Bag — FORME®",
      "/checkout": "Secure Checkout — FORME®",
      "/success": "Order Confirmed — FORME®",
      "/about": "Our Story — FORME®",
      "/wishlist": "Saved Styles — FORME®",
    };
    document.title = titles[location.pathname] || titles["/"];
  }, [location.pathname]);
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => setToast(""), 2600);
      return () => clearTimeout(id);
    }
  }, [toast]);
  useEffect(() => {
    if (
      location.pathname === "/success" &&
      order &&
      sessionStorage.getItem("forme-celebrated") !== order.code
    ) {
      const t = setTimeout(() => {
        sessionStorage.setItem("forme-celebrated", order.code);
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          confetti({
            particleCount: 90,
            spread: 65,
            origin: { x: 0.18, y: 0.65 },
            colors: ["#e45b40", "#171715", "#f4f1ea", "#c8a56a", "#356b50"],
          });
          confetti({
            particleCount: 90,
            spread: 65,
            origin: { x: 0.82, y: 0.65 },
            colors: ["#e45b40", "#171715", "#f4f1ea", "#c8a56a", "#356b50"],
          });
        }
      }, 550);
      return () => clearTimeout(t);
    }
  }, [location.pathname, order]);
  const productQuery = useQuery({
    queryKey: ["products"],
    queryFn: async () => products,
  });
  const catalogue = productQuery.data ?? products;
  const count = bag.reduce((s, i) => s + i.qty, 0),
    subtotal = bag.reduce(
      (s, i) => s + (catalogue.find((p) => p.id === i.id)?.price ?? 0) * i.qty,
      0,
    );
  const activeCoupon = coupons.find(
    (c) => c.code === coupon && subtotal >= c.min,
  );
  const discount = activeCoupon
    ? activeCoupon.type === "flat"
      ? activeCoupon.value
      : Math.min(
          Math.round((subtotal * activeCoupon.value) / 100),
          activeCoupon.type === "capped"
            ? activeCoupon.code === "FIRST15"
              ? 900
              : 1200
            : subtotal,
        )
    : 0;
  const shipping = subtotal === 0 || subtotal - discount >= 999 ? 0 : 99;
  const total = Math.max(0, subtotal - discount + shipping);
  useEffect(() => {
    if (coupon && !activeCoupon) setCoupon("");
  }, [coupon, activeCoupon, setCoupon]);
  const add = (product: Product, size: number, color: string) => {
    setBag((old) => {
      const found = old.find(
        (x) => x.id === product.id && x.size === size && x.color === color,
      );
      return found
        ? old.map((x) => (x === found ? { ...x, qty: x.qty + 1 } : x))
        : [...old, { id: product.id, size, color, qty: 1 }];
    });
    setQuick(null);
    setToast(`${product.name} added to your bag`);
  };
  const qty = (index: number, delta: number) =>
    setBag((old) =>
      old.map((x, i) =>
        i === index ? { ...x, qty: Math.max(1, x.qty + delta) } : x,
      ),
    );
  const remove = (index: number) => {
    setBag((old) => old.filter((_, i) => i !== index));
    setToast("Removed from your bag");
  };
  const toggleWish = (id: string) =>
    setWish((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id],
    );
  const openQuick = (product: Product) => {
    setQuick(product);
    setSelectedSize(null);
    setSelectedColor(product.colors[0]);
  };
  async function payment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!bag.length || paymentLock.current) return;
    const form = new FormData(e.currentTarget);
    paymentLock.current = true;
    setProcessing(true);
    await new Promise((resolve) => setTimeout(resolve, 1100));
    const method = String(form.get("method") || "UPI");
    const address = `${form.get("name")}, ${form.get("address")}, ${form.get("city")} ${form.get("pin")}`;
    if (method === "Cash on delivery" && total >= 5000) {
      setToast("Cash on delivery is available below ₹5,000");
      paymentLock.current = false;
      setProcessing(false);
      return;
    }
    if (method === "UPI" && form.get("upi") === "fail@upi") {
      setToast("Payment failed. Check your UPI ID and try again.");
      paymentLock.current = false;
      setProcessing(false);
      return;
    }
    if (method === "Card") {
      const [month, year] = String(form.get("expiry") || "")
        .split("/")
        .map(Number);
      const expiry = new Date(2000 + year, month, 1);
      if (
        !month ||
        !year ||
        expiry <= new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      ) {
        setToast("That card has expired. Check the expiry date and try again.");
        paymentLock.current = false;
        setProcessing(false);
        return;
      }
    }
    const next = {
      code: `FRM-2026-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      lines: bag,
      subtotal,
      discount,
      shipping,
      total,
      coupon: activeCoupon?.code || "",
      method,
      address,
      date: new Date().toLocaleString("en-IN"),
    };
    setOrder(next);
    setBag([]);
    setCoupon("");
    paymentLock.current = false;
    setProcessing(false);
    navigate("/success");
  }
  function downloadReceipt() {
    if (!order) return;
    const rows = order.lines
      .map((x) => {
        const p = catalogue.find((y) => y.id === x.id)!;
        return `${p.name} | Size ${x.size} | ${x.color} | Qty ${x.qty} | ${money(p.price * x.qty)}`;
      })
      .join("\n");
    const text = `FORME® — THE EVERYDAY MOVEMENT COMPANY\nORDER RECEIPT\n\nOrder: ${order.code}\nDate: ${order.date}\nPayment: ${order.method}\nStatus: PAID\n\n${rows}\n\nSubtotal: ${money(order.subtotal)}\nDiscount: -${money(order.discount)}\nDelivery: ${order.shipping ? money(order.shipping) : "Complimentary"}\nTOTAL PAID: ${money(order.total)}\n\nDeliver to: ${order.address}\nThank you for moving with FORME.`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    a.download = `FORME-${order.code}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
    setToast("Your receipt is ready");
  }
  return (
    <>
      <Announcement />
      <header className="header">
        <button
          className="icon mobile-menu"
          onClick={() => setMenu(!menu)}
          aria-label="Open menu"
        >
          <Menu />
        </button>
        <Link to="/" className="logo" onClick={() => setMenu(false)}>
          <span className="logo-mark">F.</span>
          <span>
            FORME<sup>®</sup>
            <small>MOVE DIFFERENT.</small>
          </span>
        </Link>
        <nav className={menu ? "nav open" : "nav"}>
          <Link to="/products" onClick={() => setMenu(false)}>
            NEW ARRIVALS
          </Link>
          <Link to="/products" onClick={() => setMenu(false)}>
            SNEAKERS
          </Link>
          <Link to="/running" onClick={() => setMenu(false)}>
            RUNNING
          </Link>
          <Link to="/lifestyle" onClick={() => setMenu(false)}>
            LIFESTYLE
          </Link>
          <Link to="/about" onClick={() => setMenu(false)}>
            OUR STORY
          </Link>
        </nav>
        <div className="header-actions">
          <button
            className="icon"
            aria-label="Search"
            onClick={() => setSearchOpen(true)}
          >
            <Search size={19} />
          </button>
          <button
            className="icon heart-top"
            aria-label="Show wishlist"
            onClick={() => navigate("/wishlist")}
          >
            <Heart size={19} />
            <span className="tiny-count">{wish.length}</span>
          </button>
          <Link
            to="/bag"
            className="bag-link"
            aria-label={`Bag, ${count} items`}
          >
            <ShoppingBag size={19} />
            <span>BAG</span>
            <span className="bag-count">{count}</span>
          </Link>
        </div>
      </header>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <Home
                products={catalogue}
                loading={productQuery.isLoading}
                wish={wish}
                toggleWish={toggleWish}
                quick={(p) => {
                  setQuick(p);
                  setSelectedSize(null);
                  setSelectedColor(p.colors[0]);
                }}
              />
            }
          />
          <Route
            path="/products"
            element={
              <ProductsPage
                products={catalogue}
                wish={wish}
                toggleWish={toggleWish}
                quick={openQuick}
                title="All sneakers"
                category="All"
              />
            }
          />
          <Route
            path="/running"
            element={
              <ProductsPage
                products={catalogue}
                wish={wish}
                toggleWish={toggleWish}
                quick={openQuick}
                title="Running"
                category="Running"
              />
            }
          />
          <Route
            path="/lifestyle"
            element={
              <ProductsPage
                products={catalogue}
                wish={wish}
                toggleWish={toggleWish}
                quick={openQuick}
                title="Lifestyle"
                category="Lifestyle"
              />
            }
          />
          <Route
            path="/wishlist"
            element={
              <ProductsPage
                products={catalogue.filter((p) => wish.includes(p.id))}
                wish={wish}
                toggleWish={toggleWish}
                quick={openQuick}
                title="Your saved pairs"
                category="All"
              />
            }
          />
          <Route path="/about" element={<AboutPage />} />
          <Route
            path="/bag"
            element={
              <Bag
                bag={bag}
                products={catalogue}
                subtotal={subtotal}
                discount={discount}
                shipping={shipping}
                total={total}
                coupon={coupon}
                setCoupon={setCoupon}
                qty={qty}
                remove={remove}
              />
            }
          />
          <Route
            path="/checkout"
            element={
              <Checkout
                bag={bag}
                products={catalogue}
                subtotal={subtotal}
                discount={discount}
                shipping={shipping}
                total={total}
                coupon={activeCoupon?.code || ""}
                payment={payment}
                processing={processing}
              />
            }
          />
          <Route
            path="/success"
            element={
              order ? (
                <Success
                  order={order}
                  products={catalogue}
                  receipt={downloadReceipt}
                  continueShopping={() => {
                    setBag([]);
                    setCoupon("");
                    setOrder(null);
                    navigate("/");
                  }}
                />
              ) : (
                <Home
                  products={catalogue}
                  loading={false}
                  wish={wish}
                  toggleWish={toggleWish}
                  quick={(p) => setQuick(p)}
                />
              )
            }
          />
          <Route
            path="*"
            element={
              <Home
                products={catalogue}
                loading={false}
                wish={wish}
                toggleWish={toggleWish}
                quick={(p) => setQuick(p)}
              />
            }
          />
        </Routes>
      </AnimatePresence>
      <Footer />
      <SearchOverlay
        open={searchOpen}
        close={() => setSearchOpen(false)}
        products={catalogue}
      />
      <AnimatePresence>
        {quick && (
          <QuickView
            product={quick}
            selected={selectedSize}
            setSelected={setSelectedSize}
            color={selectedColor || quick.colors[0]}
            setColor={setSelectedColor}
            close={() => setQuick(null)}
            add={() =>
              selectedSize
                ? add(quick, selectedSize, selectedColor || quick.colors[0])
                : setToast("Choose your size to continue")
            }
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 10, opacity: 0 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
export default App;
function Announcement() {
  return (
    <div className="announcement">
      COMPLIMENTARY DELIVERY ON ORDERS ABOVE ₹999 <span>·</span> MADE FOR YOUR
      EVERYDAY
    </div>
  );
}
function Home({
  products: items,
  loading,
  wish,
  toggleWish,
  quick,
}: {
  products: Product[];
  loading: boolean;
  wish: string[];
  toggleWish: (id: string) => void;
  quick: (p: Product) => void;
}) {
  const [search, setSearch] = useState(""),
    [category, setCategory] = useState("All"),
    [sort, setSort] = useState("Featured"),
    [maxPrice, setMaxPrice] = useState(10000),
    [filterOpen, setFilterOpen] = useState(false);
  const filtered = useMemo(
    () =>
      items
        .filter(
          (p) =>
            (p.name + " " + p.category)
              .toLowerCase()
              .includes(search.toLowerCase()) &&
            (category === "All" || p.category === category) &&
            p.price <= maxPrice,
        )
        .sort((a, b) =>
          sort === "Price: low to high"
            ? a.price - b.price
            : sort === "Price: high to low"
              ? b.price - a.price
              : sort === "Biggest discount"
                ? (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp
                : 0,
        ),
    [items, search, category, sort, maxPrice],
  );
  return (
    <motion.main
      className="page"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.24 }}
    >
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-line" /> FORME / COLLECTION 001
          </div>
          <h1>
            BUILT TO MOVE.
            <br />
            <span>MADE TO LAST.</span>
          </h1>
          <p>
            Discover footwear that moves with you.
            <br />
            Designed for everyday life, built for every direction.
          </p>
          <a href="#collection" className="button dark">
            EXPLORE THE COLLECTION <ArrowDown size={15} />
          </a>
          <div className="hero-note">
            <b>01 / 03</b>
            <span>THE EVERYDAY MOVEMENT SERIES</span>
          </div>
        </div>
        <div className="hero-image">
          <div className="image-stamp">
            MOVE
            <br />
            IN FORM
          </div>
          <img
            src={heroImage.src}
            alt={heroImage.alt}
          />
          <div className="hero-side-label">
            ENGINEERED FOR EVERY DIRECTION&nbsp; — &nbsp;EST. MMXXIV
          </div>
          <div className="hero-index">
            <div>
              <b>CAMPAIGN 001</b>
              <span>EVERYDAY, RECONSIDERED</span>
            </div>
          </div>
        </div>
      </section>
      <section className="ticker">
        <span>GOOD DESIGN MOVES WITH YOU</span>
        <i>✳</i>
        <span>MADE FOR THE IN-BETWEEN</span>
        <i>✳</i>
        <span>MOVE DIFFERENT</span>
        <i>✳</i>
        <span>GOOD DESIGN MOVES WITH YOU</span>
      </section>
      <section className="collection" id="collection">
        <div className="section-heading">
          <div>
            <div className="eyebrow">THE COLLECTION — 001</div>
            <h2>
              Find your <em>form.</em>
            </h2>
          </div>
          <p>
            Considered from every angle.
            <br />
            Ready for wherever the day takes you.
          </p>
        </div>
        <div className="catalog-tools">
          <div className="category-tabs">
            {["All", "Running", "Lifestyle"].map((x) => (
              <button
                key={x}
                className={category === x ? "active" : ""}
                onClick={() => setCategory(x)}
              >
                {x}
              </button>
            ))}
          </div>
          <div className="catalog-controls">
            <label className="search-box">
              <Search size={16} />
              <input
                id="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Find your pair"
              />
              <kbd>⌘ K</kbd>
            </label>
            <button
              className={`filter-toggle ${filterOpen ? "active" : ""}`}
              onClick={() => setFilterOpen(!filterOpen)}
            >
              <SlidersHorizontal size={15} /> FILTERS
            </button>
            <label className="sort-label">
              SORT BY{" "}
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option>Featured</option>
                <option>Price: low to high</option>
                <option>Price: high to low</option>
                <option>Biggest discount</option>
              </select>
              <ChevronDown size={12} />
            </label>
          </div>
        </div>
        {filterOpen && (
          <div className="filter-panel">
            <label>
              MAXIMUM PRICE <strong>{money(maxPrice)}</strong>
              <input
                type="range"
                min="3000"
                max="10000"
                step="500"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
              />
            </label>
            <button
              onClick={() => {
                setCategory("All");
                setSearch("");
                setMaxPrice(10000);
                setSort("Featured");
              }}
            >
              CLEAR ALL
            </button>
          </div>
        )}
        <div className="product-grid">
          {loading
            ? Array.from({ length: 8 }, (_, i) => (
                <div className="skeleton" key={i} />
              ))
            : filtered
                .slice(0, 4)
                .map((p, i) => (
                  <ProductCard
                    key={p.id}
                    p={p}
                    index={i}
                    wished={wish.includes(p.id)}
                    toggle={() => toggleWish(p.id)}
                    quick={() => quick(p)}
                  />
                ))}
        </div>
        {!loading && !filtered.length && (
          <div className="empty">
            <h3>No pairs found.</h3>
            <p>Try another search or clear your filters.</p>
            <button
              className="button dark"
              onClick={() => {
                setSearch("");
                setCategory("All");
                setMaxPrice(10000);
              }}
            >
              CLEAR FILTERS
            </button>
          </div>
        )}
        <div className="collection-foot">
          <span>
            FEATURED {Math.min(filtered.length, 4).toString().padStart(2, "0")}{" "}
            / {items.length.toString().padStart(2, "0")} STYLES
          </span>
          <Link to="/products">
            VIEW ALL 24 STYLES <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>
      <section className="story" id="story">
        <div className="story-image">
          <img
            src="https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1100&q=85"
            alt="Thoughtful FORME sneaker construction"
          />
          <span>FORME STUDIO — 01</span>
        </div>
        <div className="story-copy">
          <div className="eyebrow">A DIFFERENT KIND OF EVERYDAY</div>
          <h2>
            Less noise.
            <br />
            More <em>mileage.</em>
          </h2>
          <p>
            Good shoes have a quiet confidence. Thoughtfully designed in India,
            each FORME pair balances considered materials with all-day comfort.
            Nothing extra. Everything in its right place.
          </p>
          <a className="text-link" href="#collection">
            DISCOVER THE DESIGN <ArrowRight size={15} />
          </a>
          <div className="story-stat">
            <strong>01</strong>
            <span>
              DESIGN LANGUAGE
              <br />
              BUILT AROUND YOU
            </span>
          </div>
        </div>
      </section>
    </motion.main>
  );
}
function ProductsPage({
  products: items,
  wish,
  toggleWish,
  quick,
  title,
  category,
}: {
  products: Product[];
  wish: string[];
  toggleWish: (id: string) => void;
  quick: (p: Product) => void;
  title: string;
  category: "All" | Product["category"];
}) {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("search") || "");
  const [color, setColor] = useState("All colours");
  const [sort, setSort] = useState("Featured");
  const [maxPrice, setMaxPrice] = useState(11000);
  useEffect(() => setSearch(params.get("search") || ""), [params]);
  const visible = useMemo(
    () =>
      items
        .filter(
          (p) =>
            (category === "All" || p.category === category) &&
            `${p.name} ${p.category}`
              .toLowerCase()
              .includes(search.toLowerCase()) &&
            (color === "All colours" || p.colors.includes(color)) &&
            p.price <= maxPrice,
        )
        .sort((a, b) =>
          sort === "Price: low to high"
            ? a.price - b.price
            : sort === "Price: high to low"
              ? b.price - a.price
              : sort === "Top rated"
                ? b.rating - a.rating
                : sort === "Biggest discount"
                  ? (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp
                  : 0,
        ),
    [items, category, search, color, maxPrice, sort],
  );
  const colors = Array.from(new Set(items.flatMap((p) => p.colors)));
  return (
    <motion.main
      className="listing-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
    >
      <div className="listing-hero">
        <div>
          <div className="eyebrow">FORME / THE COLLECTION</div>
          <h1>
            {title}
            <em>.</em>
          </h1>
          <p>Thoughtful footwear for wherever the day takes you.</p>
        </div>
        <span>
          01 — 24
          <br />
          DESIGNED IN INDIA
        </span>
      </div>
      <div className="listing-toolbar">
        <label className="listing-search">
          <Search size={18} />
          <input
            aria-label="Search sneakers"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search styles, categories, colours"
          />
          {search && (
            <button onClick={() => setSearch("")} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </label>
        <div className="listing-filters">
          <label>
            COLOUR
            <select value={color} onChange={(e) => setColor(e.target.value)}>
              <option>All colours</option>
              {colors.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            SORT
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option>Featured</option>
              <option>Price: low to high</option>
              <option>Price: high to low</option>
              <option>Biggest discount</option>
              <option>Top rated</option>
            </select>
          </label>
        </div>
      </div>
      <div className="listing-price">
        <span>
          MAXIMUM PRICE <b>{money(maxPrice)}</b>
        </span>
        <input
          aria-label="Maximum price"
          type="range"
          min="3000"
          max="11000"
          step="500"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
        />
        <span>{visible.length} STYLES</span>
      </div>
      {visible.length ? (
        <div className="product-grid listing-grid">
          {visible.map((p, i) => (
            <ProductCard
              key={p.id}
              p={p}
              index={i}
              wished={wish.includes(p.id)}
              toggle={() => toggleWish(p.id)}
              quick={() => quick(p)}
            />
          ))}
        </div>
      ) : (
        <div className="empty listing-empty">
          <h2>No pairs found.</h2>
          <p>Try a different search or clear the colour and price filters.</p>
          <button
            className="button dark"
            onClick={() => {
              setSearch("");
              setColor("All colours");
              setMaxPrice(11000);
            }}
          >
            CLEAR FILTERS
          </button>
        </div>
      )}
    </motion.main>
  );
}
function SearchOverlay({
  open,
  close,
  products: items,
}: {
  open: boolean;
  close: () => void;
  products: Product[];
}) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    if (open) {
      setQuery("");
      const timer = setTimeout(
        () => document.getElementById("global-search")?.focus(),
        40,
      );
      return () => clearTimeout(timer);
    }
  }, [open]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.dispatchEvent(new CustomEvent("forme:search"));
      }
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);
  const results = items
    .filter((p) =>
      `${p.name} ${p.category} ${p.colors.join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase()),
    )
    .slice(0, 5);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="search-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <motion.div
            className="search-dialog"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
          >
            <div className="search-dialog-head">
              <span className="eyebrow">FIND YOUR FORM</span>
              <button
                className="icon"
                onClick={close}
                aria-label="Close search"
              >
                <X />
              </button>
            </div>
            <form
              className="global-search-form"
              onSubmit={(e) => {
                e.preventDefault();
                close();
                navigate(`/products?search=${encodeURIComponent(query)}`);
              }}
            >
              <Search size={22} />
              <input
                id="global-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What are you looking for?"
              />
              <kbd>ENTER ↵</kbd>
            </form>
            <div className="search-results-label">
              {query
                ? `${results.length} MATCHING STYLES`
                : "POPULAR RIGHT NOW"}
            </div>
            <div className="search-results">
              {results.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    close();
                    navigate(`/products?search=${encodeURIComponent(p.name)}`);
                  }}
                >
                  <img src={p.image} alt="" />
                  <span>
                    <b>{p.name}</b>
                    <small>FORME / {p.category.toUpperCase()}</small>
                  </span>
                  <strong>{money(p.price)}</strong>
                  <ArrowUpRight size={15} />
                </button>
              ))}
            </div>
            <button
              className="search-all"
              onClick={() => {
                close();
                navigate(
                  `/products${query ? `?search=${encodeURIComponent(query)}` : ""}`,
                );
              }}
            >
              VIEW THE FULL COLLECTION <ArrowRight size={15} />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
function AboutPage() {
  return (
    <motion.main
      className="about-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <section className="about-hero">
        <div className="eyebrow">A DIFFERENT KIND OF EVERYDAY</div>
        <h1>
          Less noise.
          <br />
          More <em>mileage.</em>
        </h1>
        <p>
          Thoughtful footwear, designed in India for every direction your day
          takes.
        </p>
        <Link to="/products" className="button dark">
          MEET THE COLLECTION <ArrowRight size={16} />
        </Link>
      </section>
      <div className="about-photo">
        <img
          src="https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1500&q=85"
          alt="Sneaker detail at the FORME studio"
        />
        <span>FORME STUDIO — 01</span>
      </div>
      <section className="about-values">
        <span>01 / OUR POINT OF VIEW</span>
        <h2>
          Good shoes have a<br />
          quiet confidence.
        </h2>
        <p>
          We believe the best design earns its place in your everyday. Clear
          lines, considered materials and all-day comfort, made with intention.
          Nothing extra. Everything in its right place.
        </p>
        <Link to="/products" className="text-link">
          FIND YOUR PAIR <ArrowRight size={15} />
        </Link>
      </section>
    </motion.main>
  );
}
function ProductCard({
  p,
  index,
  wished,
  toggle,
  quick,
}: {
  p: Product;
  index: number;
  wished: boolean;
  toggle: () => void;
  quick: () => void;
}) {
  return (
    <motion.article
      className="product-card"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -40px 0px" }}
      transition={{ duration: 0.35, delay: (index % 4) * 0.055 }}
    >
      <div
        className="product-photo"
        style={{ backgroundColor: p.tone }}
        onClick={quick}
      >
        <img
          loading="lazy"
          src={p.image}
          alt={`${p.name} sneaker`}
          onError={(e) => {
            e.currentTarget.src =
              "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80";
          }}
        />
        {p.badge && <span className="product-badge">{p.badge}</span>}
        <button
          className={`wish-button ${wished ? "selected" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            toggle();
          }}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart size={16} fill={wished ? "currentColor" : "none"} />
        </button>
        <button
          className="quick-button"
          onClick={(e) => {
            e.stopPropagation();
            quick();
          }}
        >
          QUICK ADD <ArrowUpRight size={13} />
        </button>
      </div>
      <div className="product-meta">
        <div>
          <span className="product-category">
            FORME / {p.category.toUpperCase()}
          </span>
          <h3>{p.name}</h3>
        </div>
        <div className="prices">
          <strong>{money(p.price)}</strong>
          <del>{money(p.mrp)}</del>
          <span>{Math.round((1 - p.price / p.mrp) * 100)}% OFF</span>
        </div>
      </div>
      <div className="color-label">
        {p.colors.slice(0, 3).map((name) => (
          <span
            key={name}
            className="swatch"
            title={name}
            style={{ backgroundColor: colorValue(name) }}
          />
        ))}
        <span>{p.colors[0]}</span>
        <span className="more-colors">+{p.colors.length - 1} colours</span>
      </div>
    </motion.article>
  );
}
function QuickView({
  product: p,
  selected,
  setSelected,
  color,
  setColor,
  close,
  add,
}: {
  product: Product;
  selected: number | null;
  setSelected: (n: number) => void;
  color: string;
  setColor: (s: string) => void;
  close: () => void;
  add: () => void;
}) {
  return (
    <motion.div
      className="overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={close}
    >
      <motion.div
        className="quick-panel"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 280 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="close-button" onClick={close} aria-label="Close">
          <X />
        </button>
        <div className="quick-image" style={{ backgroundColor: p.tone }}>
          <img src={p.image} alt={p.name} />
        </div>
        <div className="quick-content">
          <div className="eyebrow">FORME / {p.category.toUpperCase()}</div>
          <h2>{p.name}</h2>
          <div className="quick-price">
            <strong>{money(p.price)}</strong>
            <del>{money(p.mrp)}</del>
            <span>{Math.round((1 - p.price / p.mrp) * 100)}% OFF</span>
          </div>
          <p>{p.description}</p>
          <div className="selector-title">
            COLOUR <span>{color}</span>
          </div>
          <div className="color-options">
            {p.colors.map((c) => (
              <button
                aria-label={c}
                key={c}
                className={color === c ? "chosen" : ""}
                onClick={() => setColor(c)}
              >
                <span style={{ backgroundColor: colorValue(c) }} />
              </button>
            ))}
          </div>
          <div className="selector-title">
            SELECT SIZE <a href="#size-guide">SIZE GUIDE ↗</a>
          </div>
          <div className="size-options">
            {p.sizes.map((s) => (
              <button
                key={s}
                className={s === selected ? "chosen" : ""}
                onClick={() => setSelected(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <button className="button dark full" onClick={add}>
            ADD TO BAG <ArrowRight size={16} />
          </button>
          <div className="quick-assurance">
            COMPLIMENTARY DELIVERY ON ORDERS ABOVE ₹999
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Bag({
  bag,
  products: items,
  subtotal,
  discount,
  shipping,
  total,
  coupon,
  setCoupon,
  qty,
  remove,
}: {
  bag: Line[];
  products: Product[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon: string;
  setCoupon: (s: string) => void;
  qty: (i: number, d: number) => void;
  remove: (i: number) => void;
}) {
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const deliveryEligible = subtotal - discount >= 999;
  const free = Math.min(100, Math.round(((subtotal - discount) / 999) * 100));
  return (
    <motion.main
      className="subpage"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Link to="/" className="back-link">
        <ArrowLeft size={15} /> CONTINUE SHOPPING
      </Link>
      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR SELECTION</div>
          <h1>
            Your <em>bag.</em>
          </h1>
        </div>
        <span>{bag.reduce((s, x) => s + x.qty, 0)} PIECES</span>
      </div>
      {!bag.length ? (
        <div className="empty bag-empty">
          <div className="empty-icon">
            <ShoppingBag />
          </div>
          <h2>Nothing in here. Yet.</h2>
          <p>The right pair is out there. We have a feeling it’s close.</p>
          <Link to="/#collection" className="button dark">
            EXPLORE THE COLLECTION <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="bag-layout">
          <div className="bag-items">
            <div className="delivery-progress">
              <div>
                <span>
                  {deliveryEligible
                    ? "YOU’VE UNLOCKED COMPLIMENTARY DELIVERY"
                    : "YOU’RE " +
                      money(Math.max(0, 999 - subtotal)) +
                      " AWAY FROM COMPLIMENTARY DELIVERY"}
                </span>
                <strong>{free}%</strong>
              </div>
              <div className="progress-track">
                <span style={{ width: `${free}%` }} />
              </div>
            </div>
            {bag.map((line, i) => {
              const p = items.find((x) => x.id === line.id);
              if (!p) return null;
              return (
                <div
                  className="bag-item"
                  key={`${line.id}-${line.size}-${line.color}`}
                >
                  <Link
                    to="/#collection"
                    className="bag-photo"
                    style={{ backgroundColor: p.tone }}
                  >
                    <img src={p.image} alt={p.name} />
                  </Link>
                  <div className="bag-item-content">
                    <div className="bag-item-top">
                      <div>
                        <span className="product-category">
                          FORME / {p.category.toUpperCase()}
                        </span>
                        <h3>{p.name}</h3>
                      </div>
                      <button
                        className="remove-button"
                        onClick={() => remove(i)}
                        aria-label={`Remove ${p.name}`}
                      >
                        <X size={17} />
                      </button>
                    </div>
                    <div className="bag-variant">
                      Size {line.size} <span>·</span> {line.color}
                    </div>
                    <div className="bag-item-bottom">
                      <div className="stepper">
                        <button
                          aria-label="Decrease quantity"
                          onClick={() => qty(i, -1)}
                        >
                          <Minus size={13} />
                        </button>
                        <span>{line.qty}</span>
                        <button
                          aria-label="Increase quantity"
                          onClick={() => qty(i, 1)}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <div className="prices">
                        <strong>{money(p.price * line.qty)}</strong>
                        <del>{money(p.mrp * line.qty)}</del>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <aside className="summary">
            <div className="eyebrow">THE NUMBERS</div>
            <h2>Order summary</h2>
            <div className="summary-line">
              <span>Subtotal</span>
              <span>{money(subtotal)}</span>
            </div>
            <div className="summary-line">
              <span>Delivery</span>
              <span>{shipping ? money(shipping) : "Complimentary"}</span>
            </div>
            {discount > 0 && (
              <div className="summary-line discount-line">
                <span>Discount · {coupon}</span>
                <span>−{money(discount)}</span>
              </div>
            )}
            <div className="summary-total">
              <span>TOTAL</span>
              <strong>{money(total)}</strong>
            </div>
            <div className="coupon-box">
              <label htmlFor="coupon">GOT A CODE?</label>
              <div className="coupon-input">
                <input
                  id="coupon"
                  value={input}
                  onChange={(e) => setInput(e.target.value.toUpperCase())}
                  placeholder="Enter promo code"
                />
                <button
                  onClick={() => {
                    const found = coupons.find((c) => c.code === input);
                    if (found && subtotal >= found.min) {
                      setCoupon(input);
                      setError("");
                      setInput("");
                    } else
                      setError(
                        found
                          ? "Add a little more to unlock this offer."
                          : "That code doesn’t look right. Try MOVE10.",
                      );
                  }}
                >
                  APPLY
                </button>
              </div>
              {coupon && (
                <div className="coupon-applied">
                  <Check size={14} /> {coupon} applied{" "}
                  <button onClick={() => setCoupon("")}>REMOVE</button>
                </div>
              )}
              {error && <div className="form-error">{error}</div>}
            </div>
            <Link to="/checkout" className="button dark full">
              CONTINUE TO CHECKOUT <ArrowRight size={16} />
            </Link>
            <div className="summary-note">
              SECURE CHECKOUT <span>·</span> EASY RETURNS <span>·</span> MADE TO
              MOVE
            </div>
            <div className="suggest-coupons">
              <span>MAKE THE MOST OF IT</span>
              {coupons
                .filter((c) => subtotal >= c.min)
                .slice(0, 2)
                .map((c) => (
                  <button key={c.code} onClick={() => setInput(c.code)}>
                    <b>{c.code}</b>
                    <span>{c.detail}</span>
                    <ArrowUpRight size={13} />
                  </button>
                ))}
            </div>
          </aside>
        </div>
      )}
    </motion.main>
  );
}

function Checkout({
  bag,
  products: items,
  subtotal,
  discount,
  shipping,
  total,
  coupon,
  payment,
  processing,
}: {
  bag: Line[];
  products: Product[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon: string;
  payment: (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
  processing: boolean;
}) {
  const [method, setMethod] = useState("UPI");
  if (!bag.length)
    return (
      <motion.main
        className="subpage empty bag-empty"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <h2>Your bag is waiting.</h2>
        <p>Add a pair before heading to checkout.</p>
        <Link className="button dark" to="/#collection">
          EXPLORE SNEAKERS <ArrowRight size={16} />
        </Link>
      </motion.main>
    );
  return (
    <motion.main
      className="subpage"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Link to="/bag" className="back-link">
        <ArrowLeft size={15} /> BACK TO BAG
      </Link>
      <div className="page-heading">
        <div>
          <div className="eyebrow">ALMOST YOURS</div>
          <h1>
            Check <em>out.</em>
          </h1>
        </div>
        <span>SECURE CHECKOUT</span>
      </div>
      <form onSubmit={payment} className="checkout-layout">
        <div className="checkout-form">
          <section className="form-section">
            <div className="form-section-head">
              <span>01</span>
              <div>
                <h2>Where should we send it?</h2>
                <p>Your address for this order.</p>
              </div>
            </div>
            <div className="form-grid">
              <label>
                FULL NAME
                <input
                  name="name"
                  required
                  placeholder="Your name"
                  autoComplete="name"
                />
              </label>
              <label>
                PHONE NUMBER
                <input
                  name="phone"
                  required
                  pattern="[0-9]{10}"
                  placeholder="10-digit mobile number"
                  inputMode="numeric"
                  autoComplete="tel"
                />
              </label>
              <label className="span-2">
                ADDRESS
                <input
                  name="address"
                  required
                  placeholder="House / flat, street, area"
                  autoComplete="street-address"
                />
              </label>
              <label>
                CITY
                <input
                  name="city"
                  required
                  placeholder="City"
                  autoComplete="address-level2"
                />
              </label>
              <label>
                PIN CODE
                <input
                  name="pin"
                  required
                  pattern="[0-9]{6}"
                  placeholder="6-digit PIN"
                  inputMode="numeric"
                  autoComplete="postal-code"
                />
              </label>
            </div>
          </section>
          <section className="form-section">
            <div className="form-section-head">
              <span>02</span>
              <div>
                <h2>How would you like to pay?</h2>
                <p>All payments here are securely simulated.</p>
              </div>
            </div>
            <div className="payment-methods">
              {["UPI", "Card", "Net banking", "Cash on delivery"].map((x) => (
                <label
                  key={x}
                  className={`payment-option ${method === x ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="method"
                    value={x}
                    checked={method === x}
                    onChange={() => setMethod(x)}
                  />
                  <span className="radio-dot" />
                  <b>{x}</b>
                  <span className="payment-icon">
                    {x === "Card" ? (
                      <span className="payment-brands">
                        <img
                          src="https://upload.wikimedia.org/wikipedia/commons/5/5c/Visa_Inc._logo_%282021%E2%80%93present%29.svg"
                          alt="Visa"
                        />
                        <img
                          src="https://upload.wikimedia.org/wikipedia/commons/d/d1/RuPay.svg"
                          alt="RuPay"
                        />
                      </span>
                    ) : x === "UPI" ? (
                      <img
                        className="upi-image"
                        src="https://upload.wikimedia.org/wikipedia/commons/6/6f/UPI_logo.svg"
                        alt="UPI"
                      />
                    ) : x === "Net banking" ? (
                      <Landmark size={18} />
                    ) : (
                      <IndianRupee size={18} />
                    )}
                  </span>
                </label>
              ))}
            </div>
            {method === "UPI" && (
              <label className="single-field">
                UPI ID
                <input
                  name="upi"
                  required
                  placeholder="name@bank"
                  defaultValue=""
                  autoComplete="off"
                />
                <small>
                  Use <b>fail@upi</b> to preview a declined payment.
                </small>
              </label>
            )}
            {method === "Card" && (
              <div className="form-grid card-fields">
                <label className="span-2">
                  CARD NUMBER
                  <input
                    name="card"
                    required
                    inputMode="numeric"
                    pattern="[0-9 ]{16,19}"
                    maxLength={19}
                    placeholder="0000 0000 0000 0000"
                  />
                </label>
                <label>
                  EXPIRY
                  <input
                    name="expiry"
                    required
                    pattern="(0[1-9]|1[0-2])/[0-9]{2}"
                    placeholder="MM/YY"
                  />
                </label>
                <label>
                  CVV
                  <input
                    name="cvv"
                    required
                    pattern="[0-9]{3,4}"
                    maxLength={4}
                    placeholder="•••"
                    inputMode="numeric"
                  />
                </label>
              </div>
            )}
            {method === "Net banking" && (
              <label className="single-field">
                SELECT YOUR BANK
                <select name="bank" required defaultValue="">
                  <option value="" disabled>
                    Choose a bank
                  </option>
                  {[
                    "HDFC Bank",
                    "ICICI Bank",
                    "State Bank of India",
                    "Axis Bank",
                    "Kotak Mahindra Bank",
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            )}
            {method === "Cash on delivery" && (
              <div className="cod-note">
                {total >= 5000
                  ? "Cash on delivery is available for orders below ₹5,000. Choose another payment method for this order."
                  : "Pay in cash when your FORME pair arrives. We’ll collect payment on delivery."}
              </div>
            )}
          </section>
          <div className="mock-note">
            DEMO CHECKOUT <span>·</span> NO REAL PAYMENT WILL BE PROCESSED
          </div>
        </div>
        <aside className="summary checkout-summary">
          <div className="eyebrow">YOUR ORDER</div>
          <h2>Order summary</h2>
          <div className="checkout-lines">
            {bag.map((line, i) => {
              const p = items.find((x) => x.id === line.id);
              return p ? (
                <div
                  className="checkout-line"
                  key={`${line.id}-${line.size}-${i}`}
                >
                  <div
                    className="checkout-thumb"
                    style={{ backgroundColor: p.tone }}
                  >
                    <img src={p.image} alt="" />
                    <span>{line.qty}</span>
                  </div>
                  <div>
                    <b>{p.name}</b>
                    <small>
                      Size {line.size} · {line.color}
                    </small>
                  </div>
                  <strong>{money(p.price * line.qty)}</strong>
                </div>
              ) : null;
            })}
          </div>
          <div className="summary-line">
            <span>Subtotal</span>
            <span>{money(subtotal)}</span>
          </div>
          {discount > 0 && (
            <div className="summary-line discount-line">
              <span>Discount · {coupon}</span>
              <span>−{money(discount)}</span>
            </div>
          )}
          <div className="summary-line">
            <span>Delivery</span>
            <span>{shipping ? money(shipping) : "Complimentary"}</span>
          </div>
          <div className="summary-total">
            <span>TOTAL</span>
            <strong>{money(total)}</strong>
          </div>
          <button
            className="button dark full pay-button"
            type="submit"
            disabled={processing}
          >
            {processing ? (
              <>
                <span className="pay-spinner" /> PROCESSING YOUR PAYMENT
              </>
            ) : (
              <>
                PAY {money(total)} <ArrowRight size={16} />
              </>
            )}
          </button>
          <p className="summary-note">
            By placing your order, you agree to our terms of service.
          </p>
        </aside>
      </form>
    </motion.main>
  );
}

function Success({
  order,
  products: items,
  receipt,
  continueShopping,
}: {
  order: Order;
  products: Product[];
  receipt: () => void;
  continueShopping: () => void;
}) {
  return (
    <motion.main
      className="success-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="success-kicker">
        <span className="success-check">
          <Check size={26} />
        </span>
        <span>FORME / ORDER {order.code}</span>
      </div>
      <div className="success-title">
        <div className="eyebrow">YOUR NEXT MOVE STARTS HERE</div>
        <h1>
          IT’S <em>YOURS.</em>
          <br />
          <span>ORDER CONFIRMED.</span>
        </h1>
        <p>
          Thank you for choosing FORME.
          <br />
          Your next move is already on its way.
        </p>
      </div>
      <div className="success-content">
        <section className="receipt-card">
          <div className="receipt-head">
            <div>
              <div className="eyebrow">THE DETAILS</div>
              <h2>
                Good things
                <br />
                are in motion.
              </h2>
            </div>
            <span className="paid-pill">
              <Check size={12} /> PAID
            </span>
          </div>
          <div className="order-meta">
            <div>
              <span>ORDER NUMBER</span>
              <b>{order.code}</b>
            </div>
            <div>
              <span>PLACED ON</span>
              <b>{order.date}</b>
            </div>
            <div>
              <span>PAYMENT METHOD</span>
              <b>{order.method}</b>
            </div>
          </div>
          <div className="receipt-items">
            {order.lines.map((line, i) => {
              const p = items.find((x) => x.id === line.id);
              return p ? (
                <div className="receipt-item" key={`${line.id}-${i}`}>
                  <div
                    className="receipt-thumb"
                    style={{ backgroundColor: p.tone }}
                  >
                    <img src={p.image} alt={p.name} />
                  </div>
                  <div>
                    <b>{p.name}</b>
                    <span>
                      SIZE {line.size} · {line.color} · QTY {line.qty}
                    </span>
                  </div>
                  <strong>{money(p.price * line.qty)}</strong>
                </div>
              ) : null;
            })}
          </div>
          <div className="receipt-totals">
            <div>
              <span>Subtotal</span>
              <span>{money(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div>
                <span>Discount · {order.coupon}</span>
                <span>−{money(order.discount)}</span>
              </div>
            )}
            <div>
              <span>Delivery</span>
              <span>
                {order.shipping ? money(order.shipping) : "Complimentary"}
              </span>
            </div>
            <div className="receipt-grand">
              <b>TOTAL PAID</b>
              <strong>{money(order.total)}</strong>
            </div>
          </div>
          <div className="delivery-card">
            <div className="delivery-icon">↗</div>
            <div>
              <span>ESTIMATED DELIVERY</span>
              <b>
                {new Date(Date.now() + 5 * 86400000).toLocaleDateString(
                  "en-IN",
                  { day: "numeric", month: "long" },
                )}{" "}
                –{" "}
                {new Date(Date.now() + 8 * 86400000).toLocaleDateString(
                  "en-IN",
                  { day: "numeric", month: "long" },
                )}
              </b>
              <small>{order.address}</small>
            </div>
          </div>
          <div className="receipt-actions">
            <button className="button dark" onClick={receipt}>
              DOWNLOAD RECEIPT <ArrowDown size={15} />
            </button>
            <button className="button light" onClick={() => window.print()}>
              PRINT RECEIPT
            </button>
          </div>
        </section>
        <div className="success-aside">
          <div className="success-aside-art">
            <span className="art-circle">F.</span>
            <span className="art-caption">FORME — MOVE DIFFERENT</span>
          </div>
          <div>
            <div className="eyebrow">ON YOUR WAY</div>
            <h3>
              Made for the
              <br />
              miles ahead.
            </h3>
            <p>We’ve got the details. You’ve got somewhere to be.</p>
            <button className="text-link" onClick={continueShopping}>
              CONTINUE EXPLORING <ArrowRight size={15} />
            </button>
          </div>
          <div className="order-footnote">
            A LITTLE CARE GOES A LONG WAY
            <br />
            <span>FORME® · THE EVERYDAY MOVEMENT COMPANY</span>
          </div>
        </div>
      </div>
    </motion.main>
  );
}
function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <Link to="/" className="logo footer-logo">
          <span className="logo-mark">F.</span>
          <span>
            FORME<sup>®</sup>
            <small>MOVE DIFFERENT.</small>
          </span>
        </Link>
        <p>
          Thoughtful footwear
          <br />
          for everyday movement.
        </p>
        <a href="mailto:hello@forme.example">
          SAY HELLO <ArrowUpRight size={13} />
        </a>
      </div>
      <div className="footer-bottom">
        <span>© 2026 FORME® — THE EVERYDAY MOVEMENT COMPANY</span>
        <span>DESIGNED WITH INTENTION IN INDIA</span>
        <Link to="/">BACK TO TOP ↑</Link>
      </div>
    </footer>
  );
}

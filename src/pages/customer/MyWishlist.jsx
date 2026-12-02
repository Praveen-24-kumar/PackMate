
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Heart,
  Search,
  ShoppingCart,
  Trash2,
  ArrowRight,
  Package,
  RefreshCw,
  X,
  ShoppingBag,
  Check,
} from "lucide-react";

const WISHLIST_KEY = "packmate_wishlist";
const CART_KEY = "packmate_cart";
const PRODUCTS_KEY = "packmate_products";

const readArray = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const getProductId = (item) =>
  String(
    item?.productId ||
      item?.ProductId ||
      item?.id ||
      item?.product?.id ||
      item?.product?._id ||
      item?._id ||
      item
  );

const getProductName = (product) =>
  product?.name ||
  product?.productName ||
  product?.title ||
  product?.ProductName ||
  "Unnamed Product";

const getProductImage = (product) =>
  product?.image ||
  product?.imageUrl ||
  product?.thumbnail ||
  product?.productImage ||
  product?.images?.[0] ||
  product?.Image ||
  "";

const getProductPrice = (product) =>
  Number(
    product?.salePrice ??
      product?.sellingPrice ??
      product?.finalPrice ??
      product?.price ??
      product?.Price ??
      0
  );

const getOriginalPrice = (product) =>
  Number(
    product?.originalPrice ??
      product?.mrp ??
      product?.regularPrice ??
      product?.price ??
      product?.Price ??
      0
  );

const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const resolveWishlistProduct = (item, products) => {
  const nestedProduct = item?.product;

  if (nestedProduct && typeof nestedProduct === "object") {
    return nestedProduct;
  }

  if (item && typeof item === "object" && !item.productId && !item.ProductId) {
    return item;
  }

  const id = getProductId(item);

  return (
    products.find((product) => getProductId(product) === id) || {
      id,
      name: item?.name || item?.productName || "Product details unavailable",
      price: item?.price || 0,
      image: item?.image || "",
      category: item?.category || "",
      unavailable: true,
    }
  );
};

export default function MyWishlist() {
  const navigate = useNavigate();

  const [wishlist, setWishlist] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortBy, setSortBy] = useState("recent");
  const [addedProductId, setAddedProductId] = useState("");

  const loadWishlist = () => {
    setWishlist(readArray(WISHLIST_KEY));
    setProducts(readArray(PRODUCTS_KEY));
  };

  useEffect(() => {
    loadWishlist();

    const handleStorage = (event) => {
      if (
        !event.key ||
        event.key === WISHLIST_KEY ||
        event.key === PRODUCTS_KEY
      ) {
        loadWishlist();
      }
    };

    const handleFocus = () => loadWishlist();
    const handleWishlistUpdate = () => loadWishlist();

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("packmate-wishlist-updated", handleWishlistUpdate);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener(
        "packmate-wishlist-updated",
        handleWishlistUpdate
      );
    };
  }, []);

  const wishlistProducts = useMemo(
    () =>
      wishlist.map((item) => ({
        original: item,
        product: resolveWishlistProduct(item, products),
      })),
    [wishlist, products]
  );

  const categories = useMemo(() => {
    const values = wishlistProducts
      .map(({ product }) => product.category || product.categoryName)
      .filter(Boolean);

    return ["All", ...new Set(values)];
  }, [wishlistProducts]);

  const filteredProducts = useMemo(() => {
    let result = wishlistProducts.filter(({ product }) => {
      const term = search.trim().toLowerCase();

      const matchesSearch =
        !term ||
        [
          getProductName(product),
          product.category,
          product.categoryName,
          product.brand,
          product.productCode,
        ].some((value) =>
          String(value || "").toLowerCase().includes(term)
        );

      const matchesCategory =
        categoryFilter === "All" ||
        (product.category || product.categoryName) === categoryFilter;

      return matchesSearch && matchesCategory;
    });

    if (sortBy === "low") {
      result = [...result].sort(
        (a, b) => getProductPrice(a.product) - getProductPrice(b.product)
      );
    } else if (sortBy === "high") {
      result = [...result].sort(
        (a, b) => getProductPrice(b.product) - getProductPrice(a.product)
      );
    }

    return result;
  }, [wishlistProducts, search, categoryFilter, sortBy]);

  const removeFromWishlist = (item) => {
    const targetId = getProductId(item);

    const updated = wishlist.filter(
      (wishlistItem) => getProductId(wishlistItem) !== targetId
    );

    localStorage.setItem(WISHLIST_KEY, JSON.stringify(updated));
    setWishlist(updated);
    window.dispatchEvent(new Event("packmate-wishlist-updated"));
  };

  const clearWishlist = () => {
    if (!window.confirm("Are you sure you want to clear your wishlist?")) {
      return;
    }

    localStorage.setItem(WISHLIST_KEY, JSON.stringify([]));
    setWishlist([]);
    window.dispatchEvent(new Event("packmate-wishlist-updated"));
  };

  const addToCart = (product) => {
    if (product.unavailable) {
      alert("Product details are not available. Please refresh the wishlist.");
      return;
    }

    const productId = getProductId(product);
    const cart = readArray(CART_KEY);

    const existingIndex = cart.findIndex(
      (item) => getProductId(item) === productId
    );

    let updatedCart;

    if (existingIndex >= 0) {
      updatedCart = cart.map((item, index) =>
        index === existingIndex
          ? {
              ...item,
              quantity: Number(item.quantity || 1) + 1,
            }
          : item
      );
    } else {
      updatedCart = [
        ...cart,
        {
          ...product,
          id: product.id || productId,
          productId,
          quantity: 1,
        },
      ];
    }

    localStorage.setItem(CART_KEY, JSON.stringify(updatedCart));
    window.dispatchEvent(new Event("packmate-cart-updated"));

    setAddedProductId(productId);
    window.setTimeout(() => setAddedProductId(""), 1800);
  };

  const totalWishlistValue = wishlistProducts.reduce(
    (total, item) => total + getProductPrice(item.product),
    0
  );

  return (
    <div className="min-w-0">
      {/* PAGE HEADER */}
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        {/* <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-gray-800">My Wishlist</h1>
            <span className="rounded-full bg-orange-100 px-2.5 py-1 text-[10px] font-bold text-[#E96D32]">
              {wishlist.length} Items
            </span>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Your favourite products, saved in one place.
          </p>
        </div> */}

        {/* <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadWishlist}
            className="flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-600 hover:bg-gray-50"
          >
            <RefreshCw size={14} />
            Refresh
          </button>

          {wishlist.length > 0 && (
            <button
              type="button"
              onClick={clearWishlist}
              className="flex h-9 items-center gap-2 rounded-lg border border-red-100 bg-white px-3 text-xs font-semibold text-red-500 hover:bg-red-50"
            >
              <Trash2 size={14} />
              Clear Wishlist
            </button>
          )}
        </div> */}
      </div>

      {/* SUMMARY */}
      {/* <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#F0783C]">
            <Heart size={20} />
          </div>
          <div>
            <p className="text-[11px] text-gray-500">Saved Products</p>
            <p className="text-xl font-bold text-gray-800">{wishlist.length}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShoppingBag size={20} />
          </div>
          <div>
            <p className="text-[11px] text-gray-500">Wishlist Value</p>
            <p className="text-xl font-bold text-gray-800">
              {formatPrice(totalWishlistValue)}
            </p>
          </div>
        </div>
      </div> */}

      {/* FILTER BAR */}
      <div className="mb-4 flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-[320px]">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search wishlist products..."
            className="h-9 w-full rounded-lg border border-gray-200 pl-9 pr-3 text-xs outline-none focus:border-orange-400"
          />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-xs outline-none focus:border-orange-400"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === "All" ? "All Categories" : category}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-xs outline-none focus:border-orange-400"
          >
            <option value="recent">Recently Added</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* PRODUCT GRID */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white px-4 py-16 text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-[#F0783C]">
            {wishlist.length === 0 ? <Heart size={28} /> : <Search size={26} />}
          </div>

          <h2 className="text-base font-bold text-gray-800">
            {wishlist.length === 0
              ? "Your Wishlist is Empty"
              : "No Products Found"}
          </h2>

          <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-gray-500">
            {wishlist.length === 0
              ? "You haven't saved any products yet. Explore our store and add your favourite products to your wishlist."
              : "Try changing your search keyword or selected category."}
          </p>

          <button
            type="button"
            onClick={() => navigate("/shop")}
            className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-[#F0783C] px-4 text-xs font-bold text-white hover:bg-[#e5682d]"
          >
            <ShoppingBag size={14} />
            Continue Shopping
            <ArrowRight size={14} />
          </button>
        </div>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-gray-800">
              Saved Products
            </h2>
            <p className="text-[11px] text-gray-500">
              {filteredProducts.length} product(s)
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {filteredProducts.map(({ product, original }) => {
              const id = getProductId(product);
              const image = getProductImage(product);
              const price = getProductPrice(product);
              const originalPrice = getOriginalPrice(product);
              const hasDiscount = originalPrice > price && price > 0;
              const isAdded = addedProductId === id;

              return (
                <div
                  key={id}
                  className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative flex h-48 items-center justify-center overflow-hidden bg-[#f8f9fb] p-4">
                    {image ? (
                      <img
                        src={image}
                        alt={getProductName(product)}
                        className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex flex-col items-center text-gray-300">
                        <Package size={42} />
                        <span className="mt-2 text-[10px]">
                          No image available
                        </span>
                      </div>
                    )}

                    {hasDiscount && (
                      <span className="absolute left-3 top-3 rounded-md bg-emerald-500 px-2 py-1 text-[10px] font-bold text-white">
                        {Math.round(
                          ((originalPrice - price) / originalPrice) * 100
                        )}
                        % OFF
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => removeFromWishlist(original)}
                      title="Remove from wishlist"
                      className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white text-red-500 shadow-sm transition hover:bg-red-50"
                    >
                      <X size={15} />
                    </button>
                  </div>

                  <div className="p-3">
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                      {product.category || product.categoryName || "Product"}
                    </p>

                    <h3 className="min-h-10 text-sm font-bold leading-5 text-gray-800">
                      {getProductName(product)}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-[#E96D32]">
                        {formatPrice(price)}
                      </span>

                      {hasDiscount && (
                        <span className="text-xs text-gray-400 line-through">
                          {formatPrice(originalPrice)}
                        </span>
                      )}
                    </div>

                    {product.unavailable && (
                      <p className="mt-2 text-[10px] text-amber-600">
                        Product details could not be loaded.
                      </p>
                    )}

                    <div className="mt-3 grid grid-cols-[1fr_38px] gap-2">
                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        disabled={product.unavailable}
                        className="flex h-9 items-center justify-center gap-2 rounded-lg bg-[#F0783C] px-3 text-xs font-bold text-white transition hover:bg-[#e5682d] disabled:cursor-not-allowed disabled:bg-gray-300"
                      >
                        {isAdded ? <Check size={14} /> : <ShoppingCart size={14} />}
                        {isAdded ? "Added to Cart" : "Add to Cart"}
                      </button>

                      <button
                        type="button"
                        onClick={() => removeFromWishlist(original)}
                        title="Remove"
                        className="flex h-9 items-center justify-center rounded-lg border border-red-100 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <p className="mt-4 text-[11px] text-gray-400">
        Wishlist items are currently saved in this browser.
      </p>
    </div>
  );
}

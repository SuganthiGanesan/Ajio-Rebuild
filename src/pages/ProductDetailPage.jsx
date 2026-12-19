import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Check, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Star } from 'lucide-react';
import { addItemToCart } from '../redux/slices/cartSlice';
import { selectIsWishlisted, toggleWishlist } from '../redux/slices/wishlistSlice';
import Container from '../components/common/Container';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';
import ProductCard from '../components/product/ProductCard';
import ProductGallery from '../features/productDetail/ProductGallery';
import PincodeChecker from '../features/productDetail/PincodeChecker';
import { getProductBySlug, getRelatedProducts } from '../services/catalogService';
import { CATEGORY_LABELS } from '../utils/catalogFilters';
import { formatINR, getDiscountPercent } from '../utils/currency';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const product = useMemo(() => getProductBySlug(slug), [slug]);
  const relatedProducts = useMemo(() => getRelatedProducts(product, 4), [product]);

  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [addedToBagMsg, setAddedToBagMsg] = useState('');
  const [actionError, setActionError] = useState('');
  const [sizeError, setSizeError] = useState('');
  const wishlisted = useSelector(selectIsWishlisted(product?.id));

  useEffect(() => {
    if (!product) return;
    setSelectedColor(product.colors?.[0]?.name || null);
    const firstInStockSize =
      product.sizes?.find((sz) => (product.sizeStock?.[sz] ?? 5) > 0) || product.sizes?.[0] || null;
    setSelectedSize(firstInStockSize);
    setQuantity(1);
    setAddedToBagMsg('');
    setSizeError('');
  }, [product]);

  if (!product) {
    return (
      <Container className="py-16 text-center">
        <h1 className="text-2xl font-bold text-[#2c4152]">Product Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The product you are looking for is unavailable or has been moved.
        </p>
        <Link to="/products" className="mt-6 inline-block">
          <Button variant="primary" size="md">
            Browse All Products
          </Button>
        </Link>
      </Container>
    );
  }

  const discount = product.discountPercent ?? getDiscountPercent(product.mrp, product.price);
  const currentStock = selectedSize ? product.sizeStock?.[selectedSize] ?? 5 : 0;

  const handleSizeSelect = (size) => {
    const stock = product.sizeStock?.[size] ?? 5;
    if (stock <= 0) return;
    setSelectedSize(size);
    setSizeError('');
    setQuantity((prev) => Math.min(prev, stock));
  };

  const handleAddToBag = async () => {
    if (!selectedSize) {
      setSizeError('Please select an available size.');
      return;
    }
    setSizeError('');
    setActionError('');
    setAddedToBagMsg('');
    try {
      await dispatch(
        addItemToCart({
          productId: product.id,
          slug: product.slug,
          brand: product.brand,
          title: product.title,
          image: product.images?.[0] || '',
          price: product.price,
          mrp: product.mrp,
          size: selectedSize,
          color: selectedColor,
          quantity,
          maxStock: Math.max(1, currentStock),
        })
      ).unwrap();
      setAddedToBagMsg(
        `Added ${quantity} × ${product.title} (${selectedSize}${selectedColor ? `, ${selectedColor}` : ''}) to your bag.`
      );
    } catch (err) {
      setActionError(typeof err === 'string' ? err : err?.message || 'Could not add item to your bag.');
    }
  };

  const handleToggleWishlist = async () => {
    setActionError('');
    try {
      await dispatch(toggleWishlist(product.id)).unwrap();
    } catch (err) {
      setActionError(
        typeof err === 'string' ? err : err?.message || 'Could not update your wishlist.'
      );
    }
  };

  return (
    <Container className="py-6 sm:py-8">
      <Breadcrumbs
        items={[
          {
            label: CATEGORY_LABELS[product.category] || product.category,
            href: `/category/${product.category}`,
          },
          { label: product.brand, href: '/products' },
          { label: product.title },
        ]}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-6">
          <ProductGallery
            key={product.id}
            images={product.images}
            title={product.title}
            discountPercent={discount}
          />
        </div>

        {/* Product Purchase & Specification Column */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#866528]">
              {product.brand}
            </p>
            <h1 className="mt-1 text-xl sm:text-2xl font-semibold text-[#2c4152]">
              {product.title}
            </h1>

            {product.rating && (
              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-sm border border-slate-200 bg-[#f8f9fa] px-2.5 py-1 text-xs font-semibold text-[#2c4152]">
                <span>{product.rating}</span>
                <Star className="h-3.5 w-3.5 fill-[#d5a249] text-[#d5a249]" />
                <span className="font-normal text-slate-500">| {product.ratingCount} Ratings</span>
              </div>
            )}
          </div>

          {/* Pricing */}
          <div className="border-y border-slate-200 py-4">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="text-2xl font-bold text-[#2c4152]">{formatINR(product.price)}</span>
              {product.mrp > product.price && (
                <>
                  <span className="text-sm text-slate-400">
                    MRP <span className="line-through">{formatINR(product.mrp)}</span>
                  </span>
                  <span className="text-sm font-bold text-[#866528]">({discount}% OFF)</span>
                </>
              )}
            </div>
            <p className="mt-1 text-[11px] font-medium text-emerald-700">
              Price inclusive of all taxes
            </p>
          </div>

          {/* Colour Selection */}
          {product.colors?.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#2c4152]">
                Colour:{' '}
                <span className="font-medium normal-case text-slate-600">{selectedColor}</span>
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {product.colors.map((color) => {
                  const isSelected = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color.name)}
                      aria-label={`Select colour ${color.name}`}
                      aria-pressed={isSelected}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#2c4152] bg-[#f8f9fa] font-semibold text-[#2c4152]'
                          : 'border-slate-300 text-slate-600 hover:border-[#2c4152]'
                      }`}
                    >
                      <span
                        className="inline-block h-4 w-4 rounded-full border border-slate-300"
                        style={{ backgroundColor: color.hex }}
                        aria-hidden="true"
                      />
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selection with Stock Availability */}
          {product.sizes?.length > 0 && (
            <div>
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[#2c4152]">
                  Select Size
                </p>
                {selectedSize && (
                  <span className="text-[11px] font-medium text-slate-600">
                    {currentStock > 0
                      ? currentStock <= 4
                        ? `Only ${currentStock} left in ${selectedSize}`
                        : `In stock (${currentStock} available)`
                      : 'Out of stock'}
                  </span>
                )}
              </div>

              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const stock = product.sizeStock?.[size] ?? 5;
                  const outOfStock = stock <= 0;
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={outOfStock}
                      onClick={() => handleSizeSelect(size)}
                      aria-label={`Size ${size}${outOfStock ? ' out of stock' : ''}`}
                      aria-pressed={isSelected}
                      className={`min-w-[3.2rem] rounded-sm border px-3 py-2 text-xs font-semibold transition-colors ${
                        outOfStock
                          ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through'
                          : isSelected
                          ? 'cursor-pointer border-[#2c4152] bg-[#2c4152] text-white'
                          : 'cursor-pointer border-slate-300 bg-white text-[#2c4152] hover:border-[#2c4152]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
              {sizeError && <p className="mt-1.5 text-xs text-red-700">{sizeError}</p>}
            </div>
          )}

          {/* Quantity Picker */}
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2c4152]">
              Quantity
            </span>
            <div className="inline-flex items-center rounded-sm border border-slate-300 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className="inline-flex h-8 w-8 items-center justify-center text-[#2c4152] hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-10 text-center text-xs sm:text-sm font-semibold text-[#2c4152]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, currentStock), q + 1))}
                disabled={quantity >= currentStock}
                aria-label="Increase quantity"
                className="inline-flex h-8 w-8 items-center justify-center text-[#2c4152] hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <Button
              variant="accent"
              size="lg"
              onClick={handleAddToBag}
              className="flex-1"
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Bag
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={handleToggleWishlist}
              aria-pressed={wishlisted}
              className="flex-1"
            >
              <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#2c4152]' : ''}`} />
              {wishlisted ? 'Saved to Wishlist' : 'Save to Wishlist'}
            </Button>
          </div>

          {actionError && (
            <div
              role="alert"
              className="rounded-sm border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
            >
              {actionError}
            </div>
          )}

          {addedToBagMsg && (
            <div className="flex items-start gap-2 rounded-sm border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              <Check className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{addedToBagMsg}</span>
            </div>
          )}

          {/* Pincode Delivery Checker */}
          <PincodeChecker />

          {/* Description & Details */}
          <div className="space-y-3 border-t border-slate-200 pt-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#2c4152]">
              Product Details
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
              {product.description}
            </p>
            <ul className="grid grid-cols-2 gap-2 pt-1 text-xs text-slate-600">
              <li>
                <span className="font-semibold text-[#2c4152]">Department:</span>{' '}
                {CATEGORY_LABELS[product.category] || product.category}
              </li>
              <li>
                <span className="font-semibold text-[#2c4152]">Gender:</span> {product.gender}
              </li>
              <li>
                <span className="font-semibold text-[#2c4152]">Brand:</span> {product.brand}
              </li>
              <li className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#866528]" />
                <span>Quality Assured</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section aria-labelledby="related-products-heading" className="mt-14 border-t border-slate-200 pt-10">
          <h2 id="related-products-heading" className="mb-5 text-lg sm:text-xl font-bold text-[#2c4152]">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </Container>
  );
}

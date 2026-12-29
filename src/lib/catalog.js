import { useEffect, useState } from "react";
import { getCatalog, getFaqs } from "@/lib/server-fns";
import { categoryImage } from "@/lib/defaultMedia";

export const AVAILABILITY_OPTIONS = [
  { value: "in_stock", label: "In stock" },
  { value: "low_stock", label: "Low stock" },
  { value: "out_of_stock", label: "Out of stock" },
  { value: "special_order", label: "Special order" },
];

export const AVAILABILITY_LABELS = AVAILABILITY_OPTIONS.reduce((acc, option) => {
  acc[option.value] = option.label;
  return acc;
}, {});

function withFallbackImage(product) {
  return { ...product, image_url: product.image_url || categoryImage(product.category) };
}

export function useCatalog(options = null) {
  const [state, setState] = useState({ products: [], categories: [], loading: true, total: 0, page: 1, pages: 1 });
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify(options || { view: "home" });

  useEffect(() => {
    let alive = true;
    const data = JSON.parse(key);
    setState((prev) => ({ ...prev, loading: true, error: false }));
    const timer = setTimeout(() => {
      getCatalog({ data })
        .then((catalog) => {
          if (!alive) return;
          if (catalog?.error) throw new Error("Could not load products.");
          const products = (catalog?.products || []).map(withFallbackImage);
          const categories = (catalog?.categories || []).map((category) => ({
            ...category,
            image_url: category.image_url || categoryImage(category.name),
          }));
          setState({
            products,
            categories,
            loading: false,
            total: catalog?.total || 0,
            page: catalog?.page || 1,
            pages: catalog?.pages || 1,
          });
        })
        .catch(() => {
          if (alive) setState((prev) => ({
            products: [], categories: prev.categories, loading: false,
            total: 0, page: 1, pages: 1, error: true,
          }));
        });
    }, data.query ? 250 : 0);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [key, attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}

export function useFaqs() {
  const [faqs, setFaqs] = useState([]);
  useEffect(() => {
    let alive = true;
    getFaqs()
      .then((list) => alive && setFaqs(Array.isArray(list) ? list : []))
      .catch(() => alive && setFaqs([]));
    return () => {
      alive = false;
    };
  }, []);
  return faqs;
}
import React, { useEffect, useRef, useState } from "react";
import useAuth from "../../contexts/useAuth";

type Product = {
  id: string;
  title: string;
  category: string;
  price: number;
  rating: number;
  image_url?: string;
};

type CreateForm = {
  title: string;
  category: string;
  price: string;
  rating: string;
  img_file: string;
};

type CreateErrors = Partial<Record<keyof CreateForm, string>>;

type Toast = { msg: string; type: "success" | "error" };

function useToast() {
  const [toast, setToast] = useState<Toast | null>(null);
  const show = (msg: string, type: Toast["type"] = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };
  return { toast, show };
}

function validateCreate(form: CreateForm): CreateErrors {
  const errors: CreateErrors = {};
  if (!form.title.trim()) errors.title = "Title is required.";
  if (!form.category.trim()) errors.category = "Category is required.";
  const price = parseFloat(form.price);
  if (isNaN(price) || price <= 0)
    errors.price = "Price must be greater than 0.";
  const rating = parseFloat(form.rating);
  if (isNaN(rating) || rating < 0 || rating > 5)
    errors.rating = "Rating must be between 0 and 5.";
  if (!form.img_file.trim()) errors.img_file = "Must select a image preview";
  return errors;
}

const EMPTY_FORM: CreateForm = {
  title: "",
  category: "",
  price: "",
  rating: "",
  img_file: "",
};

export default function Admin() {
  const { api } = useAuth();
  const { toast, show } = useToast();

  const [tab, setTab] = useState<"create" | "edit">("create");

  const [createForm, setCreateForm] = useState<CreateForm>(EMPTY_FORM);
  const [createErrors, setCreateErrors] = useState<CreateErrors>({});
  const [creating, setCreating] = useState(false);
  const createFileRef = useRef<HTMLInputElement>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [original, setOriginal] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const editFileRef = useRef<HTMLInputElement>(null);
  const [uploadingImg, setUploadingImg] = useState(false);

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const BASE_URL = import.meta.env.VITE_BACKEND_URL;

  useEffect(() => {
    api
      .get(BASE_URL + "/admin/products")
      .then((r) => (r ? r.data : null))
      .then((d) => {
        if (d && Array.isArray(d)) setProducts(d.filter(Boolean));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [BASE_URL, api]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateCreate(createForm);
    if (Object.keys(errors).length) {
      setCreateErrors(errors);
      return;
    }
    setCreateErrors({});
    setCreating(true);

    try {
      const imageFile = file; // use your selected file state
      if (!imageFile) {
        show("Please choose an image.", "error");
        return;
      }

      const form = new FormData();
      form.append("title", createForm.title.trim());
      form.append("category", createForm.category.trim());
      form.append("price", createForm.price);
      form.append("rating", createForm.rating);
      form.append("image", imageFile);

      const BASE_URL = import.meta.env.VITE_BACKEND_URL;

      try {
        const res = await api.post(BASE_URL + "/admin/products", form);

        const created: Product | undefined = (res.data &&
          (res.data.product ?? res.data)) as Product | undefined;
        if (created) setProducts((p) => [created, ...p.filter(Boolean)]);
        setCreateForm(EMPTY_FORM);
        show("Product created successfully.");
        window.dispatchEvent(new CustomEvent("categories-updated"));
      } catch (error) {
        console.log(error);
      }

      if (createFileRef.current) createFileRef.current.value = "";
      setFile(null);
      setPreview(null);
    } catch {
      show("Network error.", "error");
    } finally {
      setCreating(false);
    }
  };

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSelected(null);
    setOriginal(null);

    const BASE_URL = import.meta.env.VITE_BACKEND_URL;
    try {
      const res = await api.get(
        BASE_URL +
          `/products/search?q=${encodeURIComponent(searchQuery)}&limit=20`
      );

      setSearchResults(
        Array.isArray(res.data.products)
          ? res.data.products.filter(Boolean)
          : []
      );
    } catch {
      show("Search failed.", "error");
    } finally {
      setSearching(false);
    }
  };

  const handleSelect = (p: Product) => {
    setSelected({ ...p });
    setOriginal({ ...p });
  };

  const isChanged = (field: keyof Product) =>
    selected && original && selected[field] !== original[field];

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;

    if (isNaN(Number(selected.price)) || Number(selected.price) <= 0) {
      show("Price must be greater than 0.", "error");
      return;
    }
    if (
      isNaN(Number(selected.rating)) ||
      Number(selected.rating) < 0 ||
      Number(selected.rating) > 5
    ) {
      show("Rating must be between 0 and 5.", "error");
      return;
    }

    setSaving(true);
    try {
      const form = new FormData();

      (["title", "category", "price", "rating"] as (keyof Product)[]).forEach(
        (k) => {
          if (isChanged(k)) form.append(k, String(selected[k] ?? ""));
        }
      );

      if (file) form.append("image", file);

      const BASE_URL = import.meta.env.VITE_BACKEND_URL;

      try {
        const res = await api.put(
          BASE_URL + `/admin/products/${selected.id}`,
          form
        );

        const updated: Product | undefined = (res.data &&
          (res.data.product ?? res.data)) as Product | undefined;
        if (!updated) {
          show("Update failed.", "error");
        } else {
          setProducts((arr) =>
            arr.map((x) => (x && x.id === updated.id ? updated : x))
          );
          setSearchResults((arr) =>
            arr.map((x) => (x && x.id === updated.id ? updated : x))
          );
          setSelected({ ...updated });
          setOriginal({ ...updated });
          window.dispatchEvent(new CustomEvent("categories-updated"));
        }
        show("Product updated.");

        if (editFileRef.current) editFileRef.current.value = "";
        setFile(null);
        setPreview(null);
      } catch (err) {
        console.log(err);
        show("Update failed.", "error");
      }
    } catch {
      show("Network error.", "error");
    } finally {
      setSaving(false);
    }
  };
  const handleImageUpload = async (
    productId: string,
    file: File,
    onDone: (updated: Product) => void
  ) => {
    setUploadingImg(true);
    try {
      const form = new FormData();
      form.append("file", file);

      const BASE_URL = import.meta.env.VITE_BACKEND_URL;
      const res = await api.post(
        BASE_URL + `/admin/products/${productId}/image`,
        form
      );
      const updated: Product | undefined = (res.data &&
        (res.data.product ?? res.data)) as Product | undefined;
      if (updated) {
        setProducts((arr) =>
          arr.map((x) => (x && x.id === updated.id ? updated : x))
        );
        setSearchResults((arr) =>
          arr.map((x) => (x && x.id === updated.id ? updated : x))
        );
        onDone(updated);
        show("Image uploaded.");
      } else {
        show("Image upload failed.", "error");
      }
    } catch {
      show("Image upload failed.", "error");
    } finally {
      setUploadingImg(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this product?")) return;

    const BASE_URL = import.meta.env.VITE_BACKEND_URL;

    try {
      await api.delete(BASE_URL + `/admin/products/${id}`);

      setProducts((arr) => arr.filter((x) => x && x.id !== id));
      setSearchResults((arr) => arr.filter((x) => x && x.id !== id));
      if (selected?.id === id) {
        setSelected(null);
        setOriginal(null);
      }
      show("Product deleted.");
    } catch (err) {
      console.log(err);
      const axiosErr = err as { response?: { data?: { detail?: string } } };
      const msg = axiosErr?.response?.data?.detail ?? "Delete failed.";
      show(msg, "error");
    }
  };

  function onImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    if (!f) {
      setPreview("");
      setCreateForm((s) => ({ ...s, img_file: "" }));
      return;
    }

    setFile(f);

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      setPreview(result);
      setCreateForm((s) => ({ ...s, img_file: result }));
    };
    reader.readAsDataURL(f);

    setPreview(f ? URL.createObjectURL(f) : null);
  }

  if (loading)
    return (
      <div className="flex items-center justify-center h-full">
        <span className="text-gray-400 text-sm">Loading...</span>
      </div>
    );

  return (
    <div className="max-w-5xl mx-auto px-6 py-6">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-2.5 rounded-lg shadow-md text-white text-sm font-medium ${
            toast.type === "success" ? "bg-emerald-600" : "bg-red-600"
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Manage your product catalogue
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setTab("create")}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            tab === "create"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Create
        </button>
        <button
          onClick={() => setTab("edit")}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            tab === "edit"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Search & Edit
        </button>
      </div>

      {tab === "create" && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-gray-100 rounded-xl shadow-sm p-6 space-y-4"
        >
          <h2 className="font-semibold text-gray-900">New Product</h2>

          <Field label="Title" error={createErrors.title}>
            <input
              value={createForm.title}
              onChange={(e) =>
                setCreateForm((s) => ({ ...s, title: e.target.value }))
              }
              className={input(!!createErrors.title)}
              placeholder="e.g. Clean Code"
            />
          </Field>

          <Field label="Category" error={createErrors.category}>
            <input
              value={createForm.category}
              onChange={(e) =>
                setCreateForm((s) => ({ ...s, category: e.target.value }))
              }
              className={input(!!createErrors.category)}
              placeholder="e.g. technology"
            />
          </Field>

          <div className="flex gap-3">
            <Field
              label="Price ($)"
              error={createErrors.price}
              className="flex-1"
            >
              <input
                type="number"
                min="0"
                step="0.01"
                value={createForm.price}
                onChange={(e) =>
                  setCreateForm((s) => ({ ...s, price: e.target.value }))
                }
                className={input(!!createErrors.price)}
                placeholder="0.00"
              />
            </Field>
            <Field
              label="Rating (0–5)"
              error={createErrors.rating}
              className="flex-1"
            >
              <input
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={createForm.rating}
                onChange={(e) =>
                  setCreateForm((s) => ({ ...s, rating: e.target.value }))
                }
                className={input(!!createErrors.rating)}
                placeholder="0.0"
              />
            </Field>
          </div>

          <Field label="Image Preview" error={createErrors.img_file}>
            <input
              type="file"
              accept="image/*"
              onChange={onImageChange}
              className={input(!!createErrors.img_file)}
            />
            {preview && (
              <img src={preview} alt="preview" style={{ maxWidth: 200 }} />
            )}
          </Field>

          <button
            type="submit"
            disabled={creating}
            className="px-5 py-2 bg-cyan-600 text-white rounded-md text-sm font-medium hover:bg-cyan-700 disabled:opacity-50 transition-colors"
          >
            {creating ? "Creating…" : "Create Product"}
          </button>
        </form>
      )}

      {tab === "edit" && (
        <div className="space-y-4">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products by title…"
              className="flex-1 border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
            />
            <button
              type="submit"
              disabled={searching}
              className="px-4 py-2 bg-cyan-600 text-white rounded-md text-sm font-medium hover:bg-cyan-700 disabled:opacity-50 transition-colors"
            >
              {searching ? "Searching…" : "Search"}
            </button>
            {searchResults.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearchResults([]);
                  setSelected(null);
                  setOriginal(null);
                  setSearchQuery("");
                }}
                className="px-3 py-2 border border-gray-200 text-gray-600 rounded-md text-sm hover:bg-gray-50 transition-colors"
              >
                Clear
              </button>
            )}
          </form>

          {searchResults.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {searchResults.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleSelect(p)}
                  className={`border rounded-lg p-3 text-left text-sm transition-colors ${
                    selected?.id === p.id
                      ? "border-cyan-500 bg-cyan-50"
                      : "border-gray-200 bg-white hover:bg-gray-50"
                  }`}
                >
                  <div className="font-medium text-gray-800 truncate">
                    {p.title}
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {p.category} · ${p.price}
                  </div>
                </button>
              ))}
            </div>
          )}

          {selected && (
            <form
              onSubmit={handleUpdate}
              className="bg-white border border-gray-100 rounded-xl shadow-sm p-6 space-y-4"
            >
              <h2 className="font-semibold text-gray-900">Editing</h2>

              <Field
                label={
                  <span>Title{isChanged("title") && <ChangedBadge />}</span>
                }
              >
                <input
                  value={selected.title}
                  onChange={(e) =>
                    setSelected({ ...selected, title: e.target.value })
                  }
                  className={input(false)}
                />
              </Field>

              <Field
                label={
                  <span>
                    Category{isChanged("category") && <ChangedBadge />}
                  </span>
                }
              >
                <input
                  value={selected.category}
                  onChange={(e) =>
                    setSelected({ ...selected, category: e.target.value })
                  }
                  className={input(false)}
                />
              </Field>

              <div className="flex gap-3">
                <Field
                  label={
                    <span>
                      Price ($){isChanged("price") && <ChangedBadge />}
                    </span>
                  }
                  className="flex-1"
                >
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={selected.price}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        price: parseFloat(e.target.value),
                      })
                    }
                    className={input(false)}
                  />
                </Field>
                <Field
                  label={
                    <span>
                      Rating (0–5){isChanged("rating") && <ChangedBadge />}
                    </span>
                  }
                  className="flex-1"
                >
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={selected.rating}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        rating: parseFloat(e.target.value),
                      })
                    }
                    className={input(false)}
                  />
                </Field>
              </div>

              <div className="flex items-center gap-2">
                <Field label="Image Preview">
                  <input
                    ref={editFileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f || !selected) return;

                      setFile(f);
                      setPreview(URL.createObjectURL(f));

                      handleImageUpload(selected.id, f, (updated) => {
                        setSelected({ ...updated });
                        setOriginal({ ...updated });

                        if (editFileRef.current) editFileRef.current.value = "";
                      });
                    }}
                    className="text-sm"
                    disabled={uploadingImg}
                  />

                  {selected.image_url && !preview && (
                    <img
                      src={selected.image_url}
                      alt="preview"
                      className="w-24 h-24 object-cover rounded border"
                    />
                  )}

                  {preview && (
                    <img
                      src={preview}
                      alt="new preview"
                      className="w-24 h-24 object-cover rounded border"
                    />
                  )}
                </Field>

                {uploadingImg && (
                  <span className="text-xs text-gray-500">Uploading…</span>
                )}
              </div>

              <div className="flex gap-2 pt-2 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-cyan-600 text-white rounded-md text-sm font-medium hover:bg-cyan-700 disabled:opacity-50 transition-colors"
                >
                  {saving ? "Saving…" : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(null);
                    setOriginal(null);
                  }}
                  className="px-4 py-2 border border-gray-200 text-gray-600 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(selected.id)}
                  className="ml-auto px-4 py-2 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm font-medium hover:bg-red-100 transition-colors"
                >
                  Delete
                </button>
              </div>
            </form>
          )}

          {searchResults.length === 0 && !searching && searchQuery && (
            <p className="text-sm text-gray-500">
              No products found for "{searchQuery}".
            </p>
          )}
        </div>
      )}

      <div className="mt-10">
        <h2 className="font-semibold text-gray-900 mb-4">
          All Products{" "}
          <span className="ml-1 text-sm font-normal text-gray-400">
            ({products.length})
          </span>
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden flex flex-col"
            >
              {p.image_url ? (
                <img
                  src={p.image_url}
                  alt={p.title}
                  className="w-full h-32 object-cover"
                />
              ) : (
                <div className="w-full h-32 bg-gray-100 flex items-center justify-center text-gray-300 text-2xl">
                  &#128247;
                </div>
              )}
              <div className="p-3 flex flex-col flex-1">
                <div className="font-medium text-sm text-gray-900 truncate">
                  {p.title}
                </div>
                <div className="text-xs text-gray-500 mt-0.5 capitalize">
                  {p.category}
                </div>
                <div className="text-xs text-gray-700 mt-1">
                  <span className="font-semibold">${p.price}</span>
                  <span className="ml-2 text-amber-500">★ {p.rating}</span>
                </div>
                <div className="mt-3 flex gap-1.5">
                  <button
                    onClick={() => {
                      handleSelect(p);
                      setTab("edit");
                    }}
                    className="flex-1 px-2 py-1.5 border border-gray-200 text-gray-600 rounded-md text-xs font-medium hover:bg-gray-50 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="flex-1 px-2 py-1.5 bg-red-50 border border-red-200 text-red-600 rounded-md text-xs font-medium hover:bg-red-100 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function input(hasError: boolean) {
  return `w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition ${
    hasError ? "border-red-400" : "border-gray-200"
  }`;
}

function Field({
  label,
  error,
  children,
  className,
}: {
  label: React.ReactNode;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

function ChangedBadge() {
  return (
    <span className="ml-1 text-xs font-normal bg-yellow-200 text-yellow-800 px-1 rounded">
      changed
    </span>
  );
}

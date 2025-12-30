import { useState, useEffect, useMemo } from "react";
import ProductForm from "./Components/ProductForm";
import "./App.css";
import data from "./assets/products.json";

const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

const App = () => {
  const [products, setProducts] = useState(data);
  const [viewMode, setViewMode] = useState("list");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const ITEMS_PER_PAGE = 8;

  const debouncedSearch = useDebounce(searchTerm, 500);

  const filteredProducts = useMemo(() => {
    return products.filter((p) =>
      p.name.toLowerCase().includes(debouncedSearch.toLowerCase())
    );
  }, [products, debouncedSearch]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);

  const currentProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const handleSaveProduct = (productData) => {
    if (editingProduct) {
      setProducts(
        products.map((p) => (p.id === productData.id ? productData : p))
      );
    } else {
      setProducts([productData, ...products]);
    }
    setEditingProduct(null);
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch]);

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <h1 className="text-3xl font-bold text-gray-800">Product Manager</h1>

          <div className="flex gap-3 items-center w-full md:w-auto">
            <input
              type="text"
              placeholder="Search products..."
              className="border border-gray-300 rounded-lg px-4 py-2 w-full md:w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <button
              onClick={() => setViewMode(viewMode === "list" ? "card" : "list")}
              title="Toggle View"
            >
              {viewMode === "list" ? "Switch to Grid" : "Switch to List"}
            </button>

            <button
              onClick={handleAddNew}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 whitespace-nowrap"
            >
              + Add Product
            </button>
          </div>
        </header>

        <div className="bg-white rounded-lg shadow min-h-[400px]">
          {filteredProducts.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No products found.
            </div>
          ) : viewMode === "list" ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-100 border-b">
                    <th className="p-4 font-semibold text-gray-600">Name</th>
                    <th className="p-4 font-semibold text-gray-600">
                      Category
                    </th>
                    <th className="p-4 font-semibold text-gray-600">Price</th>
                    <th className="p-4 font-semibold text-gray-600">Stock</th>
                    <th className="p-4 font-semibold text-gray-600 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentProducts.map((p) => (
                    <tr
                      key={p.id}
                      className="border-b hover:bg-gray-50 transition"
                    >
                      <td className="p-4 font-medium">{p.name}</td>
                      <td className="p-4">
                        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                          {p.category}
                        </span>
                      </td>
                      <td className="p-4 font-mono">
                        ₹{p.price.toLocaleString()}
                      </td>
                      <td className="p-4 text-sm">{p.stock} units</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleEditClick(p)}
                          className="text-blue-600 hover:text-blue-800 text-sm font-semibold"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-6">
              {currentProducts.map((p) => (
                <div key={p.id}>
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                        {p.category}
                      </span>
                      <button
                        onClick={() => handleEditClick(p)}
                        className="text-gray-400 hover:text-blue-600"
                      >
                        ✎
                      </button>
                    </div>
                    <h3 className="font-bold text-lg mb-1">{p.name}</h3>
                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">
                      {p.description}
                    </p>
                  </div>
                  <div className="flex justify-between items-center mt-4 pt-4 border-t">
                    <span className="font-mono font-bold text-lg">
                      ₹{p.price}
                    </span>
                    <span className="text-sm text-gray-600">
                      Stock: {p.stock}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-8">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((c) => c - 1)}
              className={`px-4 py-2 border rounded ${
                currentPage === 1
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-100"
              }`}
            >
              Previous
            </button>
            <span className="text-gray-600">
              Page <strong>{currentPage}</strong> of{" "}
              <strong>{totalPages}</strong>
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((c) => c + 1)}
              className={`px-4 py-2 border rounded ${
                currentPage === totalPages
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-100"
              }`}
            >
              Next
            </button>
          </div>
        )}

        <ProductForm
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSaveProduct}
          product={editingProduct}
        />
      </div>
    </div>
  );
};

export default App;

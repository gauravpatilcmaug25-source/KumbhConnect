import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/apiService';
import { Edit, Trash2, Plus, X, Image as ImageIcon, Upload, Loader } from 'lucide-react';
import { getImageUrl } from '../../utils/imageUrl';

const ProductManagement = () => {
    const [products, setProducts] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null); // For editing
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const [deleteLoading, setDeleteLoading] = useState(null);

    // Load products from API service
    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        setLoading(true);
        const result = await apiService.getAllProducts();
        if (result.success) {
            setProducts(result.data);
        }
        setLoading(false);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            setDeleteLoading(id);
            const result = await apiService.deleteProduct(id);
            setDeleteLoading(null);
            if (result.success) {
                loadProducts(); // Reload to refresh list
            } else {
                alert(result.message || 'Failed to delete product');
            }
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleEdit = (product) => {
        setCurrentProduct(product);
        setImagePreview(product.imageUrl || "");
        setImageFile(null);
        setIsModalOpen(true);
    };

    const handleAdd = () => {
        setCurrentProduct(null);
        setImagePreview("");
        setImageFile(null);
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        const form = e.target;
        const name = form.name.value;
        const price = Number(form.price.value);
        const stock = Number(form.stock.value);
        const description = form.description.value;

        let result;

        if (currentProduct) {
            // UPDATE: Send JSON with lowercase fields
            const productData = {
                name,
                description,
                price,
                stock,
                imageUrl: currentProduct.imageUrl // Keep existing if not changing
            };
            const productId = currentProduct.productId || currentProduct.id;
            result = await apiService.updateProduct(productId, productData);
        } else {
            // CREATE: Send FormData with Pascal case fields and 'image' file
            const formDataToSend = new FormData();
            formDataToSend.append('Name', name);
            formDataToSend.append('Description', description);
            formDataToSend.append('Price', price);
            formDataToSend.append('Stock', stock);
            
            // Append image file with the exact name 'image' that Swagger expects
            if (imageFile) {
                formDataToSend.append('image', imageFile);
            }

            result = await apiService.createProduct(formDataToSend);
        }

        setSubmitting(false);

        if (result.success) {
            setIsModalOpen(false);
            loadProducts();
            setImagePreview("");
            setImageFile(null);
        } else {
            alert(result.message || `Error: Failed to ${currentProduct ? 'update' : 'create'} product`);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-neutral-900">Product Management</h1>
                    <p className="text-neutral-600 mt-1">Manage your product catalog</p>
                </div>
                <button
                    onClick={handleAdd}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-lg flex items-center gap-2 transition-all shadow-sm hover:shadow-md"
                >
                    <Plus size={20} /> Add Product
                </button>
            </div>

            {/* Loading State */}
            {loading ? (
                <div className="flex justify-center items-center py-12">
                    <Loader size={40} className="animate-spin text-indigo-600" />
                </div>
            ) : (
                <>
                    {/* Stats */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-5 rounded-lg shadow-sm">
                            <p className="text-sm opacity-90">Total Products</p>
                            <p className="text-3xl font-bold">{products.length}</p>
                        </div>
                        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-5 rounded-lg shadow-sm">
                            <p className="text-sm opacity-90">In Stock</p>
                            <p className="text-3xl font-bold">{products.filter(p => p.stock > 0).length}</p>
                        </div>
                        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-5 rounded-lg shadow-sm">
                            <p className="text-sm opacity-90">Low Stock</p>
                            <p className="text-3xl font-bold">{products.filter(p => p.stock <= 10).length}</p>
                        </div>
                    </div>

                    {/* Products Table */}
                    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-neutral-50 border-b border-neutral-200">
                                        <th className="px-6 py-4 text-left text-xs font-bold text-neutral-700 uppercase tracking-wider">Product</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-neutral-700 uppercase tracking-wider">Price</th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-neutral-700 uppercase tracking-wider">Stock</th>
                                        <th className="px-6 py-4 text-right text-xs font-bold text-neutral-700 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-200">
                                    {products.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-12 text-center">
                                                <ImageIcon size={48} className="mx-auto text-neutral-300 mb-3" />
                                                <p className="text-neutral-500 font-medium">No products found</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        products.map((product) => (
                                            <tr key={product.productId || product.id} className="hover:bg-neutral-50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={getImageUrl(product.imageUrl)}
                                                            alt={product.name}
                                                            className="w-12 h-12 rounded-lg object-cover border border-neutral-200"
                                                        />
                                                        <div>
                                                            <p className="font-medium text-neutral-900">{product.name}</p>
                                                            <p className="text-sm text-neutral-500 line-clamp-1">{product.description}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="font-bold text-neutral-900">₹{product.price.toFixed(2)}</span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                                                        product.stock > 10
                                                            ? 'bg-green-100 text-green-700'
                                                            : product.stock > 0
                                                            ? 'bg-yellow-100 text-yellow-700'
                                                            : 'bg-red-100 text-red-700'
                                                    }`}>
                                                        {product.stock} units
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <button
                                                        onClick={() => handleEdit(product)}
                                                        className="inline-flex items-center gap-2 px-3 py-2 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors mr-2"
                                                    >
                                                        <Edit size={16} /> Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(product.productId || product.id)}
                                                        disabled={deleteLoading === (product.productId || product.id)}
                                                        className="inline-flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                                                    >
                                                        {deleteLoading === (product.productId || product.id) ? (
                                                            <Loader size={16} className="animate-spin" />
                                                        ) : (
                                                            <Trash2 size={16} />
                                                        )}
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl my-8 animate-in">
                        <div className="flex justify-between items-center p-6 border-b border-neutral-200 bg-neutral-50 sticky top-0">
                            <h3 className="text-xl font-bold text-neutral-900">
                                {currentProduct ? 'Edit Product' : 'Add Product'}
                            </h3>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-neutral-400 hover:text-neutral-600 transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto max-h-[calc(100vh-200px)]">
                            {/* Product Name */}
                            <div>
                                <label className="block text-sm font-bold text-neutral-900 mb-2">Product Name *</label>
                                <input
                                    name="name"
                                    defaultValue={currentProduct?.name || ""}
                                    required
                                    className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    placeholder="Enter product name"
                                />
                            </div>

                            {/* Price & Stock */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-neutral-900 mb-2">Price (₹) *</label>
                                    <input
                                        name="price"
                                        type="number"
                                        step="0.01"
                                        defaultValue={currentProduct?.price || ""}
                                        required
                                        className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        placeholder="0.00"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-neutral-900 mb-2">Stock *</label>
                                    <input
                                        name="stock"
                                        type="number"
                                        defaultValue={currentProduct?.stock || ""}
                                        required
                                        className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        placeholder="0"
                                    />
                                </div>
                            </div>

                            {/* Image Upload */}
                            <div>
                                <label className="block text-sm font-bold text-neutral-900 mb-2">Product Image</label>
                                <div className="space-y-3">
                                    {imagePreview && (
                                        <div className="relative w-full h-40 rounded-lg overflow-hidden border-2 border-neutral-200 shadow-sm">
                                            <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setImagePreview("");
                                                    setImageFile(null);
                                                }}
                                                className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    )}
                                    <label
                                        htmlFor="product-image-upload"
                                        className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-neutral-300 rounded-lg cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition-all"
                                    >
                                        <Upload size={24} className="text-neutral-400 mb-2" />
                                        <span className="text-sm font-medium text-neutral-700">Click to upload image</span>
                                        <span className="text-xs text-neutral-500">PNG, JPG, WebP up to 5MB</span>
                                        <input
                                            id="product-image-upload"
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-bold text-neutral-900 mb-2">Description *</label>
                                <textarea
                                    name="description"
                                    defaultValue={currentProduct?.description || ""}
                                    required
                                    rows="3"
                                    className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                                    placeholder="Enter product description"
                                />
                            </div>

                            {/* Actions */}
                            <div className="pt-4 flex gap-3 justify-end border-t border-neutral-200">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-5 py-2 border border-neutral-300 rounded-lg hover:bg-neutral-50 text-neutral-700 font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all disabled:opacity-50 flex items-center gap-2"
                                >
                                    {submitting ? (
                                        <>
                                            <Loader size={16} className="animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        `${currentProduct ? 'Update' : 'Create'}`
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductManagement;

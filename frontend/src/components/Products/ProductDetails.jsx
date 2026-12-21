import { useEffect, useState } from "react"
import { toast } from "sonner"
import ProductGrid from "./ProductGrid"
import { useParams } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { fetchProductDetails, fetchSimilarProducts } from "../../../redux/slices/productSlice"
import { addToCart } from "../../../redux/slices/cartSlice"

const ProductDetails = ({ sectionTitle, productId }) => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const { selectedProduct, loading, error, similarProducts } = useSelector((state) => state.products);
    const { user, guestId } = useSelector((state) => state.auth);
    const [mainImage, setMainImage] = useState('')
    const [quantity, setQuantity] = useState(1);
    const [selectedColor, setSelectedColor] = useState('');
    const [selectedSize, setSelectedSize] = useState('');
    const [isButtonDisabled, setIsButtonDisabled] = useState(false);

    const productFetchId = productId || id;

    useEffect(() => {
        if (productFetchId) {
            dispatch(fetchProductDetails(productFetchId));
            dispatch(fetchSimilarProducts({ id: productFetchId }));
        }
    }, [dispatch, productFetchId]);

    const handleImageClick = (image) => {
        setMainImage(image)
    }

    const handleQuantityChange = (action) => {
        if (action === 'increment') {
            setQuantity(quantity + 1);
        } else if (action === 'decrement' && quantity > 1) {
            setQuantity(quantity - 1);
        }
    }

    const handleAddToCart = async () => {
        if (!selectedColor || !selectedSize) {
            toast.error("Please select a color and size before adding to cart.", {
                duration: 2000,
            });
            return;
        }
        setIsButtonDisabled(true);
        try {
            await dispatch(addToCart({
                productId: productFetchId,
                quantity,
                size: selectedSize,
                color: selectedColor,
                guestId: user ? undefined : guestId,
                userId: user?._id,
            })).unwrap();

            toast.success("Product added to cart!", { duration: 1000 });
        } catch (error) {
            toast.error(error?.message || "Unable to add product to cart.", { duration: 2500 });
        } finally {
            setIsButtonDisabled(false);
        }
    }

    useEffect(() => {
        if (selectedProduct?.images?.length > 0) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setMainImage(selectedProduct.images[0].url)
        }
    }, [selectedProduct])

    if (loading) {
        return <p className="text-center">Loading...</p>
    }
    if (error) {
        return <p className="text-center">Error:{error}</p>
    }

    return (
        <>
            <section className="product-details py-4 py-lg-6">
                {
                    selectedProduct && (
                        <div className="max-w-6xl mx-auto px-3">
                            {
                                sectionTitle &&
                                <div className="section-header">
                                    <h2 className="section-title text-3xl font-bold text-center mb-4">{sectionTitle}</h2>
                                </div>
                            }
                            <div className="product-details-wrapper flex flex-col md:flex-row gap-4">
                                <div className="md:w-3/5 lg:w-1/2 product-details-left flex flex-col md:flex-row gap-2">
                                    <div className="product-thumb flex md:flex-col gap-2 order-2 md:order-0 overflow-x-auto scrollbar-hide md:overflow-x-hidden md:overflow-y-auto">
                                        {selectedProduct.images.map((image, index) => (
                                            <div className={`product-thumb-item rounded-lg overflow-hidden border ${mainImage === image.src ? "border-black" : "border-gray-300"}`} key={index} onClick={() => handleImageClick(image.src)}>
                                                <img src={image.url} alt={image.alt || `Product thumb ${index + 1}`} className="w-20 h-20 object-cover object-center cursor-pointer" />
                                            </div>
                                        ))}
                                    </div>
                                    <div className="product-image-main rounded-lg overflow-hidden">
                                        <img src={mainImage} alt="Main Product" className="w-full h-full object-cover object-center" />
                                    </div>
                                </div>
                                <div className="md:w-2/5 lg:w-1/2 product-details-right flex flex-col gap-4">
                                    <h2 className="text-2xl md:text-3xl font-semibold">{selectedProduct.name}</h2>
                                    <div className="product-price flex items-center gap-4">
                                        <span className="text-xl font-bold text-gray-600">${selectedProduct.price}</span>
                                        <span className="text-gray-500 line-through">${selectedProduct.originalPrice}</span>
                                    </div>
                                    <p className="text-gray-600">{selectedProduct.description}</p>
                                    <div className="product-colors">
                                        <p className="text-gray-700">Colors:</p>
                                        <div className="colors flex items-center gap-2 mt-2">
                                            {selectedProduct.colors.map((color) => (
                                                <button className={`inline-block w-6 h-6 rounded-full cursor-pointer border-3 border-white transition ease-in duration-200 ${selectedColor === color ? "ring ring-rose-500" : ""}`} key={color} onClick={() => setSelectedColor(color)} style={{ backgroundColor: color.toLocaleLowerCase(), filter: "brightness(0.9)" }}></button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="product-sizes">
                                        <p className="text-gray-700">Sizes:</p>
                                        <div className="sizes flex items-center gap-2 mt-2">
                                            {selectedProduct.sizes.map((size) => (
                                                <button className={`inline-block text-sm font-semibold px-4 py-2 rounded border border-gray-300 cursor-pointer transition ease-in duration-200 ${selectedSize === size ? "bg-black text-white" : ""}`} key={size} onClick={() => setSelectedSize(size)}>{size}</button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="product-quantity">
                                        <p className="text-gray-700">Quantity:</p>
                                        <div className="quantity flex items-center gap-2 mt-2">
                                            <button onClick={() => handleQuantityChange("decrement")} className="text-gray-600 px-3 py-1 border border-gray-300 cursor-pointer rounded bg-gray-200 hover:bg-gray-100 transition ease-in duration-200">-</button>
                                            <span className="text-gray-600 px-2 py-1">{quantity}</span>
                                            <button onClick={() => handleQuantityChange("increment")} className="text-gray-600 px-3 py-1 border border-gray-300 cursor-pointer rounded bg-gray-200 hover:bg-gray-100 transition ease-in duration-200">+</button>
                                        </div>
                                    </div>
                                    <div className="product-actions flex items-center gap-2">
                                        <button onClick={handleAddToCart} disabled={isButtonDisabled} className={`bg-black text-white px-6 py-2 rounded text-lg hover:shadow-lg transition ease-in duration-200 w-full ${isButtonDisabled ? "opacity-70 cursor-not-allowed" : "cursor-pointer"}`}>{isButtonDisabled ? "Adding..." : "Add to Cart"}</button>
                                    </div>
                                    <div className="product-meta">
                                        <h3 className="text-gray-700 font-semibold mb-2">Characteristics:</h3>
                                        <table className="w-full text-sm text-left text-gray-500">
                                            <tbody>
                                                <tr>
                                                    <td className="text-gray-700 py-1">Brand:</td>
                                                    <td className="py-1">{selectedProduct.brand}</td>
                                                </tr>
                                                <tr>
                                                    <td className="text-gray-700 py-1">Material:</td>
                                                    <td className="py-1">{selectedProduct.material}</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                }
            </section>
            <ProductGrid products={similarProducts} sectionTitle="You May Also Like" width="max-w-6xl" />
        </>
    )
}

export default ProductDetails
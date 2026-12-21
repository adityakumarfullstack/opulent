import { RiDeleteBin3Line } from "react-icons/ri"
import { useDispatch } from "react-redux"
import { removeFromCart, updateCartItemQuantity } from "../../../redux/slices/cartSlice";


const CartContents = ({ cart, userId, guestId }) => {
    const dispatch = useDispatch();
    const cartItems = cart?.cartItems ?? [];

    // Handle adding & subtracting to cart
    const handleQuantityChange = (productId, delta, quantity, size, color) => {
        const newQuantity = quantity + delta;
        if (newQuantity >= 1) {
            dispatch(updateCartItemQuantity({
                productId, quantity: newQuantity, guestId, userId, size, color,
            }));
        }
    };

    const handleRemoveFromCart = (productId, size, color) => {
        dispatch(removeFromCart({ productId, guestId, userId, size, color }));
    }

    return (
        <div>
            {
                cartItems.map((product) => (
                    <div
                        key={`${product.productId}-${product.size}-${product.color}`}
                        className="flex items-center justify-between py-4 border-b border-gray-200"
                    >
                        <div className="flex items-center space-x-3">
                            <div className="product-image">
                                <img src={product.image} alt={product.name} className="w-20 h-24 object-cover rounded" />
                            </div>
                            <div className="product-details">
                                <h3 className="text-lg font-semibold">{product.name}</h3>
                                <p className="text-sm text-gray-600">Size: {product.size} | Color: {product.color}</p>
                                <div className="quantity flex items-center mt-2">
                                    <button onClick={() => { handleQuantityChange(product.productId, -1, product.quantity, product.size, product.color) }} type="button" className="border border-gray-300 rounded px-3 py-1 text-lg font-medium">-</button>
                                    <span className="mx-3">{product.quantity}</span>
                                    <button onClick={() => { handleQuantityChange(product.productId, 1, product.quantity, product.size, product.color) }} type="button" className="border border-gray-300 rounded px-3 py-1 text-lg font-medium">+</button>
                                </div>
                            </div>
                        </div>
                        <div className="product-price text-right">
                            <p className=" font-medium">${product.price}</p>
                            <button onClick={() => { handleRemoveFromCart(product.productId, product.size, product.color) }} type="button">
                                <RiDeleteBin3Line className="inline-block h-6 w-6 text-red-600" />
                            </button>
                        </div>
                    </div>
                ))
            }
        </div>
    )
}

export default CartContents
import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true },
    size: { type: String, required: true },
    color: { type: String, required: true },
    quantity: { type: Number, required: true, default: 1 },
}, { _id: false });

const cartSchema = new mongoose.Schema({
    // Exactly one owner is expected: either a logged-in user or a guest.
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
        required: function () { return !this.guestId; },
    },
    guestId: {
        type: String,
        default: null,
        required: function () { return !this.user; },
    },
    cartItems: [cartItemSchema],
    totalPrice: { type: Number, required: true, default: 0 },
}, { timestamps: true });

const Cart = mongoose.model("Cart", cartSchema);
export default Cart;

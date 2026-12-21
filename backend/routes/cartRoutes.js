import express from 'express';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Helper function to get the cart for a guest or a logged-in user
const getCart = async (guestId, userId) => {
    // Prefer the authenticated user's cart when both IDs are present.
    if (userId) return Cart.findOne({ user: userId });
    if (guestId) return Cart.findOne({ guestId });
    return null;
};

// @route POST /api/cart
// @desc Add a product to the cart for a guest or a logged-in user
// @access Public
router.post('/', async (req, res) => {
    try {
        const { productId, size, color, quantity, guestId, userId } = req.body;
        if (!userId && !guestId) {
            return res.status(400).json({ message: 'A guestId or userId is required' });
        }
        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({ message: 'Quantity must be a positive integer' });
        }
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // Determine if the user is a guest or a logged-in user
        let cart = await getCart(guestId, userId);

        // If the cart exists, update it
        if (cart) {
            const productIndex = cart.cartItems.findIndex(item => item.productId.toString() === productId && item.size === size && item.color === color);
            if (productIndex !== -1) {
                cart.cartItems[productIndex].quantity += quantity;
            } else {
                cart.cartItems.push({ productId, name: product.name, image: product.images?.[0]?.url, price: product.price, size, color, quantity });
            }
            cart.totalPrice = cart.cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
            await cart.save();
            return res.status(200).json(cart);
        } else {
            // If the cart doesn't exist, create a new one
            const newCart = await Cart.create({
                user: userId || null,
                guestId: userId ? null : (guestId || "guest_" + new Date().getTime()),
                cartItems: [{ productId, name: product.name, image: product.images[0].url, price: product.price, size, color, quantity }],
                totalPrice: product.price * quantity
            })
            return res.status(201).json(newCart);
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route PUT /api/cart
// @desc Update the quantity of a product in the cart for a guest or a logged-in user
// @access Public
router.put('/', async (req, res) => {
    try {
        const { productId, size, color, quantity, guestId, userId } = req.body;
        let cart = await getCart(guestId, userId);
        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }
        const productIndex = cart.cartItems.findIndex(item => item.productId.toString() === productId && item.size === size && item.color === color);
        if (productIndex > -1) {
            if (quantity > 0) {
                cart.cartItems[productIndex].quantity = quantity;
            } else {
                cart.cartItems.splice(productIndex, 1);
            }
            cart.totalPrice = cart.cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
            await cart.save();
            return res.status(200).json(cart);
        } else {
            return res.status(404).json({ message: 'Product not found in cart' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
})

// @route DELETE /api/cart
// @desc Remove a product from the cart
// @access Public
router.delete('/', async (req, res) => {
    try {
        const { productId, size, color, guestId, userId } = req.body;
        let cart = await getCart(guestId, userId);
        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }
        const productIndex = cart.cartItems.findIndex(item => item.productId.toString() === productId && item.size === size && item.color === color);
        if (productIndex > -1) {
            cart.cartItems.splice(productIndex, 1);
            cart.totalPrice = cart.cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
            await cart.save();
            return res.status(200).json(cart);
        } else {
            return res.status(404).json({ message: 'Product not found in cart' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
})

// @route GET /api/cart
// @desc Get the cart of a guest or a logged-in user
// @access Public
router.get('/', async (req, res) => {
    try {
        const { guestId, userId } = req.query;
        let cart = await getCart(guestId, userId);
        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }
        return res.status(200).json(cart);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
})

// @route POST /api/cart/merge
// @desc Merge a guest cart into the authenticated user's cart
// @access Private
router.post('/merge', protect, async (req, res) => {
    try {
        const { guestId } = req.body;
        if (!guestId) {
            return res.status(400).json({ message: 'guestId is required' });
        }

        const guestCart = await Cart.findOne({ guestId });
        const userCart = await Cart.findOne({ user: req.user._id });

        if (!guestCart) {
            if (userCart) return res.status(200).json(userCart);
            return res.status(404).json({ message: 'Guest cart not found' });
        }

        if (!userCart) {
            guestCart.user = req.user._id;
            guestCart.guestId = null;
            await guestCart.save();
            return res.status(200).json(guestCart);
        }

        guestCart.cartItems.forEach((item) => {
            const existingIndex = userCart.cartItems.findIndex((userItem) =>
                userItem.productId.toString() === item.productId.toString() &&
                userItem.size === item.size &&
                userItem.color === item.color
            );

            if (existingIndex > -1) {
                userCart.cartItems[existingIndex].quantity += item.quantity;
            } else {
                userCart.cartItems.push(item);
            }
        });

        userCart.totalPrice = userCart.cartItems.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );

        await userCart.save();
        await Cart.deleteOne({ _id: guestCart._id });
        return res.status(200).json(userCart);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Server error' });
    }
});

export default router;
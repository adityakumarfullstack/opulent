import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const cartUrl = `${import.meta.env.VITE_BACKEND_URL}/api/cart`;

// Helper Function to load cart from localStorage
// Backend cart documents use `cartItems`. Normalize older local storage data too.
const loadCartFromStorage = () => {
    try {
        const storedCart = localStorage.getItem("cart");
        if (!storedCart) return { cartItems: [] };

        const parsedCart = JSON.parse(storedCart);
        return {
            ...parsedCart,
            cartItems: parsedCart.cartItems ?? parsedCart.products ?? [],
        };
    } catch (error) {
        console.error("Could not load cart from localStorage:", error);
        return { cartItems: [] };
    }
};

// Helper Function to save cart to localStorage
const saveCartToStorage = (cart) => {
    localStorage.setItem("cart", JSON.stringify(cart));
};

const getApiError = (error) =>
    error.response?.data ?? { message: error.message || "Cart request failed" };

// Fetch cart for a user or guest
export const fetchCart = createAsyncThunk("cart/fetchCart", async ({ userId, guestId }, { rejectWithValue }) => {
        try {
            const response = await axios.get(cartUrl, { params: { userId, guestId } });
            return response.data;
        } catch (error) {
            console.error("Failed to fetch cart:", error);
            return rejectWithValue(getApiError(error));
        }
    }
);

// Add an item to the cart for a user or guest
export const addToCart = createAsyncThunk("cart/addToCart", async ({ productId, quantity, size, color, guestId, userId }, { rejectWithValue }) => {
        try {
            const response = await axios.post(cartUrl, {
                productId, quantity, size, color, guestId, userId,
            });
            return response.data;
        } catch (error) {
            console.error("Failed to add item to cart:", error);
            return rejectWithValue(getApiError(error));
        }
    }
);
// Update the quantity of an item in the cart
export const updateCartItemQuantity = createAsyncThunk("cart/updateCartItemQuantity", async ({ productId, quantity, size, color, guestId, userId }, { rejectWithValue }) => {
        try {
            const response = await axios.put(cartUrl, {
                productId, quantity, size, color, guestId, userId,
            });
            return response.data;
        } catch (error) {
            console.error("Failed to update cart item:", error);
            return rejectWithValue(getApiError(error));
        }
    }
);

// Remove an item from the cart
export const removeFromCart = createAsyncThunk("cart/removeFromCart", async ({ productId, size, color, guestId, userId }, { rejectWithValue }) => {
        try {
            const response = await axios.delete(cartUrl, {
                data: { productId, size, color, guestId, userId },
            });
            return response.data;
        } catch (error) {
            console.error("Failed to remove cart item:", error);
            return rejectWithValue(getApiError(error));
        }
    }
);


// Merge guest cart into user cart
export const mergeCart = createAsyncThunk("cart/mergeCart", async ({ guestId }, { rejectWithValue }) => {
        try {
            const response = await axios.post(`${cartUrl}/merge`, { guestId }, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("userToken")}`,
                },
            });
            return response.data;
        } catch (error) {
            console.error("Failed to merge cart:", error);
            return rejectWithValue(getApiError(error));
        }
    }
);

const cartSlice = createSlice({
    name: "cart",
    initialState: {
        cart: loadCartFromStorage(),
        loading: false,
        error:null,
    },
    reducers: {
        clearCart: (state) => {
            state.cart = { cartItems: [] };
            localStorage.removeItem("cart");
        },
    },
    extraReducers: (builder) => {
        const applyCart = (state, action) => {
            state.loading = false;
            state.cart = action.payload;
            saveCartToStorage(action.payload);
        };
        const setError = (state, action, fallback) => {
            state.loading = false;
            state.error = action.payload?.message || action.error?.message || fallback;
        };

        builder
            .addCase(fetchCart.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchCart.fulfilled, applyCart)
            .addCase(fetchCart.rejected, (state, action) => setError(state, action, "Failed to fetch cart"))
            .addCase(addToCart.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(addToCart.fulfilled, applyCart)
            .addCase(addToCart.rejected, (state, action) => setError(state, action, "Failed to add to cart"))
            .addCase(updateCartItemQuantity.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(updateCartItemQuantity.fulfilled, applyCart)
            .addCase(updateCartItemQuantity.rejected, (state, action) => setError(state, action, "Failed to update cart item"))
            .addCase(removeFromCart.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(removeFromCart.fulfilled, applyCart)
            .addCase(removeFromCart.rejected, (state, action) => setError(state, action, "Failed to remove cart item"))
            .addCase(mergeCart.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(mergeCart.fulfilled, applyCart)
            .addCase(mergeCart.rejected, (state, action) => setError(state, action, "Failed to merge cart"));
    },
})

export const { clearCart } = cartSlice.actions;
export default cartSlice.reducer;
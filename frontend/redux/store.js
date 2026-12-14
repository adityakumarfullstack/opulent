import { configureStore } from '@reduxjs/toolkit';
import authReducer from "./slices/authSlice.js"
import productReducer from "./slices/productSlice.js"

const store = configureStore({
    reducer: {
        auth: authReducer,
        products: productReducer,
    },
})

export default store;
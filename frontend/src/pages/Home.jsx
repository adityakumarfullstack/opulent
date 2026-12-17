import { useEffect, useState } from "react"
import FeaturedCollection from "../components/Products/FeaturedCollection"
import GenderCollectionSection from "../components/Products/GenderCollectionSection"
import NewArrivals from "../components/Products/NewArrivals"
import ProductDetails from "../components/Products/ProductDetails"
import ProductGrid from "../components/Products/ProductGrid"
import FeaturesSection from "../components/UiLayout/FeaturesSection"
import Hero from "../components/UiLayout/Hero"
import { useDispatch, useSelector } from "react-redux"
import { fetchProductsByFilters } from "../../redux/slices/productSlice"
import axios from "axios"

const Home = () => {
    const dispatch = useDispatch();
    const { products, loading, error } = useSelector((state) => state.products);
    const [bestSellerProduct, setBestSellerProduct] = useState(null);

    useEffect(() => {
        // Fetch products for a specific collection
        dispatch(fetchProductsByFilters({
            gender: "Women",
            category: "Bottom Wear",
            limit: 8,
        }))

        // Fetch best seller products
        const fetchBestSeller = async () => {
            try {
                const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/products/best-seller`);
                setBestSellerProduct(response.data);
            } catch (error) {
                console.error(error);
            }
        }
        fetchBestSeller();
    }, [dispatch]);

    return (
        <>
            <Hero />
            <GenderCollectionSection />
            <NewArrivals />
            {bestSellerProduct ? (<ProductDetails sectionTitle="Best Seller" productId={bestSellerProduct._id} />) : (<p className="text-center">Loading best seller product...</p>)}
            <ProductGrid sectionTitle="Top Wears for Women" products={products} loading={loading} error={error} />
            <FeaturedCollection />
            <FeaturesSection />
        </>
    )
}

export default Home
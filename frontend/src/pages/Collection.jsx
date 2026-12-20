import { useEffect, useRef, useState } from "react"
import { FaFilter } from "react-icons/fa"
import FilterSidebar from "../components/Products/FilterSidebar"
import SortOptions from "../components/Products/SortOptions"
import ProductGrid from "../components/Products/ProductGrid"
import { useParams, useSearchParams } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { fetchProductsByFilters } from "../../redux/slices/productSlice"

const Collection = () => {
    const { collection } = useParams();
    const [searchParams] = useSearchParams();
    const dispatch = useDispatch();
    const { products, loading, error } = useSelector((state) => state.products);
    const queryParams = Object.fromEntries([...searchParams]);

    const sidebarRef = useRef(null)
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)

    useEffect(() => {
        dispatch(fetchProductsByFilters({ collection, ...queryParams }));
    }, [dispatch, collection, searchParams.toString()]);

    const toggleSidebar = () => {
        setIsSidebarOpen(prev => !prev);
    }

    const handleClickOutside = (event) => {
        // Check if the click event occurred outside the sidebar
        if (sidebarRef.current && !sidebarRef.current.contains(event.target)) {
            setIsSidebarOpen(false)
        }
    }

    useEffect(() => {
        // Add a click event listener to the document
        document.addEventListener("click", handleClickOutside)
        // Clean up the event listener when the component unmounts
        return () => {
            document.removeEventListener("click", handleClickOutside);
        };
    }, []);



    return (
        <section className="collection-page py-10 lg:py-16">
            <div className="container">
                <div className="flex flex-col lg:flex-row gap-3">

                    {/* Filter Sidebar */}
                    <div className={`filter-sidebar-parent ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} fixed top-0 left-0 bottom-0 w-2/3 md:w-2/5 lg:w-1/4 lg:max-w-[300px] h-full overflow-y-auto bg-white z-50 transition-transform ease-in-out duration-300 lg:translate-x-0 lg:static shadow-lg lg:shadow-none`} ref={sidebarRef}>
                        <FilterSidebar />
                    </div>

                    {/* Product List */}
                    <div className="product-list flex-1 p-4">
                        <h2 className="text-2xl font-bold mb-4 text-center lg:text-left">
                            {queryParams.gender
                                ? `${queryParams.gender}'s Collection`
                                : queryParams.category || 'All Collection'}
                        </h2>
                        <div className="collection-actions flex items-center justify-between lg:justify-end">
                            <div className="btn-parent lg:hidden">
                                <button type="button" onClick={(event) => { event.stopPropagation(); toggleSidebar(); }} className="flex-center gap-2 border border-gray-300 px-4 py-2 text-sm"><FaFilter /> Filter</button>
                            </div>
                            <div className="sort-options-parent">
                                <SortOptions />
                            </div>
                        </div>
                        <ProductGrid products={products} loading={loading} error={error} />
                    </div>
                </div>
            </div>
        </section>
    )
}

export default Collection
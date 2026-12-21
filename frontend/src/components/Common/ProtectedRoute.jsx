import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

// Routes accessible only to authenticated users
const ProtectedRoute = () => {
    const { user } = useSelector((state) => state.auth);

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
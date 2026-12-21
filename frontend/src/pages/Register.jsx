import { useEffect, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom";
import registerImage from '../assets/register.webp'
import { registerUser } from "../../redux/slices/authSlice";
import { useDispatch, useSelector } from "react-redux";
import { mergeCart } from "../../redux/slices/cartSlice";

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const { user, guestId } = useSelector((state) => state.auth);
    const { cart } = useSelector((state) => state.cart);

    // Get redirect parameter and check if it's checkout or something else
    const redirect = new URLSearchParams(location.search).get("redirect") || "/";
    const isCheckoutRedirect = redirect.includes("checkout");

    useEffect(() => {
        if (user) {
            if (cart?.products.length > 0 && guestId) {
                dispatch(mergeCart({ guestId, user })).then(() => {
                    navigate(isCheckoutRedirect ? "/checkout" : '/');
                })
            }
        } else {
            return;
        }
    }, [user, guestId, cart, navigate, isCheckoutRedirect, dispatch]);

    const handleRegister = (e) => {
        e.preventDefault();
        dispatch(registerUser({ name, email, password }))
    }

    return (
        <section className="register-page">
            <div className="flex gap-3 px-3 md:px-0">
                <div className="register-left w-full md:w-1/2 flex flex-center py-8 lg:py-12">
                    <div className="register-left-content border border-gray-200 p-8 shadow rounded-lg">
                        <div className="left-header text-center">
                            <h3 className='text-lg font-medium mb-1'>Opulent</h3>
                            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2">Hey there!</h2>
                            <p className="text-gray-600 mb-4">Please enter your username and password to login.</p>
                        </div>
                        <form onSubmit={handleRegister} className="flex flex-col gap-4">
                            <div className="form-group">
                                <label htmlFor="name" className="form-label">Name</label>
                                <input type="text" value={name} onChange={(e) => setName(e.target.value)} id="name" className="form-input" placeholder="Enter your name" />
                            </div>
                            <div className="form-group">
                                <label htmlFor="email" className="form-label">Email</label>
                                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} id="email" className="form-input" placeholder="Enter your email address" />
                            </div>
                            <div className="form-group">
                                <label htmlFor="password" className="form-label">Password</label>
                                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} id="password" className="form-input" placeholder="Enter your password" />
                            </div>
                            <button type="submit" className="btn-black">Sign Up</button>
                        </form>
                        <div className="left-bottom text-center">
                            <p className="text-sm text-gray-600 mt-4">Already have an account? <Link to={`/login?redirect=${encodeURIComponent(redirect)}`} className="text-black font-medium hover:underline">Sign in</Link></p>
                        </div>
                    </div>
                </div>
                <div className="register-right hidden md:block w-1/2 bg-gray-800">
                    <div className="register-right-content h-full flex items-center justify-center">
                        <img src={registerImage} alt="register image" className="h-[750px] w-full object-cover" />
                    </div>
                </div>
            </div>
        </section>
    )
}

export default Register
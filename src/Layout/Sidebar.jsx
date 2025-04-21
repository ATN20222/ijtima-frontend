import { Link } from "react-router-dom";
import "./Sidebar.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faHome,
    faBook,
    faUsers,
    faSignInAlt, faBars, faTimes, faCalendarDay,
    faAngleRight,
    faAngleLeft
} from "@fortawesome/free-solid-svg-icons";

function Sidebar({ isCollapsed, setIsCollapsed, onLogout }) {
    const toggleSidebar = () => {
        setIsCollapsed(!isCollapsed);
    };

    return (
        <div className={`sidebar bg-light ${isCollapsed ? "collapsed" : ""}`}>
            <button onClick={toggleSidebar} className="btn btn-success toggle-btn">
                <FontAwesomeIcon icon={isCollapsed ? faAngleRight : faAngleLeft} />
            </button>
            {!isCollapsed ? (
                // <div className="sidebar-heading text-center text-white mt-4">EasyLife</div>
                <></>
            ) : (
                <div className="mt-5 mb-5 h-15"></div>
            )}
            <ul className="nav flex-column mt-5 SidbarUl">
                <li className="nav-item">
                    <Link
                        onClick={() => setIsCollapsed(true)}
                        to="/"
                        className={`nav-link text-white ${isCollapsed ? "text-center" : ""}`}
                    >
                        <FontAwesomeIcon icon={faHome} className="me-2" />
                        <span className={isCollapsed ? "d-none" : ""}>Home</span>
                    </Link>
                </li>
                <li className="nav-item">
                    <Link
                        onClick={() => setIsCollapsed(true)}
                        to="/MeetingList"
                        className={`nav-link text-white ${isCollapsed ? "text-center" : ""}`}
                    >
                        <FontAwesomeIcon icon={faCalendarDay} className="me-2" />
                        <span className={isCollapsed ? "d-none" : ""}>Meetings</span>
                    </Link>
                </li>
                <li className="nav-item">
                    <Link
                        onClick={() => setIsCollapsed(true)}
                        to="/MeetingList"
                        className={`nav-link text-white ${isCollapsed ? "text-center" : ""}`}
                    >
                        <FontAwesomeIcon icon={faBook} className="me-2" />
                        <span className={isCollapsed ? "d-none" : ""}>Documents</span>
                    </Link>
                </li>
                <li className="nav-item">
                    <Link
                        onClick={() => setIsCollapsed(true)}
                        to="/users"
                        className={`nav-link text-white ${isCollapsed ? "text-center" : ""}`}
                    >
                        <FontAwesomeIcon icon={faUsers} className="me-2" />
                        <span className={isCollapsed ? "d-none" : ""}>Users</span>
                    </Link>
                </li>

                <li className="nav-item">
                    <Link
                        to="/"
                        className={`nav-link text-white ${isCollapsed ? "text-center" : ""}`}
                        onClick={(e) => {
                            e.preventDefault(); // Prevent navigation
                            onLogout();
                        }}
                    >
                        <FontAwesomeIcon icon={faSignInAlt} className="me-2" />
                        <span className={isCollapsed ? "d-none" : ""}>Logout</span>
                    </Link>
                </li>
            </ul>
        </div>
    );
}

export default Sidebar;

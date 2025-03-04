import { Card, Tabs, Tab } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "./AuthPage.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEnvelope, faLock, faBuilding } from "@fortawesome/free-solid-svg-icons";
import Logo from "../../Assets/Images/Logo.png";
import { useEffect, useMemo, useState } from "react";
import { Facebook, Google } from "react-bootstrap-icons";
import { faFacebook, faGithub, faGoogle } from "@fortawesome/free-brands-svg-icons";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim"; // if you are going to use `loadSlim`, install the "@tsparticles/slim" package too.
import { useNavigate } from "react-router-dom";
import { AuthService } from "../../Services/Api";

export default function AuthPage({ setIsAuthenticated }) {
    const [_, setMode] = useState("login");
    const [init, setInit] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [companyName, setCompanyName] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        initParticlesEngine(async (engine) => {

          await loadSlim(engine);
        }).then(() => {
          setInit(true);
        });
      }, []);
      const particlesLoaded = (container) => {
        console.log(container);
      };
      const options = useMemo(
        () => ({
          background: {
            color: {
              value: "#ffffff",
            },
          },
          fpsLimit: 144,
          interactivity: {
            events: {
              onClick: {
                enable: true,
                mode: "push",
              },
              onHover: {
                enable: true,
                mode: "repulse",
              },
            },
            modes: {
              push: {
                quantity:5,
              },
              repulse: {
                distance: 200,
                duration: 0.4,
              },
            },
          },
          particles: {
            color: {
              value: "#42b783",
            },
            links: {
              color: "#42b783",
              distance: 150,
              enable: true,
              opacity:0.4,
              width: 1,
            },
            move: {
              direction: "none",
              enable: true,
              outModes: {
                default: "bounce",
              },
              random: false,
              speed: 4,
              straight: false,
            },
            number: {
              density: {
                enable: true,
              },
              value: 120,
            },
            opacity: {
              value: 0.5,
            },
            shape: {
              type: "circle",
            },
            size: {
              value: { min: 1, max: 5 },
            },
          },
          detectRetina: true,
        }),
        [],
      );
      const navigate = useNavigate();

      const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        
        try {
            const response = await AuthService.Login(email,password);
            localStorage.setItem("isAuthenticated", 1);
            localStorage.setItem('isAuthenticated', '1'); // Store as a string
            setIsAuthenticated(true);

            navigate("/home");
        } catch (err) {
            setError(err.response?.data?.message || "Login failed. Please try again.");
        } finally {
            setLoading(false);
        }
      };

    // Handle Registration
    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await AuthService.RegisterApi(companyName,email,password);
            localStorage.setItem("isAuthenticated", 1);
            alert("Registration successful! Please login.");
            setMode("login"); // Switch to login tab
        } catch (err) {
            setError(err.response?.data?.message || "Registration failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="d-flex vh-100 justify-content-center flex-column align-items-center bg-light">
            {init && (
                <Particles
                  id="tsparticles"
                  options={options}
                  container={particlesLoaded}
                />
              )}
            <Card className="shadow-md p-4 LoginCard">
                <Card.Header className="text-center bg-white border-0">
                    <img src={Logo} width="250px" alt="Logo" />
                </Card.Header>
                <Card.Body>
                    <Tabs
                        defaultActiveKey="login"
                        id="auth-tabs"
                        className="mb-3 d-flex justify-content-around Tabs"
                        onSelect={(k) => setMode(k)}
                    >
                        <Tab eventKey="login" title="Login">
                          
                            <form className="space-y-3" onSubmit={handleLogin}>
                            {error && <div className="alert alert-danger">{error}</div>}

                                <div className="input-group mb-3">
                                    <span className="input-group-text bg-white">
                                        <FontAwesomeIcon className="FormIcon" icon={faEnvelope} />
                                    </span>
                                    <input type="email" className="form-control" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />

                                </div>
                                <div className="input-group mb-3">
                                    <span className="input-group-text bg-white">
                                        <FontAwesomeIcon className="FormIcon" icon={faLock} />
                                    </span>
                                    <input type="password" className="form-control" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                                </div>
                                <button className="btn btn-success w-100" type="submit" disabled={loading} >{loading ? "Logging in..." : "Login"}</button>
                            </form>
                        </Tab>
                        <Tab eventKey="register" title="Register">
                            <form className="space-y-3">
                                <div className="input-group mb-3">
                                    <span className="input-group-text bg-white">
                                        <FontAwesomeIcon className="FormIcon" icon={faBuilding} />
                                    </span>
                                    <input type="text" className="form-control" placeholder="Company Name" />
                                </div>
                                <div className="input-group mb-3">
                                    <span className="input-group-text bg-white">
                                        <FontAwesomeIcon className="FormIcon" icon={faEnvelope} />
                                    </span>
                                    <input type="email" className="form-control" placeholder="Email" />
                                </div>
                                <div className="input-group mb-3">
                                    <span className="input-group-text bg-white">
                                        <FontAwesomeIcon className="FormIcon" icon={faLock} />
                                    </span>
                                    <input type="password" className="form-control" placeholder="Password" />
                                </div>
                                <button className="btn btn-success w-100">Register</button>
                            </form>
                        </Tab>
                    </Tabs>
                </Card.Body>
                <div className="mt-3 text-center">
                    <p>or sign in with</p>
                    <div className="d-flex justify-content-center">
                        <button className="btn btn-outline-success me-2">
                            <FontAwesomeIcon icon={faGoogle} />
                        </button>
                        <button className="btn btn-outline-primary me-2">
                            <FontAwesomeIcon icon={faFacebook} />
                        </button>
                        <button className="btn btn-outline-dark">
                            <FontAwesomeIcon icon={faGithub} />
                        </button>
                    </div>
                </div>
            </Card>

        </div>


    );
}

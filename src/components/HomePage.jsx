import React from "react";
import { useNavigate } from "react-router-dom";
import "../css/homepage.css";
import { useAuth } from "../auth/AuthContext";

const HomePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="home-container">
      {/* HERO SECTION */}
      <div className="hero">
        <h1 className="hero-title">
          🚀 Master Your Skills with Smart MCQ Exams
        </h1>

        <p className="hero-subtitle">
          Practice real-world questions, track your performance, and earn
          certificates.
        </p>

        <div className="hero-buttons">
          {!user ? (
            <>
              <button
                className="HomePage-btn primary"
                onClick={() => navigate("/register")}
              >
                Get Started Free
              </button>
              <button
                className="HomePage-btn secondary"
                onClick={() => navigate("/login")}
              >
                Partner Login
              </button>
            </>
          ) : (
            <button
              className="HomePage-btn primary"
              onClick={() => navigate("/user")}
            >
              User Dashboard
            </button>
          )}
        </div>
      </div>

      {/* FEATURES */}
      <div className="features">
        <div
          className="card"
          onClick={() => user && navigate("/user/DomainList")}
        >
          <h3>📚 Multiple Domains</h3>
          <p>Choose from various technologies and subjects.</p>
        </div>

        <div className="card" onClick={() => user && navigate("/user")}>
          <h3>📊 Real Analytics</h3>
          <p>Track your progress with detailed reports.</p>
        </div>

        <div
          className="card"
          onClick={() => user && navigate("/user/certificates")}
        >
          <h3>🏆 Certificates</h3>
          <p>Earn certificates after completing tests.</p>
        </div>

        <div
          className="card"
          onClick={() => user && navigate("/user/analytics")}
        >
          <h3>⚡ Smart Questions</h3>
          <p>Carefully MCQs to test real knowledge.</p>
        </div>
      </div>

      {/* CALL TO ACTION */}
      <div className="cta">
        <h2>Ready to test your knowledge?</h2>

        <button
          className="HomePage-btn primary dark"
          onClick={() => navigate("/user/DomainList")}
        >
          Take a Test
        </button>
      </div>
    </div>
  );
};

export default HomePage;

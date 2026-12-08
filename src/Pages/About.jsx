import React from "react";
import "./About.css";

const sections = [
  { id: "introduction", label: "Overview" },
  { id: "features", label: "Features" },
  { id: "data", label: "Data Stored" },
  { id: "engine", label: "Core Engine" },
  { id: "creator", label: "Creator" },
];

const features = [
  ["01", "Daily Check-in", "Employees submit daily information about workload, stress and their workplace experience."],
  ["02", "Burnout Prediction", "Analyzes workplace parameters and calculates an overall burnout risk score."],
  ["03", "Employee Dashboard", "Allows employees to submit check-ins and view their well-being information."],
  ["04", "HR Dashboard", "Helps HR teams monitor employee risk levels, check-ins and workplace trends."],
  ["05", "AI Assistant", "Provides explanations and practical suggestions based on available check-in information."],
  ["06", "Risk Monitoring", "Highlights employees who may need attention and supports preventive action."],
];

const dataGroups = [
  {
    number: "01",
    title: "Employee Information",
    items: ["Employee details", "Department information", "Profile information"],
  },
  {
    number: "02",
    title: "Daily Check-in Data",
    items: ["Stress and workload", "Overtime and meeting hours", "Energy and engagement", "Task delay and focus level", "Work pressure"],
  },
  {
    number: "03",
    title: "Risk Analysis Results",
    items: ["Overall risk score", "Risk classification", "Individual parameter scores", "Top contributing factors"],
  },
  {
    number: "04",
    title: "Account Information",
    items: ["Authentication information", "User roles", "Securely stored credentials"],
  },
];

const parameters = [
  "Stress Level",
  "Workload",
  "Overtime",
  "Energy Level",
  "Task Delay",
  "Meeting Hours",
  "Engagement",
  "Focus Level",
  "Work Pressure",
];

const flowSteps = [
  "Employee Check-in Data",
  "Parameter-wise Risk Calculation",
  "Weighted Risk Score Calculation",
  "Risk Level Classification",
  "Final Risk Result",
];

const outputs = [
  ["Risk Score", "Overall burnout risk percentage."],
  ["Risk Level", "Low, Medium or High classification."],
  ["Top Factors", "Three major contributing risk factors."],
  ["Individual Scores", "Risk score for each input parameter."],
];

const About = () => {
  return (
    <div className="about-page">
      <div className="about-glow about-glow-one" />
      <div className="about-glow about-glow-two" />

      <header className="about-navbar">
        <div className="about-nav-inner">
          <a href="#introduction" className="about-brand">
            BURNOUT<span>PREDICTOR</span>
          </a>

          <nav className="about-nav-links">
            {sections.map((section) => (
              <a key={section.id} href={`#${section.id}`}>
                {section.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="about-container">

        {/* Introduction */}

        <section id="introduction" className="about-hero about-section">
          <div className="hero-decoration">
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />
            <div className="hero-orbit orbit-three" />
            <div className="hero-orbit-center" />
          </div>

          <div className="hero-content">
            <span className="about-eyebrow">
              EMPLOYEE WELL-BEING PLATFORM
            </span>

            <h1>
              Burnout
              <span>Predictor.</span>
            </h1>

            <p className="hero-tagline">
              PREDICT. PREVENT. PROTECT.
            </p>

            <div className="about-line" />

            <p className="hero-description">
              Burnout Predictor is an employee well-being monitoring platform
              designed to identify early signs of workplace burnout. It
              collects daily employee check-in information and analyzes
              workplace factors to calculate burnout risk.
            </p>

            <p className="hero-description secondary">
              The platform helps employees understand their workplace
              well-being and enables HR teams to monitor risk patterns and
              take preventive action.
            </p>

            <a href="#features" className="about-primary-button">
              Explore Platform <span>→</span>
            </a>
          </div>
        </section>

        {/* Features */}

        <section id="features" className="about-section">
          <div className="about-heading">
            <span className="about-eyebrow">01 / PLATFORM CAPABILITIES</span>
            <h2>Features & Functions</h2>
            <p>
              Tools designed to support employee well-being and help HR teams
              understand workplace risk patterns.
            </p>
          </div>

          <div className="about-feature-grid">
            {features.map(([number, title, description]) => (
              <article className="about-feature-card" key={number}>
                <div className="feature-card-top">
                  <span>{number}</span>
                  <div />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Data Stored */}

        <section id="data" className="about-section">
          <div className="about-heading">
            <span className="about-eyebrow">02 / INFORMATION ARCHITECTURE</span>
            <h2>Data Stored</h2>
            <p>
              Information organized for employee management, daily check-ins
              and burnout risk analysis.
            </p>
          </div>

          <div className="about-data-grid">
            {dataGroups.map((group) => (
              <article className="about-data-card" key={group.number}>
                <span className="data-number">{group.number}</span>
                <h3>{group.title}</h3>
                <div className="data-divider" />

                {group.items.map((item) => (
                  <div className="data-item" key={item}>
                    <span />
                    {item}
                  </div>
                ))}
              </article>
            ))}
          </div>

          <div className="database-card">
            <div>
              <span className="about-eyebrow">DATABASE TECHNOLOGY</span>
              <h3>MongoDB</h3>
              <p>Used to store and manage platform information.</p>
            </div>
            <span className="database-label">DATABASE</span>
          </div>
        </section>

        {/* Core Engine */}

        <section id="engine" className="about-section">
          <div className="about-heading">
            <span className="about-eyebrow">03 / PREDICTION ARCHITECTURE</span>
            <h2>The Core Engine</h2>
            <p>
              The main calculation component of the platform. It processes
              employee check-in data and generates burnout risk results using
              predefined weights and formulas.
            </p>
          </div>

          <div className="engine-panel">
            <div className="engine-block">
              <div className="engine-title">
                <span>01</span>
                <h3>Input Parameters</h3>
              </div>

              <div className="parameter-list">
                {parameters.map((parameter, index) => (
                  <span key={parameter}>
                    <small>{String(index + 1).padStart(2, "0")}</small>
                    {parameter}
                  </span>
                ))}
              </div>
            </div>

            <div className="engine-divider" />

            <div className="engine-block">
              <div className="engine-title">
                <span>02</span>
                <h3>Calculation Process</h3>
              </div>

              <div className="engine-flow">
                {flowSteps.map((step, index) => (
                  <div className="flow-item" key={step}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <p>{step}</p>
                    {index !== flowSteps.length - 1 && (
                      <div className="flow-connector" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="engine-divider" />

            <div className="engine-block">
              <div className="engine-title">
                <span>03</span>
                <h3>Engine Output</h3>
              </div>

              <div className="output-grid">
                {outputs.map(([title, description], index) => (
                  <article className="output-card" key={title}>
                    <span>OUTPUT 0{index + 1}</span>
                    <h4>{title}</h4>
                    <p>{description}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Creator */}

        <section id="creator" className="about-section">
          <div className="about-heading centered">
            <span className="about-eyebrow">04 / DEVELOPER</span>
            <h2>About the Creator</h2>
          </div>

          <div className="creator-card">
            <div className="creator-background-ring ring-one" />
            <div className="creator-background-ring ring-two" />

            <div className="creator-content">
              <div className="creator-visual">
                <div className="creator-ring ring-outer" />
                <div className="creator-ring ring-middle" />
                <div className="creator-ring ring-inner" />

                <div className="creator-avatar">C</div>

                <span className="creator-dot dot-one" />
                <span className="creator-dot dot-two" />
              </div>

              <div className="creator-info">
                <span className="about-eyebrow">PROJECT CREATOR</span>
                <h3>codex8437</h3>
                <div className="creator-line" />

                <p>
                  Connect through professional and developer platforms.
                </p>

                <div className="creator-links">
                  <a
                    href="https://www.linkedin.com/in/punit-kumar-919361322"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LinkedIn <span>↗</span>
                  </a>

                  <a
                    href="https://github.com/codex8437"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub <span>↗</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="creator-footer">
              <span>DEVELOPER PROFILE</span>
              <span>CODEX8437</span>
            </div>
          </div>
        </section>

        <footer className="about-footer">
          <h3>BURNOUT PREDICTOR</h3>
          <p>PREDICT. PREVENT. PROTECT.</p>
        </footer>
      </main>
    </div>
  );
};

export default About;

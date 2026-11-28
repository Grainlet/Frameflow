import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import VideoWorkspace from "./components/VideoWorkspace";

const features = [
  { number: "01", title: "FRAME BY FRAME", className: "blue" },
  { number: "02", title: "PRECISE CAPTURE", className: "pink" },
  { number: "03", title: "FULL RESOLUTION", className: "orange" },
  { number: "04", title: "QUICK EXPORT", className: "green" }
];

function IntroAnimation({ onFinish, onError, isExiting, onAnimationEnd }) {
  return (
    <div
      className={`intro-overlay${isExiting ? " is-exiting" : ""}`}
      aria-label="FRAMEFLOW introduction"
      onAnimationEnd={onAnimationEnd}
    >
      <video
        className="intro-video"
        src="/assets/FrameFlow.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        controls={false}
        disablePictureInPicture
        onEnded={onFinish}
        onError={onError}
        aria-label="FRAMEFLOW intro animation"
      />
    </div>
  );
}

function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="/" aria-label="FRAMEFLOW home">
        <img
          className="brand-logo"
          src="/assets/FrameFlow.svg"
          alt="FRAMEFLOW"
        />
      </a>

      <nav aria-label="Main navigation">
        <ul className="nav-links">
          <li><a href="#workspace">Studio</a></li>
          <li><a href="#features">Features</a></li>
          <li><a href="#footer">About</a></li>
        </ul>
      </nav>

      <a className="header-button" href="#workspace">
        Open studio <ArrowRight size={13} />
      </a>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero">
      <h1>FIND YOUR<br />PERFECT FRAME</h1>
      <p>
        Explore every moment of your video, frame by frame.
        <br className="desktop-break" />
        Capture and save the exact shot you're looking for.
      </p>
      <a className="primary-button" href="#workspace">
        Start extracting <ArrowRight size={15} />
      </a>
    </section>
  );
}

function FeatureStrip() {
  return (
    <ul className="feature-strip" aria-label="FRAMEFLOW features">
      <li>FRAME-BY-FRAME CONTROL</li>
      <li>ORIGINAL RESOLUTION</li>
      <li>LOCAL PROCESSING</li>
      <li>PNG EXPORT</li>
    </ul>
  );
}

function Features() {
  return (
    <section className="feature-section" id="features">
      <h2>EVERY FRAME. TOTAL CONTROL.</h2>

      <ul className="feature-grid">
        {features.map((feature) => (
          <li className={`feature-card ${feature.className}`} key={feature.number}>
            <span className="feature-number">{feature.number}</span>
            <h3>{feature.title}</h3>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer" id="footer">
      <span>© {new Date().getFullYear()} FRAMEFLOW</span>
      <span>BUILT BY <strong>GOKUL S</strong></span>
      <a
        href="https://github.com/Grainlet"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Gokul's GitHub profile"
      >
        <span>GitHub</span>
        <ArrowUpRight size={15} />
      </a>
    </footer>
  );
}

export default function App() {
  // The intro plays on each fresh page load.
  // A failed or missing video is skipped.
  const [introState, setIntroState] = useState("playing");

  function finishIntro() {
    setIntroState("exiting");
  }

  return (
    <>
      {introState !== "done" && (
        <IntroAnimation
          isExiting={introState === "exiting"}
          onFinish={finishIntro}
          onError={() => setIntroState("done")}
          onAnimationEnd={() => {
            if (introState === "exiting") {
              setIntroState("done");
            }
          }}
        />
      )}

      <div className="app-shell">
        <Header />

        <main>
          <Hero />
          <FeatureStrip />
          <Features />
          <VideoWorkspace />
        </main>

        <Footer />
      </div>
    </>
  );
}

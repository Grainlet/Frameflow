import { ArrowRight, ArrowUpRight } from "lucide-react";
import VideoWorkspace from "./components/VideoWorkspace";
import { useState } from 'react';

function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="/" aria-label="FRAMEFLOW home">
        <img
          className="brand-logo"
          src="assets/FrameFlow.svg"
          alt="FRAMEFLOW"
        />
      </a>

      <nav aria-label="Main navigation">
        <ul className="nav-links">
          <li><a href="#workspace">Editor</a></li>
          <li><a href="#features">Capabilities</a></li>
          <li><a href="#footer">About</a></li>
        </ul>
      </nav>

      <a className="header-button" href="#workspace">
        Open editor <ArrowRight size={14} />
      </a>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero">
      <div className="hero-main">
        <p className="hero-kicker">VIDEO FRAME EXTRACTION TOOL</p>

        <h1>
          Find the exact
          <br />
          frame in your video.
        </h1>

        <div className="hero-actions">
          <a className="primary-button" href="#workspace">
            Open the editor <ArrowRight size={15} />
          </a>
        </div>
      </div>

      <div className="hero-description">
        <p>
          Move through your videos, find the moment you need,
          and save it as an image. FRAMEFLOW gives you precise
          control over individual frames and entire sections.
        </p>

        <span>
          Your video is processed locally in your browser.
        </span>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section className="feature-section" id="features">
      <div className="feature-intro">
        <p>THE TOOLKIT</p>
        <h2>Everything you need to get the frame.</h2>
      </div>

      <div className="feature-list">
        <article className="feature-row">
          <h3>Precise navigation</h3>
          <p>
            Move through your video, control playback,
            and navigate frame by frame to find the exact moment.
          </p>
        </article>

        <article className="feature-row">
          <h3>Range extraction</h3>
          <p>
            Select a start and end point, choose how many frames
            to extract, and let FRAMEFLOW handle the rest.
          </p>
        </article>

        <article className="feature-row">
          <h3>Flexible exports</h3>
          <p>
            Export individual frames or entire collections.
            Choose PNG or JPEG, output resolution, and image quality.
          </p>
        </article>
      </div>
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
        aria-label="FRAMEFLOW on GitHub"
      >
        GitHub <ArrowUpRight size={14} />
      </a>
    </footer>
  );
}

export default function App() {
const [introState, setIntroState] = useState("playing");

  function finishIntro() {
    setIntroState("exiting");
  }

  return (
    <>
      {introState !== "done" && (
        <div
          className={`intro-overlay ${
            introState === "exiting" ? "is-exiting" : ""
          }`}
          onAnimationEnd={() => {
            if (introState === "exiting") {
              setIntroState("done");
            }
          }}
        >
          <video
            className="intro-video"
            src="assets/FrameFlow.mp4"
            autoPlay
            muted
            playsInline
            preload="auto"
            controls={false}
            disablePictureInPicture
            onEnded={finishIntro}
            onError={() => setIntroState("done")}
          />
        </div>
      )}

      <div className="app-shell">
        <Header />

        <main>
          <Hero />
          <Features />
          <VideoWorkspace />
        </main>

        <Footer />
      </div>
    </>
  );
}

import React from "react";

function Home() {
  return (
    <div className="home-page">
      <div className="home-logo-container">
        <img 
          src="/technavi-logo.png"
          alt="TechNavi Grocery" 
          className="home-logo"
        />
      </div>
      <p>Welcome!</p>
    </div>
  );
}

export default Home;

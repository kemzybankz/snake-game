function Header({
  score,
  highScore,
  paused,
  togglePause,
  soundOn,
  setSoundOn,
}) {
  return (
    <div className="header">
      <div className="stat">
        ⭐ <strong>{score}</strong>
      </div>

      <div className="stat">
        🏆 <strong>{highScore}</strong>
      </div>

      <button
        className="header-btn"
        onClick={togglePause}
      >
        {paused ? "▶️" : "⏸️"}
      </button>

      <button
        className="header-btn"
        onClick={() => setSoundOn(!soundOn)}
      >
        {soundOn ? "🔊" : "🔇"}
      </button>
    </div>
  );
}

export default Header;
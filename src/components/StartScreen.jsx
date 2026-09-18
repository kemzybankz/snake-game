function StartScreen({ onStart }) {
  return (
    <div className="start-screen">
      <h1 className="game-title">🐍 Snake Game</h1>

      <p className="subtitle">
        Eat food • Grow longer • Avoid yourself
      </p>

      <button className="play-btn" onClick={onStart}>
        ▶️ Play Game
      </button>
    </div>
  );
}

export default StartScreen;
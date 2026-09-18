function SpeedSelector({ speed, setSpeed }) {
  return (
    <div className="speed">
      <button onClick={() => setSpeed(250)}>
        Slow
      </button>

      <button onClick={() => setSpeed(150)}>
        Medium
      </button>

      <button onClick={() => setSpeed(80)}>
        Fast
      </button>

      <p>Current Speed: {speed} ms</p>
    </div>
  );
}

export default SpeedSelector;
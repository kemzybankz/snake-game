import { useCallback, useEffect, useRef, useState } from "react";

import StartScreen from "./components/StartScreen";
import Board from "./components/Board";
import Controls from "./components/Controls";
import SpeedSelector from "./components/SpeedSelector";
import Header from "./components/Header";

import backgroundMusic from "./sounds/background.mp3";
import eatSound from "./sounds/eat.mp3";
import gameOverSound from "./sounds/gameover.mp3";

import "./App.css";

const GRID_SIZE = 20;

const INITIAL_SNAKE = [{ x: 10, y: 10 }];

const randomFood = (snake) => {
  let food;

  do {
    food = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (
    snake.some(
      (part) => part.x === food.x && part.y === food.y
    )
  );

  return food;
};

function App() {
  // -----------------------------
  // GAME STATE
  // -----------------------------

  const [gameStarted, setGameStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState(
    randomFood(INITIAL_SNAKE)
  );

  const [direction, setDirection] = useState("RIGHT");

  const [score, setScore] = useState(0);

  const [highScore, setHighScore] = useState(() => {
    return Number(localStorage.getItem("highScore")) || 0;
  });

  const [speed, setSpeed] = useState(150);

  const [gameOver, setGameOver] = useState(false);

  // -----------------------------
  // AUDIO REFERENCES
  // -----------------------------

  const bgAudio = useRef(null);

  // -----------------------------
  // CREATE BACKGROUND MUSIC
  // -----------------------------

  useEffect(() => {
    const audio = new Audio(backgroundMusic);

    audio.loop = true;
    audio.volume = 0.25;
    audio.preload = "auto";

    bgAudio.current = audio;

    return () => {
      audio.pause();
      audio.src = "";
    };
  }, []);

  // -----------------------------
  // PLAY EAT SOUND
  // -----------------------------

  const playEatSound = useCallback(() => {
    if (!soundOn) return;

    const audio = new Audio(eatSound);

    audio.volume = 0.7;
    audio.preload = "auto";

    audio.play().catch(() => {});
  }, [soundOn]);

  // -----------------------------
  // PLAY GAME OVER SOUND
  // -----------------------------

  const playGameOverSound = useCallback(() => {
    if (!soundOn) return;

    const audio = new Audio(gameOverSound);

    audio.volume = 0.8;
    audio.preload = "auto";

    audio.play().catch(() => {});
  }, [soundOn]);

  // -----------------------------
  // BACKGROUND MUSIC CONTROL
  // -----------------------------

  useEffect(() => {
    if (!bgAudio.current) return;

    if (!gameStarted || gameOver || paused || !soundOn) {
      bgAudio.current.pause();
      return;
    }

    bgAudio.current.play().catch(() => {});
  }, [gameStarted, gameOver, paused, soundOn]);

  // -----------------------------
  // START GAME
  // -----------------------------

  const startGame = () => {
    setGameStarted(true);
    setPaused(false);
    setGameOver(false);

    if (soundOn && bgAudio.current) {
      bgAudio.current.currentTime = 0;
      bgAudio.current.play().catch(() => {});
    }
  };

  // -----------------------------
  // KEYBOARD CONTROLS
  // -----------------------------

  useEffect(() => {
    const handleKey = (e) => {
      if (!gameStarted || gameOver) return;

      switch (e.key) {
        case "ArrowUp":
          if (direction !== "DOWN") {
            setDirection("UP");
          }
          break;

        case "ArrowDown":
          if (direction !== "UP") {
            setDirection("DOWN");
          }
          break;

        case "ArrowLeft":
          if (direction !== "RIGHT") {
            setDirection("LEFT");
          }
          break;

        case "ArrowRight":
          if (direction !== "LEFT") {
            setDirection("RIGHT");
          }
          break;

        case " ":
          setPaused((prev) => !prev);
          break;

        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
    };
  }, [direction, gameStarted, gameOver]);

  // -----------------------------
  // GAME LOOP
  // -----------------------------

  useEffect(() => {
    if (
      !gameStarted ||
      gameOver ||
      paused
    ) {
      return;
    }

    const timer = setInterval(() => {
      setSnake((prevSnake) => {
        const head = {
          ...prevSnake[0],
        };

        // Move head
        switch (direction) {
          case "UP":
            head.y--;
            break;

          case "DOWN":
            head.y++;
            break;

          case "LEFT":
            head.x--;
            break;

          case "RIGHT":
            head.x++;
            break;

          default:
            break;
        }

        // -----------------------------
        // WRAP AROUND EDGES
        // -----------------------------

        if (head.x < 0) {
          head.x = GRID_SIZE - 1;
        }

        if (head.x >= GRID_SIZE) {
          head.x = 0;
        }

        if (head.y < 0) {
          head.y = GRID_SIZE - 1;
        }

        if (head.y >= GRID_SIZE) {
          head.y = 0;
        }

        // -----------------------------
        // CREATE NEW SNAKE
        // -----------------------------

        const newSnake = [
          head,
          ...prevSnake,
        ];

        // -----------------------------
        // CHECK FOOD
        // -----------------------------

        const ateFood =
          head.x === food.x &&
          head.y === food.y;

        if (ateFood) {
          // Play immediately
          playEatSound();

          setScore((prevScore) => {
            const newScore = prevScore + 10;

            // Update high score
            setHighScore((prevHighScore) => {
              if (newScore > prevHighScore) {
                localStorage.setItem(
                  "highScore",
                  newScore
                );

                return newScore;
              }

              return prevHighScore;
            });

            return newScore;
          });

          // New food
          setFood(randomFood(newSnake));
        } else {
          // Remove tail
          newSnake.pop();
        }

        // -----------------------------
        // SELF COLLISION
        // -----------------------------

        const body = newSnake.slice(1);

        const hitSelf = body.some(
          (part) =>
            part.x === head.x &&
            part.y === head.y
        );

        if (hitSelf) {
          if (bgAudio.current) {
            bgAudio.current.pause();
          }

          playGameOverSound();

          setGameOver(true);
          setPaused(false);

          return prevSnake;
        }

        return newSnake;
      });
    }, speed);

    return () => {
      clearInterval(timer);
    };
  }, [
    gameStarted,
    paused,
    gameOver,
    direction,
    speed,
    food,
    soundOn,
    playEatSound,
    playGameOverSound,
  ]);

  // -----------------------------
  // RESTART GAME
  // -----------------------------

  const restartGame = () => {
    const newSnake = [
      { x: 10, y: 10 },
    ];

    setSnake(newSnake);
    setFood(randomFood(newSnake));

    setDirection("RIGHT");
    setScore(0);
    setGameOver(false);
    setPaused(false);

    if (soundOn && bgAudio.current) {
      bgAudio.current.currentTime = 0;
      bgAudio.current.play().catch(() => {});
    }
  };

  // -----------------------------
  // PAUSE / RESUME
  // -----------------------------

  const togglePause = () => {
    if (gameOver) return;

    setPaused((prev) => !prev);
  };

  // -----------------------------
  // SOUND TOGGLE
  // -----------------------------

  const toggleSound = () => {
    setSoundOn((prev) => !prev);
  };

  // -----------------------------
  // START SCREEN
  // -----------------------------

  if (!gameStarted) {
    return <StartScreen onStart={startGame} />;
  }

  // -----------------------------
  // GAME SCREEN
  // -----------------------------

  return (
    <div className="container">

      <h1>🐍 Snake Game</h1>

      <Header
        score={score}
        highScore={highScore}
        paused={paused}
        setPaused={togglePause}
        soundOn={soundOn}
        setSoundOn={toggleSound}
      />

      <SpeedSelector
        speed={speed}
        setSpeed={setSpeed}
      />

      <Board
        snake={snake}
        food={food}
      />

      <Controls
        setDirection={setDirection}
      />

      {/* PAUSED MESSAGE */}

      {paused && !gameOver && (
        <div className="game-message">
          <h2>⏸️ Game Paused</h2>

          <button onClick={togglePause}>
            ▶️ Resume
          </button>
        </div>
      )}

      {/* GAME OVER */}

      {gameOver && (
        <div className="game-message">

          <h2>💀 Game Over</h2>

          <p>
            Your Score:{" "}
            <strong>{score}</strong>
          </p>

          <p>
            Best Score:{" "}
            <strong>{highScore}</strong>
          </p>

          <button onClick={restartGame}>
            🔄 Play Again
          </button>

        </div>
      )}

    </div>
  );
}

export default App;
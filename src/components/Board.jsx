function Board({ snake, food }) {
  const cells = [];

  for (let y = 0; y < 20; y++) {
    for (let x = 0; x < 20; x++) {
      const snakeIndex = snake.findIndex(
        (part) => part.x === x && part.y === y
      );

      const isHead = snakeIndex === 0;
      const isBody = snakeIndex > 0;

      const isFood = food.x === x && food.y === y;

      let className = "cell";

      if (isHead) className += " snake-head";
      else if (isBody) className += " snake-body";
      else if (isFood) className += " food";

      cells.push(
        <div key={`${x}-${y}`} className={className}>
          {isHead && (
            <>
              <span className="eye eye-left"></span>
              <span className="eye eye-right"></span>
            </>
          )}
        </div>
      );
    }
  }

  return <div className="board">{cells}</div>;
}

export default Board;
import React, { useMemo, useState } from "react";
import "./App.css";

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function getWinner(board) {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] };
    }
  }
  return { winner: null, line: [] };
}

function isDraw(board, winner) {
  return !winner && board.every((cell) => cell !== null);
}

// PUBLIC_INTERFACE
function App() {
  /** Core game state */
  const [board, setBoard] = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });

  const { winner, line: winningLine } = useMemo(() => getWinner(board), [board]);
  const draw = useMemo(() => isDraw(board, winner), [board, winner]);

  const statusText = useMemo(() => {
    if (winner) return `Player ${winner} wins!`;
    if (draw) return "It's a draw!";
    return `Player ${xIsNext ? "X" : "O"}'s turn`;
  }, [winner, draw, xIsNext]);

  const handleCellClick = (idx) => {
    // Ignore taps when game is over or cell is already filled
    if (winner || draw || board[idx] !== null) return;

    setBoard((prev) => {
      const next = prev.slice();
      next[idx] = xIsNext ? "X" : "O";
      return next;
    });
    setXIsNext((prev) => !prev);
  };

  const restartRound = () => {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
  };

  const newGame = () => {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
    setScores({ X: 0, O: 0, draws: 0 });
  };

  // When winner/draw changes to a terminal state, persist score exactly once.
  // We do this by deriving a "terminal snapshot" and applying via a guarded state update.
  const terminalKey = useMemo(() => {
    // Unique enough key based on terminal outcome + board snapshot
    if (winner) return `W:${winner}:${board.join("")}`;
    if (draw) return `D:${board.join("")}`;
    return "";
  }, [winner, draw, board]);

  const [lastTerminalKey, setLastTerminalKey] = useState("");
  if (terminalKey && terminalKey !== lastTerminalKey) {
    setLastTerminalKey(terminalKey);
    setScores((prev) => {
      if (winner) return { ...prev, [winner]: prev[winner] + 1 };
      return { ...prev, draws: prev.draws + 1 };
    });
  } else if (!terminalKey && lastTerminalKey) {
    // Round restarted => clear terminal guard
    setLastTerminalKey("");
  }

  return (
    <div className="App">
      <main className="ttt">
        <header className="ttt__header">
          <div className="ttt__badge" aria-hidden="true">
            8-BIT CLASSIC
          </div>
          <h1 className="ttt__title">Tic Tac Toe</h1>
          <p className="ttt__subtitle">Local 2-player • Retro arcade vibes</p>
        </header>

        <section className="ttt__panel" aria-label="Game panel">
          <div className="ttt__top">
            <div className="ttt__status" role="status" aria-live="polite">
              <span className="ttt__statusLabel">Status</span>
              <span className="ttt__statusValue">{statusText}</span>
            </div>

            <div className="ttt__score" aria-label="Scoreboard">
              <div className="ttt__scoreItem">
                <span className="ttt__scoreKey">X</span>
                <span className="ttt__scoreVal">{scores.X}</span>
              </div>
              <div className="ttt__scoreItem">
                <span className="ttt__scoreKey">O</span>
                <span className="ttt__scoreVal">{scores.O}</span>
              </div>
              <div className="ttt__scoreItem">
                <span className="ttt__scoreKey">Draw</span>
                <span className="ttt__scoreVal">{scores.draws}</span>
              </div>
            </div>
          </div>

          <div className="ttt__boardWrap">
            <div className="ttt__board" role="grid" aria-label="Tic Tac Toe board">
              {board.map((value, idx) => {
                const isWinningCell = winningLine.includes(idx);
                const isDisabled = !!winner || draw || value !== null;

                return (
                  <button
                    key={idx}
                    type="button"
                    className={[
                      "ttt__cell",
                      value ? `ttt__cell--${value}` : "",
                      isWinningCell ? "ttt__cell--win" : "",
                    ].join(" ")}
                    onClick={() => handleCellClick(idx)}
                    disabled={isDisabled}
                    role="gridcell"
                    aria-label={`Cell ${idx + 1}${value ? `, ${value}` : ""}`}
                  >
                    <span className="ttt__cellInner" aria-hidden="true">
                      {value ?? ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ttt__actions" aria-label="Game actions">
            <button type="button" className="btn btn--primary" onClick={restartRound}>
              Restart Round
            </button>
            <button type="button" className="btn btn--ghost" onClick={newGame}>
              New Game
            </button>
          </div>

          <p className="ttt__hint">
            Tip: First player is <strong>X</strong>. Tap any empty tile to place your mark.
          </p>
        </section>

        <footer className="ttt__footer">
          <span className="ttt__footerText">Built with React • Responsive • Keyboard friendly</span>
        </footer>
      </main>
    </div>
  );
}

export default App;

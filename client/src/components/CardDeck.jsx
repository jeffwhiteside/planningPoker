import { useState } from 'react';
import socket from '../socket.js';

const CARDS = [
  { value: 1,    label: '1'  },
  { value: 2,    label: '2'  },
  { value: 3,    label: '3'  },
  { value: 5,    label: '5'  },
  { value: 8,    label: '8'  },
  { value: 13,   label: '13' },
  { value: 21,   label: '21' },
  { value: '☕', label: '☕', title: 'Taking a break', special: true },
  { value: '🤷', label: '🤷', title: "Don't know",    special: true },
];

export default function CardDeck({ revealed, initialVote = null, onVote }) {
  const [selected, setSelected] = useState(initialVote);

  const handleVote = (value) => {
    if (revealed) return;
    setSelected(value);
    socket.emit('cast-vote', { vote: value });
    onVote?.(value);
  };

  return (
    <div className="card-deck">
      <h3>Your Vote</h3>
      <div className="cards">
        {CARDS.map(card => (
          <button
            key={card.value}
            className={`card${card.special ? ' card-special' : ''}${selected === card.value ? ' selected' : ''}`}
            onClick={() => handleVote(card.value)}
            disabled={revealed}
            title={card.title || `Vote ${card.value}`}
          >
            {card.label}
          </button>
        ))}
      </div>
    </div>
  );
}

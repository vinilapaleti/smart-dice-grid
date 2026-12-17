const mongoose = require('mongoose');

const GameSchema = new mongoose.Schema(
  {
    playerName: { type: String, default: 'Player' },
    size: { type: Number, required: true },
    grid: { type: mongoose.Schema.Types.Mixed, required: true },   // number[][]  (values 1-9)
    owned: { type: mongoose.Schema.Types.Mixed, required: true },  // string[][]  ('' | 'H' | 'C')
    humanScore: { type: Number, default: 0 },                      // sum of captured cell values
    aiScore: { type: Number, default: 0 },
    dice: { type: [Number], default: [] },                         // last human roll
    currentSum: { type: Number, default: 0 },
    ai: { type: mongoose.Schema.Types.Mixed, default: null },      // { dice, sum, move } of the last AI turn
    phase: { type: String, enum: ['roll', 'move', 'over'], default: 'roll' },
    status: { type: String, enum: ['active', 'finished'], default: 'active' },
    winner: { type: String, enum: ['YOU', 'AI', 'DRAW', null], default: null },
    reason: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Game', GameSchema);

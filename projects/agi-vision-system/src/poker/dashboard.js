/**
 * AGI Vision System — Poker Dashboard Module
 * Real-time poker hand analysis: APO scores, brain confidence, card images
 * 
 * Right-side board displays:
 * - Hole cards (consistent card images)
 * - Board cards (flop/turn/river)
 * - APO score (hand strength 0-100)
 * - Brain score (strategy engine confidence 0-100)
 * - Current action (fold/check/call/raise)
 * - Hand history (last 5 hands)
 */

import { createLogger } from '../utils/logger.js';
import { Config } from '../config/index.js';

const logger = createLogger('Poker-Dashboard');
const config = new Config();

// ============================================================ Card Rendering
const SUIT_SYMBOLS = { 's': '♠', 'h': '♥', 'd': '♦', 'c': '♣' };
const RANK_DISPLAY = { '14': 'A', '13': 'K', '12': 'Q', '11': 'J', '10': 'T' };

function renderCardImage(cardStr) {
  /**
   * Render a card string (e.g., "As", "Kh", "2d") into a consistent visual representation.
   * Returns { rank, suit, symbol, color, display } for dashboard rendering.
   */
  if (!cardStr || cardStr.length < 2) return null;
  
  const rankChar = cardStr[0].toUpperCase();
  const suitChar = cardStr[1].toLowerCase();
  
  const rank = RANK_DISPLAY[String(rankChar.charCodeAt(0) - 64)] || rankChar;
  const suit = SUIT_SYMBOLS[suitChar] || '?';
  const color = (suitChar === 'h' || suitChar === 'd') ? '#e74c3c' : '#2c3e50';
  
  return {
    rank,
    suit,
    symbol: suit,
    color,
    display: `${rank}${suit}`,
    raw: cardStr
  };
}

function renderHandImage(cards) {
  /**
   * Render an array of card strings into consistent card images.
   * Ensures the brain knows exactly what cards the bot has.
   */
  if (!Array.isArray(cards)) return [];
  return cards.map(c => renderCardImage(c)).filter(Boolean);
}

// ============================================================ APO Score Calculation
function calculateAPOScore(hole, board) {
  /**
   * APO (Advanced Poker Optimization) Score: 0-100
   * Measures hand strength relative to board texture.
   * 
   * Scoring:
   * - Pair: 20-40
   * - Two pair: 50-70
   * - Trips: 60-80
   * - Straight draw: 30-50
   * - Flush draw: 40-60
   * - Made hand: 60-100
   * - High card: 0-20
   */
  if (!hole || hole.length < 2) return { score: 0, breakdown: 'No hole cards' };
  
  const holeRanks = hole.map(c => {
    const r = c[0].toUpperCase();
    return RANK_DISPLAY[String(r.charCodeAt(0) - 64)] || r;
  });
  
  const holeSuits = hole.map(c => c[1].toLowerCase());
  
  // Check for pairs
  const hasPair = holeRanks[0] === holeRanks[1];
  const pairStrength = hasPair ? 30 + (holeRanks[0] === 'A' ? 20 : holeRanks[0] === 'K' ? 15 : 10) : 0;
  
  // Check board connectivity
  let boardScore = 0;
  if (board && board.length > 0) {
    // Check for flush draw
    const suitCounts = {};
    holeSuits.forEach(s => { suitCounts[s] = (suitCounts[s] || 0) + 1; });
    board.forEach(c => {
      const suit = c[1].toLowerCase();
      suitCounts[suit] = (suitCounts[suit] || 0) + 1;
    });
    
    const maxSuitCount = Math.max(...Object.values(suitCounts));
    if (maxSuitCount >= 3) {
      boardScore += 40; // Flush draw or made flush
    }
    
    // Check for straight draw
    const rankValues = holeRanks.map(r => {
      const v = parseInt(r);
      return v > 0 ? v : { 'A': 14, 'K': 13, 'Q': 12, 'J': 11, 'T': 10 }[r] || 0;
    });
    
    const sorted = [...new Set(rankValues)].sort((a, b) => a - b);
    let straightDraw = false;
    for (let i = 0; i < sorted.length - 2; i++) {
      if (sorted[i + 2] - sorted[i] <= 4) {
        straightDraw = true;
        break;
      }
    }
    if (straightDraw) boardScore += 30;
  }
  
  // High card bonus
  const highCardBonus = Math.max(...holeRanks.map(r => {
    const v = parseInt(r);
    return v > 0 ? v : { 'A': 14, 'K': 13, 'Q': 12, 'J': 11, 'T': 10 }[r] || 0;
  })) || 0;
  
  const totalScore = Math.min(100, pairStrength + boardScore + highCardBonus);
  
  return {
    score: totalScore,
    breakdown: {
      pair: hasPair ? `Pair of ${holeRanks[0]}s (${pairStrength}pts)` : 'No pair',
      board: boardScore > 0 ? `Board: ${boardScore}pts` : 'No board',
      highCard: `High card: ${highCardBonus}pts`
    },
    timestamp: new Date().toISOString()
  };
}

// ============================================================ Brain Score Calculation
function calculateBrainScore(strategyDecision, confidence) {
  /**
   * Brain Score: 0-100
   * Measures strategy engine confidence in the current decision.
   * 
   * Factors:
   * - Hand strength (APO score)
   * - Position (BTN > CO > MP > UTG)
   * - Opponent count (fewer = higher confidence)
   * - Pot odds (better odds = higher confidence)
   */
  const baseScore = strategyDecision?.confidence || 0.5;
  const positionBonus = strategyDecision?.position === 'BTN' ? 15 : 
                       strategyDecision?.position === 'CO' ? 10 : 
                       strategyDecision?.position === 'MP' ? 5 : 0;
  const oppBonus = strategyDecision?.opps_active <= 2 ? 10 : 
                   strategyDecision?.opps_active <= 4 ? 5 : 0;
  const potOddsBonus = strategyDecision?.pot_odds > 0.3 ? 10 : 
                      strategyDecision?.pot_odds > 0.15 ? 5 : 0;
  
  const rawScore = Math.min(100, (baseScore * 100) + positionBonus + oppBonus + potOddsBonus);
  
  return {
    score: Math.round(rawScore),
    breakdown: {
      baseConfidence: Math.round(baseScore * 100),
      positionBonus,
      opponentBonus: oppBonus,
      potOddsBonus: potOddsBonus,
      decision: strategyDecision?.action || 'unknown'
    },
    timestamp: new Date().toISOString()
  };
}

// ============================================================ Dashboard State
class PokerDashboard {
  constructor() {
    this.isReady = false;
    this.currentHand = {
      hole: [],
      board: [],
      pot: 0,
      toCall: 0,
      myStack: 5000,
      position: 'BTN',
      oppsActive: 5,
      villainPct: 0.4
    };
    this.strategyDecision = {
      action: 'fold',
      amount: 0,
      confidence: 0.5,
      position: 'BTN',
      opps_active: 5,
      pot_odds: 0.2
    };
    this.apoScore = { score: 0, breakdown: 'No hand' };
    this.brainScore = { score: 0, breakdown: 'No decision' };
    this.handHistory = [];
    this.maxHistory = 5;
    this.updateInterval = null;
  }

  async initialize() {
    try {
      logger.info('Initializing Poker Dashboard...');
      this.isReady = true;
      
      // Start real-time updates
      this.updateInterval = setInterval(() => {
        this.updateDashboard();
      }, 2000); // Update every 2s to match adb_adapter poll
      
      logger.info('✅ Poker Dashboard initialized');
      return true;
    } catch (error) {
      logger.error(`❌ Failed to initialize: ${error.message}`);
      this.isReady = false;
      throw error;
    }
  }

  async shutdown() {
    logger.info('Shutting down Poker Dashboard...');
    this.isReady = false;
    
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    
    logger.info('✅ Poker Dashboard shut down');
  }

  /**
   * Update hand state from adb_adapter
   */
  updateHandState(options = {}) {
    const { hole, board, pot, toCall, myStack, position, oppsActive, villainPct } = options;
    
    if (hole) this.currentHand.hole = hole;
    if (board) this.currentHand.board = board;
    if (pot !== undefined) this.currentHand.pot = pot;
    if (toCall !== undefined) this.currentHand.toCall = toCall;
    if (myStack !== undefined) this.currentHand.myStack = myStack;
    if (position) this.currentHand.position = position;
    if (oppsActive !== undefined) this.currentHand.oppsActive = oppsActive;
    if (villainPct !== undefined) this.currentHand.villainPct = villainPct;
    
    // Recalculate scores
    this.apoScore = calculateAPOScore(this.currentHand.hole, this.currentHand.board);
    
    logger.info(`🃏 Hand updated: hole=[${this.currentHand.hole.join(', ')}] board=[${this.currentHand.board.join(', ')}]`);
  }

  /**
   * Update strategy decision from brain
   */
  updateStrategyDecision(options = {}) {
    const { action, amount, confidence, position, opps_active, pot_odds } = options;
    
    this.strategyDecision = {
      action: action || 'fold',
      amount: amount || 0,
      confidence: confidence || 0.5,
      position: position || 'BTN',
      opps_active: opps_active || 5,
      pot_odds: pot_odds || 0.2
    };
    
    // Recalculate brain score
    this.brainScore = calculateBrainScore(this.strategyDecision, this.strategyDecision.confidence);
    
    // Add to history
    this.handHistory.unshift({
      timestamp: new Date().toISOString(),
      hole: [...this.currentHand.hole],
      board: [...this.currentHand.board],
      action: this.strategyDecision.action,
      amount: this.strategyDecision.amount,
      apoScore: this.apoScore.score,
      brainScore: this.brainScore.score
    });
    
    // Limit history
    if (this.handHistory.length > this.maxHistory) {
      this.handHistory = this.handHistory.slice(0, this.maxHistory);
    }
    
    logger.info(`🧠 Brain decision: ${this.strategyDecision.action} (confidence: ${Math.round(this.strategyDecision.confidence * 100)}%)`);
  }

  /**
   * Real-time dashboard update
   */
  updateDashboard() {
    if (!this.isReady) return;
    
    // Recalculate scores based on current state
    this.apoScore = calculateAPOScore(this.currentHand.hole, this.currentHand.board);
    this.brainScore = calculateBrainScore(this.strategyDecision, this.strategyDecision.confidence);
  }

  /**
   * Get full dashboard state for rendering
   */
  getDashboardState() {
    return {
      ready: this.isReady,
      timestamp: new Date().toISOString(),
      currentHand: {
        hole: renderHandImage(this.currentHand.hole),
        board: renderHandImage(this.currentHand.board),
        pot: this.currentHand.pot,
        toCall: this.currentHand.toCall,
        myStack: this.currentHand.myStack,
        position: this.currentHand.position,
        oppsActive: this.currentHand.oppsActive
      },
      apoScore: this.apoScore,
      brainScore: this.brainScore,
      strategyDecision: {
        action: this.strategyDecision.action,
        amount: this.strategyDecision.amount,
        confidence: this.strategyDecision.confidence,
        position: this.strategyDecision.position
      },
      handHistory: this.handHistory.slice(0, this.maxHistory)
    };
  }

  /**
   * Get status
   */
  getStatus() {
    return {
      ready: this.isReady,
      currentHand: this.currentHand.hole.length > 0,
      apoScore: this.apoScore.score,
      brainScore: this.brainScore.score,
      historyLength: this.handHistory.length
    };
  }
}

export { PokerDashboard, renderCardImage, renderHandImage, calculateAPOScore, calculateBrainScore };
export default PokerDashboard;

import { describe, expect, it } from 'vitest';
import {
  calculateMatchScore,
  findDuplicateCandidates,
  findSmartMatches,
} from '../utils/smartMatcher.js';

describe('FindIt Smart Matching Engine (30/25/15/15/10/5 weights)', () => {
  const lostAirPods = {
    _id: '111',
    title: 'Apple AirPods Pro 2nd Gen',
    type: 'lost',
    category: 'Electronics',
    colour: 'White',
    brand: 'Apple',
    location: 'Central Library',
    description: 'Misplaced white earbuds in charging case on second floor desk',
    approvalStatus: 'approved',
    status: 'active',
  };

  const foundAirPods = {
    _id: '222',
    title: 'White AirPods Pro Charging Case',
    type: 'found',
    category: 'Electronics',
    colour: 'White',
    brand: 'Apple',
    location: 'Central Library',
    description: 'Found white Apple earbuds charging case on second floor study table',
    approvalStatus: 'approved',
    status: 'active',
  };

  const foundUnrelated = {
    _id: '333',
    title: 'Red Leather Wallet',
    type: 'found',
    category: 'Keys & Wallets',
    colour: 'Red',
    brand: 'Fossil',
    location: 'Parking Zone & Main Gate',
    description: 'Found wallet near gate',
    approvalStatus: 'approved',
    status: 'active',
  };

  it('produces 100% score for identical attributes across opposite types', () => {
    const result = calculateMatchScore(lostAirPods, { ...lostAirPods, type: 'found' });
    expect(result.score).toBe(100);
    expect(result.confidenceLabel).toBe('High Match');
    expect(result.breakdown).toEqual({
      title: 30,
      category: 25,
      colour: 15,
      location: 15,
      brand: 10,
      description: 5,
    });
  });

  it('scores high similarity between matching lost and found AirPods', () => {
    const result = calculateMatchScore(lostAirPods, foundAirPods);
    expect(result.score).toBeGreaterThanOrEqual(75);
    expect(result.confidenceLabel).toBe('High Match');
  });

  it('recognizes campus cluster proximity and colour family similarity', () => {
    const lostBottle = {
      title: 'Blue Insulated Bottle',
      type: 'lost',
      category: 'Sports & Lab Gear',
      colour: 'Blue',
      brand: 'Hydro Flask',
      location: 'Academic Block A',
      description: 'Steel water bottle',
    };
    const foundBottle = {
      _id: '444',
      title: 'Navy Hydro Flask Bottle',
      type: 'found',
      category: 'Sports & Lab Gear',
      colour: 'Navy',
      brand: 'Hydro Flask',
      location: 'Academic Block B',
      description: 'Insulated steel bottle',
      approvalStatus: 'approved',
      status: 'active',
    };
    const result = calculateMatchScore(lostBottle, foundBottle);
    expect(result.breakdown.colour).toBeGreaterThan(0);
    expect(result.breakdown.location).toBeGreaterThan(0);
    expect(result.score).toBeGreaterThanOrEqual(65);
  });

  it('excludes same-type, rejected, returned, and low-score candidates in findSmartMatches', () => {
    const sameType = { ...foundAirPods, _id: '555', type: 'lost' };
    const rejected = { ...foundAirPods, _id: '666', approvalStatus: 'rejected' };
    const returned = { ...foundAirPods, _id: '777', status: 'returned' };

    const matches = findSmartMatches(
      lostAirPods,
      [foundUnrelated, sameType, rejected, returned, foundAirPods],
      5
    );

    expect(matches).toHaveLength(1);
    expect(matches[0].item._id).toBe('222');
  });

  it('normalizes campus synonyms (earphones <-> earbuds) and detects same-type duplicates', () => {
    const lostEarphones = {
      ...lostAirPods,
      title: 'White Apple Earphones Case',
    };
    const matchRes = calculateMatchScore(lostEarphones, foundAirPods);
    expect(matchRes.score).toBeGreaterThanOrEqual(70);

    const dupes = findDuplicateCandidates(
      lostAirPods,
      [
        { ...lostAirPods, _id: '999', title: 'Apple AirPods Pro 2nd Gen Case' },
        foundAirPods,
      ],
      60
    );
    expect(dupes).toHaveLength(1);
    expect(dupes[0].item._id).toBe('999');
  });
});

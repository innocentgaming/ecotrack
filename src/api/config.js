const API_URL = 'http://localhost:5000/api';

export const api = {
  // Auth
  signup: (data) => fetch(`${API_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),

  login: (data) => fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),

  // Footprint
  saveFootprint: (data) => fetch(`${API_URL}/footprint/save`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json()),

  getHistory: (userId) => fetch(`${API_URL}/footprint/history/${userId}`).then(res => res.json()),

  // Leaderboard
  getLeaderboard: () => fetch(`${API_URL}/leaderboard`).then(res => res.json()),

  addPoints: (data) => fetch(`${API_URL}/leaderboard/add-points`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json())
};
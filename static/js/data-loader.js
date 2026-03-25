// Parse response as JSON or JSONL depending on file extension.
async function _parseDataResponse(filename, res) {
  const text = await res.text();
  if (filename.endsWith('.jsonl')) {
    return text.trim().split('\n').filter(Boolean).map(line => JSON.parse(line));
  }
  return JSON.parse(text);
}

// Fetch a JSON/JSONL file directly from GitHub via jsDelivr CDN (explicit — no fallback).
// Uses jsDelivr instead of raw.githubusercontent.com because GitHub's CDN omits Origin
// from its Vary header, causing browsers to receive cached responses without CORS headers.
async function loadFromGitHub(filename) {
  const { githubDataRepo } = window.DATA_CONFIG || {};
  if (!githubDataRepo) throw new Error('DATA_CONFIG.githubDataRepo is not set');
  const url = `https://cdn.jsdelivr.net/gh/${githubDataRepo}@main/${filename}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GitHub fetch failed for ${filename}: HTTP ${res.status}`);
  return _parseDataResponse(filename, res);
}

// Fetch a JSON/JSONL file directly from GCS (explicit — no fallback).
async function loadFromGCS(filename) {
  const { gcsBucket } = window.DATA_CONFIG || {};
  if (!gcsBucket) throw new Error('DATA_CONFIG.gcsBucket is not set');
  const url = `https://storage.googleapis.com/${gcsBucket}/${filename}?t=${Date.now()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GCS fetch failed for ${filename}: HTTP ${res.status}`);
  return _parseDataResponse(filename, res);
}

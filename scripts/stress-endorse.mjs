const base = process.env.API_URL ?? 'http://localhost:3001';
const total = Number(process.argv[2] ?? 50);

async function listReels() {
  const res = await fetch(`${base}/api/v2/reels`);
  return res.json();
}

const [target] = await listReels();
const before = target.endorsements;

const statuses = await Promise.all(
  Array.from({ length: total }, () =>
    fetch(`${base}/api/v2/reels/${target._id}/endorse`, {
      method: 'PATCH',
    }).then((res) => res.status),
  ),
);

const ok = statuses.filter((status) => status === 200).length;
const after = (await listReels()).find(
  (reel) => reel._id === target._id,
).endorsements;

console.log({ before, requests: total, ok, after, expected: before + ok });
process.exitCode = after === before + ok ? 0 : 1;
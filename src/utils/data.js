function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

const firstNames = ["Aarav","Vivaan","Krishna","Vihaan","Arjun","Sai","Himanshu","Ishaan","Rohan","Ritvik","Ananya","Diya","Aisha","Myra","Anika","Aarohi","Ira","Anvi","Aadya","Kiara"];
const lastNames = ["Sharma","Verma","Patel","Gupta","Mehta","Reddy","Iyer","Kumar","Bose","Mishra","Singh","Yadav","Kapoor","Chopra","Bhatia","Ahuja","Jain","Pandey","Maheshwari","Trivedi"];
const domains = ["example.com","mail.com","inbox.com","demo.co","sample.org","company.io"];
const addedByNames = ["Kartikey Mishra", "Priya Sharma", "Rohan Gupta", "Admin User", "System Import"];

export const TOTAL_ROWS = 1_000_000;
export const ROW_HEIGHT = 64;

function pad(n, w) { return n.toString().padStart(w, '0'); }

export function recordForId(id) {
  const rng = lcg(id * 2654435761 >>> 0);
  const f = firstNames[Math.floor(rng()*firstNames.length)];
  const l = lastNames[Math.floor(rng()*lastNames.length)];
  const name = f + " " + l;
  const phone = "+91 " + pad(Math.floor(rng()*9000000000)+1000000000, 10);
  const email = (f + "." + l + id + "@" + domains[Math.floor(rng()*domains.length)]).toLowerCase();
  const score = Math.floor(rng()*100);
  const now = Date.now();
  const daysAgo = Math.floor(rng()*730);
  const lastMessageAt = new Date(now - daysAgo*24*60*60*1000);
  const addedBy = addedByNames[Math.floor(rng()*addedByNames.length)];
  const initials = f[0] + l[0];
  const avatar = initials;
  return { id, name, phone, email, score, lastMessageAt, addedBy, avatar };
}

export function formatDateTime(date) {
  return date.toLocaleString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function compareByField(aId, bId, field, dir=1) {
  if (field === 'id') return dir*(aId - bId);
  const a = recordForId(aId);
  const b = recordForId(bId);
  let va = a[field];
  let vb = b[field];
  if (va instanceof Date) va = va.getTime();
  if (vb instanceof Date) vb = vb.getTime();
  if (typeof va === 'string' && typeof vb === 'string') {
    return dir * va.localeCompare(vb);
  }
  return dir * ((va>vb) - (va<vb));
}

export function matchesQuery(id, q) {
  if (!q) return true;
  const a = recordForId(id);
  const needle = q.toLowerCase();
  return a.name.toLowerCase().includes(needle) || a.email.toLowerCase().includes(needle) || a.phone.toLowerCase().includes(needle);
}
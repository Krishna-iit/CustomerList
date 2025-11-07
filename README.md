# Customers List — React + Vite

Implements a customers table that can handle **1,000,000 rows** with:
- Virtualized infinite scrolling (~30+ rows visible, loads on scroll)
- Debounced search (250ms) over name/email/phone
- Click-to-sort (asc/desc) for several columns
- Sticky header
- Dummy filters dropdown
- Plain CSS (no Tailwind/Bootstrap)
- Data generated locally/deterministically (no network, no DB)

## Run

```bash
npm i
npm run dev
```

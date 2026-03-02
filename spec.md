# Specification

## Summary
**Goal:** Build a Smart Food Waste Prevention Assistant app that helps users track food freshness, connect with local NGOs for donation, and monitor their waste reduction impact.

**Planned changes:**

**Backend:**
- Food item data model with fields: item name, purchase date, storage type (fridge/freezer/pantry/counter), quantity, and unit — stored per user principal with full CRUD operations
- Rule-based freshness score calculation (0–100) using hardcoded shelf-life lookup tables per food category and storage type, returning one of three recommendations: "Cook Now", "Store Safely", or "Donate/Discard"
- Seeded NGO data store with at least 5 fictional Chennai NGO entries (name, locality, contact info, accepted food types) with a list query function
- Waste reduction impact tracker per user: records quantity and estimated INR value saved when items are marked as Donated or Cooked, with a cumulative stats query (total items saved, total INR saved)

**Frontend:**
- Mobile-first food item entry form (item name, date picker, storage type dropdown, quantity, unit) that shows the freshness score and recommendation badge immediately after submission
- Food inventory dashboard listing all items with color-coded freshness progress bars (green ≥ 70, yellow 40–69, red < 40), recommendation labels, and action buttons (Mark as Cooked, Mark as Donated, Delete)
- NGO Connect screen with card layout showing NGO name, Chennai locality, accepted food types, contact info, a "Contact" button (tel: link), and a donation encouragement banner
- Waste Reduction Impact screen with prominent counters for total food saved and INR saved, plus motivational environmental messaging (CO2 equivalent, meals equivalent)
- Bottom navigation bar with four tabs: Home/Inventory, Add Food Item, NGO Connect, My Impact — with active tab highlighting
- Cohesive earthy green and warm amber visual theme, clean sans-serif typography, card-based layouts, and subtle nature/leaf iconography throughout

**User-visible outcome:** Users can log their food items, instantly see freshness scores and recommendations, manage their inventory with action buttons, discover Chennai NGOs to donate surplus food, and track how much food and money they've saved through the app.

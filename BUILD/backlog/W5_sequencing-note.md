# Wave 5 — Sequencing Rationale Note

**Read before starting Wave 5. Binding on all builders.**

---

## Why Wave 5 is strictly serial and runs last

Wave 5 contains three features that cross-cut every surface in the product:
1. **B8 — Simple Mode**: Restyles typography, button sizes, contrast, and layout across every screen in the app.
2. **B9 — Full Hindi**: Translates every static string, prompt response, and error alert across every route.
3. **C7 — Admin Console**: Reads and inspects the state of every domain (booking, journey, services, wallet, loyalty, grievances, TDR, stays, buses).

### The Rule
- If Simple Mode or Full Hindi were run earlier (e.g. during Wave 2 or 3), any surfaces created in Waves 3 or 4 would be missing Simple Mode styles and Hindi translations, requiring a second pass and invalidating tests.
- Therefore, **Waves 1, 2, 3, and 4 must land completely first**.
- Wave 5 executes **one feature at a time**:
  1. `B8 Simple Mode`
  2. `B9 Full Hindi`
  3. `C7 Admin Console`

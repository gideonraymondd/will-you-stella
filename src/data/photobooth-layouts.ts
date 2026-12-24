export const photoLayouts = [
  { id: "single", label: "1 foto", columns: 1, rows: 1, cells: [0] },
  { id: "vertical", label: "4 ke bawah", columns: 1, rows: 4, cells: [0, 5, 10, 15] },
  { id: "horizontal", label: "4 ke kanan", columns: 4, rows: 1, cells: [0, 1, 2, 3] },
  { id: "grid", label: "Grid 2 × 2", columns: 2, rows: 2, cells: [0, 1, 5, 6] },
  { id: "three", label: "3 ke bawah", columns: 1, rows: 3, cells: [0, 5, 10] },
] as const;

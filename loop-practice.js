/**
 * Independent console-based do...while loop demonstration.
 * Run with: node loop-practice.js
 *
 * Why an empty array needs a guard:
 * A do...while loop ALWAYS executes its body at least once BEFORE checking
 * the continuation condition. If `sampleBookings` were empty (`[]`) without
 * a guard (`if (sampleBookings.length === 0)`), accessing `sampleBookings[0]`
 * on the first pass would read `undefined` and throw a TypeError when reading
 * properties like `.name` or `.price`.
 */

const sampleBookings = [
  { id: "SVC-101", name: "Landing Page Wireframe", price: 2500, quantity: 2 },
  { id: "SVC-201", name: "Responsive Section Build", price: 4500, quantity: 1 },
  { id: "SVC-303", name: "Deployment & Hosting Check", price: 1500, quantity: 1 }
];

function summarizeBookingsWithDoWhile(bookings) {
  if (!Array.isArray(bookings) || bookings.length === 0) {
    console.log("Guard triggered: No bookings to process.");
    return { totalUnits: 0, totalCost: 0 };
  }

  let index = 0;
  let totalUnits = 0;
  let totalCost = 0;

  do {
    const item = bookings[index];
    const lineCost = item.price * item.quantity;
    totalUnits += item.quantity;
    totalCost += lineCost;

    console.log(
      `Pass ${index + 1}: ${item.name} (${item.quantity} x PKR ${item.price}) = PKR ${lineCost.toFixed(2)}`
    );
    index++;
  } while (index < bookings.length);

  console.log(`Summary -> Total units: ${totalUnits}, Subtotal: PKR ${totalCost.toFixed(2)}`);
  return { totalUnits, totalCost };
}

console.log("=== Non-empty array test ===");
summarizeBookingsWithDoWhile(sampleBookings);

console.log("\n=== Empty array guard test ===");
summarizeBookingsWithDoWhile([]);

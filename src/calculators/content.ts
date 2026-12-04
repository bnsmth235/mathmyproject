import type { Tool } from "./directory";

export const content: Record<
  Tool,
  {
    title: string;
    formula: string;
    example: string;
    question: string;
    answer: string;
    related: Tool[];
    source?: string;
  }
> = {
  "cubic-yard": {
    title: "Cubic Yard Calculator for Volume and Fill",
    formula:
      "Multiply length × width × depth in feet for each area. Add the cubic feet, apply the extra percentage, and divide by 27 for cubic yards.",
    example:
      "An area measuring 9 ft × 9 ft × 4 in is 27 cubic feet, or 1 cubic yard. Two identical areas need 2 cubic yards before any allowance.",
    question: "How do I measure an irregular area?",
    answer:
      "Divide the project into rectangles and enter each one separately. Use a representative depth for each section if depth varies. Overlapping rectangles count the same space twice.",
    related: ["gravel", "mulch", "soil"],
  },
  gravel: {
    title: "Gravel Calculator for Tons, Cubic Yards, and Cost",
    formula:
      "Multiply length × width × depth in feet, divide by 27, and apply the extra percentage. Multiply the adjusted cubic yards by the bulk density for US short tons. Multiply the quantity by the price for its matching unit.",
    example:
      "A 9 ft × 9 ft area at 4 in deep is 1 cubic yard. With 10% extra, 1.10 cubic yards of crushed gravel at 1.45 short tons per cubic yard weighs about 1.60 short tons. At $50 per short ton, the estimate is $79.75 before delivery and tax.",
    question: "What density should I use for gravel?",
    answer:
      "Use your supplier’s loose bulk density when available. The presets are approximate and depend on moisture and stone grading. For a specified compacted depth, ask your supplier how much loose gravel to order. The extra percentage only adds material by volume.",
    related: ["cubic-yard", "paver-base"],
    source:
      "https://static1.squarespace.com/static/682cc3bb7d5dca79f7402fb4/t/682fc17c2ca06304b9382ee0/1747960189490/calculating-material-needs.pdf#page=2",
  },
  "concrete-slab": {
    title: "Concrete Slab Calculator for Ready-Mix and Bags",
    formula:
      "Multiply length × width × thickness in feet and apply the extra percentage. Divide cubic feet by 27 for ready-mix cubic yards. For bags, divide the adjusted cubic feet by bag yield and round up.",
    example:
      "A 10 ft × 6 ft slab at 4 in thick is 20 cubic feet, or about 0.74 cubic yards. It takes 67 forty-pound bags, 45 sixty-pound bags, or 34 eighty-pound bags at the example yields.",
    question: "Will every bag yield the volume listed here?",
    answer:
      "Example yields are 0.30, 0.45, and 0.60 cubic feet for 40-, 60-, and 80-lb bags. Check your product’s package before purchasing. Use the thickness specified for your project and check the supplier’s order increments.",
    related: ["concrete-cost", "fence-post", "cubic-yard"],
    source:
      "https://www.quikrete.com/pdfs/data_sheet-concrete%20mix%201101.pdf#page=1",
  },
  "square-footage": {
    title: "Square Footage Calculator for Rooms and Surfaces",
    formula:
      "For a rectangle, multiply length × width. For a circle, multiply π × (diameter ÷ 2)². For a triangle, multiply base × perpendicular height ÷ 2. Add the areas and apply the extra percentage.",
    example:
      "A 12 ft × 10 ft room is 120 square feet. A triangular nook with a 6 ft base and 4 ft perpendicular height adds 12 square feet. With 10% extra, plan for 145.2 square feet.",
    question: "How do I estimate flooring from square footage?",
    answer:
      "Add the sections and enter the allowance recommended for your installation pattern and product. Divide the adjusted area by the coverage on one box and round up to whole boxes.",
    related: ["paver-base", "board-foot", "concrete-slab"],
  },
  mulch: {
    title: "Mulch Calculator for Cubic Yards, Bags, and Cost",
    formula:
      "Multiply each bed’s length, width, and mulch depth in feet. Add the volumes, apply the allowance, and divide by 27 for bulk cubic yards. Divide cubic feet by bag volume and round up for whole bags.",
    example:
      "A 12 × 9 ft flower bed at 3 in needs 27 ft³, or 1 yd³. An 8 × 3 ft border at 2 in adds 4 ft³. Together they need 16 two-cubic-foot bags before any allowance.",
    question: "Should I buy mulch in bulk or in bags?",
    answer:
      "Compare the bulk volume at your quoted yard price with the cost of whole bags. Ask about delivery charges and minimum orders. Bags can be easier to carry to small or scattered beds.",
    related: ["soil", "cubic-yard", "gravel"],
  },
  soil: {
    title: "Soil Calculator for Raised Beds and Garden Coverage",
    formula:
      "Multiply the inside length and width by soil fill depth for each raised bed. For garden coverage, multiply each rectangular section’s area by the depth of the added layer. Add the volumes and divide by labeled bag volume, rounding up.",
    example:
      "Two 8 × 4 ft beds filled 10 in deep need about 53.33 ft³, 1.98 yd³, or 1.51 m³. At 1.5 ft³ per bag, buy 36 bags.",
    question: "How much soil do I need if a bed already has soil?",
    answer:
      "Enter only the depth you intend to add. Measure inside the walls and leave your desired headroom. Use the volume printed on the bag and check with your supplier about settling and bulk order increments.",
    related: ["mulch", "cubic-yard", "square-footage"],
  },
  "board-foot": {
    title: "Board Foot Calculator for Lumber Volume and Cost",
    formula:
      "Board feet per board = thickness (in) × width (in) × length (ft) ÷ 12. Multiply by the number of boards and add all entries. Multiply the total by the price per board foot.",
    example:
      "A board measuring 2 in × 6 in × 8 ft contains 8 board feet. Three contain 24 board feet and cost $96 at $4 per board foot.",
    question: "Should I use nominal or actual lumber dimensions?",
    answer:
      "Use measured dimensions for physical volume. For a purchase estimate, ask which dimensions the seller bills and enter those under supplier billing dimensions. A nominal 2 × 6 and a measured 1½ × 5½ give different results; the calculator uses the dimensions you enter.",
    related: ["fence-post", "square-footage", "cubic-yard"],
  },
  "concrete-cost": {
    title: "Concrete Cost Calculator for Ready-Mix and Bagged Concrete",
    formula:
      "Multiply slab length × width × thickness and add waste. Divide cubic feet by 27 for ready-mix or divide by bag yield and round up. Apply each quoted rate to its matching quantity.",
    example:
      "A 9 × 9 ft slab at 4 in uses 1 yd³ before waste. At an illustrative $135/yd³ or $5 per 80-lb bag yielding 0.60 ft³, materials are $135 ready-mix or $225 for 45 bags.",
    question: "What do the estimates include?",
    answer:
      "Enter your own supplier prices. The optional delivery and labor inputs apply to the option shown beside each field. Check short-load fees, minimum orders, taxes, and other costs with your supplier. Bag yields are examples; check your product label.",
    related: ["concrete-slab", "fence-post", "paver-base"],
  },
  "paver-base": {
    title: "Paver Base Calculator for Gravel, Sand, and Pavers",
    formula:
      "Multiply surface area by each layer’s depth to find its volume. Multiply each volume by the matching bulk density for weight. Divide surface area by the area of one paver plus its joint spacing in each direction and round up.",
    example:
      "A 10 × 12 ft patio at 6 in of gravel and 1 in of sand needs 60 ft³ of gravel and 10 ft³ of sand. One-square-foot pavers with zero joint allowance give a starting estimate of 120.",
    question: "Which depths and paver counts should I order from?",
    answer:
      "The example depths illustrate the calculation. Use the depths specified for your site and intended loads, and ask how much loose material will compact to those depths. The area-based count excludes cuts, borders, pattern effects, and breakage.",
    related: ["gravel", "square-footage", "concrete-cost"],
  },
  "fence-post": {
    title: "Fence Post Calculator for Spacing and Concrete Bags",
    formula:
      "Round fence length ÷ maximum spacing up to get intervals. Add one post for the second endpoint. Calculate cylindrical hole volume as π × radius² × depth, then subtract the volume of the embedded rectangular post.",
    example:
      "A 25 ft straight run at a maximum spacing of 8 ft needs 4 intervals of 6.25 ft and 5 posts. With 12 in diameter holes, 24 in deep, and 6 × 6 in actual posts, each hole takes about 1.07 ft³ of concrete.",
    question: "How do corners, gates, and hole depth affect the estimate?",
    answer:
      "Enter straight runs separately, count each shared corner once, and account for gate openings and their supports separately. Use actual rectangular post dimensions and enter the concrete-filled depth, assuming the post spans that depth. Determine the required depth from local frost conditions, soil, loads, and applicable building requirements.",
    related: ["concrete-slab", "concrete-cost", "board-foot"],
  },
};

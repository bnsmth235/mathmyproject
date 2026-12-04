export const calculators = [
  {
    id: "cubic-yard",
    name: "Cubic Yard Calculator",
    category: "Volume & materials",
    description:
      "Find the combined volume of one or more areas in cubic yards, cubic feet, and cubic meters.",
    keywords: "volume fill dirt soil mulch",
  },
  {
    id: "gravel",
    name: "Gravel Calculator",
    category: "Volume & materials",
    description:
      "Estimate gravel volume, US short tons, and material cost for a driveway, path, or landscape bed.",
    keywords: "aggregate stone driveway tons cost",
  },
  {
    id: "concrete-slab",
    name: "Concrete Slab Calculator",
    category: "Volume & materials",
    description:
      "Estimate ready-mix volume, concrete bag counts, and material cost for a rectangular slab.",
    keywords: "cement patio concrete bags cost",
  },
  {
    id: "square-footage",
    name: "Square Footage Calculator",
    category: "Area",
    description:
      "Combine rectangular, circular, and triangular areas to estimate how much surface material you need.",
    keywords: "area flooring room tile landscaping",
  },
  {
    id: "mulch",
    name: "Mulch Calculator",
    category: "Landscaping",
    description:
      "Estimate mulch for garden beds in cubic yards, cubic feet, or bags, and compare bulk and bag prices.",
    keywords: "landscaping flower beds wood chips bark",
  },
  {
    id: "soil",
    name: "Soil Calculator",
    category: "Landscaping",
    description:
      "Find how much soil you need for raised beds or garden coverage, then compare bulk soil and bags.",
    keywords:
      "raised bed soil calculator topsoil planters how much soil do i need",
  },
  {
    id: "board-foot",
    name: "Board Foot Calculator",
    category: "Construction",
    description:
      "Calculate board feet per board, combine mixed lumber sizes, and estimate cost at your supplier’s rate.",
    keywords: "lumber hardwood nominal actual woodworking board feet",
  },
  {
    id: "concrete-cost",
    name: "Concrete Cost Calculator",
    category: "Construction",
    description:
      "Compare ready-mix and bagged concrete costs for a slab using your own prices, delivery, and labor.",
    keywords: "cement price estimate bags delivery labor",
  },
  {
    id: "paver-base",
    name: "Paver Base Calculator",
    category: "Landscaping",
    description:
      "Estimate gravel base, leveling sand, and paver quantities for a patio or walkway.",
    keywords: "aggregate bedding sand patio walkway paving",
  },
  {
    id: "fence-post",
    name: "Fence Post Calculator",
    category: "Construction",
    description:
      "Count posts for a straight fence run and estimate concrete per hole after accounting for post displacement.",
    keywords: "fencing spacing concrete footing holes bags",
  },
] as const;

export type Tool = (typeof calculators)[number]["id"];
export const toolPath = (id: Tool) => `/calculators/${id}/`;

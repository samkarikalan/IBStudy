/* Original, illustrative revision diagrams. No external images or student data. */
const VisualAids=(()=>{
 const lessons={
 "bio-l01": [
  "Evolution versus individual change",
  "compare",
  [
   [
    "Individual",
    "Acclimatization: one organism changes during its lifetime."
   ],
   [
    "Population",
    "Evolution: inherited allele frequencies change across generations."
   ]
  ],
  "Evolution describes populations, not a choice made by an individual."
 ],
 "bio-l02": [
  "Selection changes allele frequencies",
  "bars",
  [
   [
    "Before: advantageous allele",
    20
   ],
   [
    "After: advantageous allele",
    65
   ]
  ],
  "Illustrative frequencies (%); selection acts on phenotypes, while populations evolve."
 ],
 "bio-l03": [
  "Heterozygous monohybrid cross",
  "matrix",
  [
   [
    "Gametes",
    "A",
    "a"
   ],
   [
    "A",
    "AA",
    "Aa"
   ],
   [
    "a",
    "Aa",
    "aa"
   ]
  ],
  "Aa × Aa → genotype ratio 1:2:1; phenotype ratio 3:1 only with complete dominance."
 ],
 "bio-l04": [
  "Linkage versus independent assortment",
  "compare",
  [
   [
    "Unlinked genes",
    "AaBb → AB, Ab, aB, ab at equal probabilities when assortment is independent."
   ],
   [
    "Linked genes",
    "Parental combinations tend to be more frequent; crossing over can produce recombinants."
   ]
  ],
  "Linked genes do not necessarily show the 9:3:3:1 dihybrid ratio."
 ],
 "bio-l05": [
  "From DNA to phenotype",
  "flow",
  [
   "DNA base sequence changes",
   "mRNA codon may change",
   "Amino acid may change",
   "Protein function may change",
   "Phenotype may change"
  ],
  "A mutation need not alter the amino acid or phenotype."
 ],
 "bio-l06": [
  "Targeted gene editing",
  "flow",
  [
   "Guide RNA recognizes target DNA",
   "Cas enzyme cuts DNA",
   "Cell repair modifies sequence",
   "Sequence and phenotype checks"
  ],
  "Editing a sequence and demonstrating a functional effect are different tasks."
 ],
 "bio-l07": [
  "Same DNA, different expression",
  "compare",
  [
   [
    "Cell A",
    "Gene X active → protein X produced"
   ],
   [
    "Cell B",
    "Gene X inactive → little or no protein X produced"
   ]
  ],
  "Different expression patterns can produce different cell types without changing the DNA sequence."
 ],
 "bio-l08": [
  "Read data before explaining it",
  "flow",
  [
   "Read axes and units",
   "Describe pattern using values",
   "Identify variation and anomalies",
   "Explain with biology",
   "Evaluate limits"
  ],
  "A correlation alone cannot establish a causal mechanism."
 ],
 "bio-l09": [
  "Retrieval practice cycle",
  "flow",
  [
   "Recall without looking",
   "Answer a timed question",
   "Check against guidance",
   "Correct misconceptions",
   "Retry later"
  ],
  "Prioritize the errors you can now explain, not the notes you have merely reread."
 ],
 "chem-l01": [
  "Changes of state",
  "flow",
  [
   "Solid → melting → liquid",
   "Liquid → vaporization → gas",
   "Gas → condensation → liquid",
   "Liquid → freezing → solid"
  ],
  "During a phase change at constant pressure, a pure substance can absorb or release energy without changing temperature."
 ],
 "chem-l02": [
  "Isotopes of carbon",
  "matrix",
  [
   [
    "Atom",
    "Protons",
    "Neutrons"
   ],
   [
    "¹²C",
    "6",
    "6"
   ],
   [
    "¹³C",
    "6",
    "7"
   ],
   [
    "¹⁴C",
    "6",
    "8"
   ]
  ],
  "Atomic number = protons; mass number = protons + neutrons."
 ],
 "chem-l03": [
  "Electron transitions",
  "flow",
  [
   "Lower energy level",
   "Absorb photon → higher level",
   "Drop to lower level",
   "Emit photon: ΔE = hf"
  ],
  "Discrete energy differences produce discrete spectral lines."
 ],
 "chem-l04": [
  "Mole calculation bridge",
  "compare",
  [
   [
    "Mass → moles",
    "n = m/M"
   ],
   [
    "Particles → moles",
    "n = N/Nₐ"
   ],
   [
    "Solution → moles",
    "n = cV (V in dm³)"
   ]
  ],
  "Convert into moles before using the balanced equation ratio."
 ],
 "chem-l05": [
  "Boyle's law",
  "plot",
  {
   "x": "Volume (arbitrary units)",
   "y": "Pressure (arbitrary units)",
   "xmax": 5,
   "ymax": 5,
   "series": [
    [
     "P = 4/V",
     [
      [
       1,
       4
      ],
      [
       1.25,
       3.2
      ],
      [
       1.5,
       2.67
      ],
      [
       2,
       2
      ],
      [
       2.5,
       1.6
      ],
      [
       3,
       1.33
      ],
      [
       4,
       1
      ],
      [
       5,
       0.8
      ]
     ]
    ]
   ]
  },
  "At constant temperature and amount, pressure is inversely proportional to volume."
 ],
 "chem-l06": [
  "Ionic lattice",
  "lattice",
  [
   "Na⁺",
   "Cl⁻"
  ],
  "Alternating oppositely charged ions form an extended lattice; there are no discrete NaCl molecules in the solid."
 ],
 "chem-l07": [
  "Molecular geometry",
  "matrix",
  [
   [
    "Electron domains",
    "Example shape",
    "Angle"
   ],
   [
    "2",
    "Linear",
    "180°"
   ],
   [
    "3",
    "Trigonal planar",
    "120°"
   ],
   [
    "4",
    "Tetrahedral",
    "109.5°"
   ]
  ],
  "Lone pairs can change molecular shape and compress bond angles."
 ],
 "chem-l08": [
  "Metallic bonding",
  "metal",
  [
   "M⁺",
   "e⁻"
  ],
  "Positive metal ion cores are held by attraction to delocalized, mobile electrons (schematic)."
 ],
 "chem-l09": [
  "Structure determines properties",
  "matrix",
  [
   [
    "Structure",
    "Typical behavior"
   ],
   [
    "Ionic",
    "Conducts molten or aqueous"
   ],
   [
    "Simple molecular",
    "Often low melting point"
   ],
   [
    "Metallic",
    "Conducts as solid"
   ],
   [
    "Giant covalent",
    "Usually high melting point"
   ]
  ],
  "Explain the particles present, bonding and what must move or be overcome."
 ],
 "chem-l10": [
  "Periodic trends",
  "compare",
  [
   [
    "Across a period →",
    "Atomic radius generally decreases; first ionization energy generally increases."
   ],
   [
    "Down a group ↓",
    "Atomic radius generally increases; first ionization energy generally decreases."
   ]
  ],
  "Nuclear charge, shielding and distance explain trends; ionization energy has exceptions."
 ],
 "chem-l11": [
  "Recognize functional groups",
  "matrix",
  [
   [
    "Family",
    "Key structural feature"
   ],
   [
    "Alcohol",
    "R–OH"
   ],
   [
    "Aldehyde",
    "R–CHO"
   ],
   [
    "Ketone",
    "R–CO–R′"
   ],
   [
    "Carboxylic acid",
    "R–COOH"
   ],
   [
    "Ester",
    "R–COO–R′"
   ]
  ],
  "Locate the functional group before naming the compound."
 ],
 "chem-l12": [
  "Exothermic energy profile",
  "plot",
  {
   "x": "Reaction progress",
   "y": "Relative energy",
   "xmax": 10,
   "ymax": 10,
   "series": [
    [
     "Energy",
     [
      [
       0,
       5
      ],
      [
       1,
       5
      ],
      [
       2,
       5.5
      ],
      [
       3,
       7
      ],
      [
       4,
       8.5
      ],
      [
       5,
       9
      ],
      [
       6,
       7
      ],
      [
       7,
       4
      ],
      [
       8,
       2.5
      ],
      [
       9,
       2
      ],
      [
       10,
       2
      ]
     ]
    ]
   ]
  },
  "Activation energy = peak − reactants; ΔH = products − reactants (negative here)."
 ],
 "chem-l13": [
  "Hess's law energy accounting",
  "compare",
  [
   [
    "Direct route",
    "Reactants → products: ΔH"
   ],
   [
    "Indirect route",
    "Reactants → intermediate → products: ΔH₁ + ΔH₂"
   ]
  ],
  "Same start and finish means same total enthalpy change. Reverse an equation, reverse its ΔH."
 ],
 "chem-l14": [
  "Complete combustion",
  "flow",
  [
   "Fuel + oxygen",
   "Combustion",
   "CO₂ + H₂O (hydrocarbon fuel)",
   "Energy transferred to surroundings"
  ],
  "Compare fuels per mole and per gram; incomplete combustion may produce CO and soot."
 ],
 "chem-l15": [
  "Gibbs energy decision",
  "matrix",
  [
   [
    "ΔH",
    "ΔS",
    "ΔG = ΔH − TΔS"
   ],
   [
    "−",
    "＋",
    "Negative at all T > 0"
   ],
   [
    "＋",
    "−",
    "Positive at all T > 0"
   ],
   [
    "−",
    "−",
    "Favorable at low T"
   ],
   [
    "＋",
    "＋",
    "Favorable at high T"
   ]
  ],
  "Assuming ΔH and ΔS retain their signs; thermodynamic favorability does not imply a fast reaction."
 ],
 "chem-l16": [
  "Stoichiometry pathway",
  "flow",
  [
   "Balance equation",
   "Convert known quantity to moles",
   "Apply coefficient ratio",
   "Convert to requested unit"
  ],
  "For limiting reactants, compare available moles divided by their coefficients."
 ],
 "chem-l17": [
  "Catalyst versus uncatalyzed pathway",
  "plot",
  {
   "x": "Reaction progress",
   "y": "Relative energy",
   "xmax": 10,
   "ymax": 10,
   "series": [
    [
     "Without catalyst",
     [
      [
       0,
       3
      ],
      [
       2,
       4
      ],
      [
       4,
       8
      ],
      [
       5,
       9
      ],
      [
       6,
       8
      ],
      [
       8,
       2
      ],
      [
       10,
       2
      ]
     ]
    ],
    [
     "With catalyst",
     [
      [
       0,
       3
      ],
      [
       2,
       3.5
      ],
      [
       4,
       5
      ],
      [
       5,
       5.5
      ],
      [
       6,
       5
      ],
      [
       8,
       2
      ],
      [
       10,
       2
      ]
     ]
    ]
   ]
  },
  "A catalyst lowers activation energy, not the overall enthalpy change or equilibrium constant."
 ],
 "chem-l18": [
  "Dynamic equilibrium",
  "compare",
  [
   [
    "Forward reaction",
    "Reactants → products"
   ],
   [
    "Reverse reaction",
    "Products → reactants"
   ]
  ],
  "At equilibrium, rates are equal; concentrations remain constant, not necessarily equal."
 ],
 "chem-l19": [
  "Conjugate acid–base pairs",
  "matrix",
  [
   [
    "Acid",
    "Base after H⁺ loss"
   ],
   [
    "H₃O⁺",
    "H₂O"
   ],
   [
    "NH₄⁺",
    "NH₃"
   ],
   [
    "CH₃COOH",
    "CH₃COO⁻"
   ]
  ],
  "A conjugate pair differs by one proton."
 ],
 "chem-l20": [
  "Electron transfer",
  "compare",
  [
   [
    "Oxidation",
    "Zn → Zn²⁺ + 2e⁻ (loss)"
   ],
   [
    "Reduction",
    "Cu²⁺ + 2e⁻ → Cu (gain)"
   ]
  ],
  "OIL RIG: Oxidation Is Loss; Reduction Is Gain of electrons."
 ],
 "chem-l21": [
  "Radical chain reaction",
  "flow",
  [
   "Initiation: Cl₂ → 2Cl· (light)",
   "Propagation: Cl· + CH₄ → HCl + CH₃·",
   "Propagation: CH₃· + Cl₂ → CH₃Cl + Cl·",
   "Termination: two radicals combine"
  ],
  "Homolytic fission gives each fragment one electron. Propagation regenerates a radical; termination removes radicals."
 ],
 "chem-l22": [
  "Organic reaction patterns",
  "compare",
  [
   [
    "Substitution",
    "One group replaces another."
   ],
   [
    "Addition",
    "Atoms or groups add across a multiple bond."
   ],
   [
    "Elimination",
    "Groups are removed to form a multiple bond."
   ]
  ],
  "Curly arrows start at an electron pair and point to where it moves."
 ],
 "eng-l01": [
  "Audience, purpose, context",
  "compare",
  [
   [
    "Audience",
    "Who is being addressed?"
   ],
   [
    "Purpose",
    "What response is intended?"
   ],
   [
    "Context",
    "Where, when and why is it produced?"
   ]
  ],
  "Support each inference with textual evidence."
 ],
 "eng-l02": [
  "Choice → effect",
  "flow",
  [
   "Specific language or visual choice",
   "Evidence from the text",
   "Effect on meaning or audience",
   "Link to purpose"
  ],
  "Do not merely name a device; explain what it does here."
 ],
 "eng-l03": [
  "Analytical paragraph: weak vs stronger",
  "compare",
  [
   [
    "Weak",
    "The writer uses imagery."
   ],
   [
    "Stronger",
    "The image of a locked gate suggests exclusion, framing access as a privilege."
   ]
  ],
  "Make a defensible interpretation and support it with precise evidence."
 ],
 "eng-l04": [
  "Narrative tools",
  "compare",
  [
   [
    "Narrative voice",
    "Who tells the story? What is withheld?"
   ],
   [
    "Setting",
    "What constraints or atmosphere are created?"
   ],
   [
    "Symbolism",
    "What meaning is built by repeated imagery?"
   ]
  ],
  "Connect form and technique to interpretation rather than retelling the plot."
 ],
 "eng-l05": [
  "Comparative paragraph",
  "flow",
  [
   "Shared argument",
   "Text A: evidence + analysis",
   "Text B: evidence + analysis",
   "Explain similarity or difference",
   "Return to the question"
  ],
  "Compare throughout; avoid two unrelated mini-essays."
 ],
 "eng-l06": [
  "Global issue and individual oral",
  "flow",
  [
   "Define a specific global issue",
   "Analyze choices in extract A",
   "Connect to wider work or body",
   "Analyze choices in extract B",
   "Connect both to global issue"
  ],
  "A global issue must matter beyond the individual text; analyze how it is represented."
 ],
 "eng-l07": [
  "Replace vague verbs",
  "matrix",
  [
   [
    "Vague",
    "More precise possibilities"
   ],
   [
    "shows",
    "illustrates / foregrounds"
   ],
   [
    "says",
    "asserts / suggests"
   ],
   [
    "makes",
    "constructs / intensifies"
   ],
   [
    "uses",
    "deploys / juxtaposes"
   ]
  ],
  "Choose the verb that accurately describes the specific effect."
 ],
 "eng-l08": [
  "Timed paper revision",
  "flow",
  [
   "Plan a focused thesis",
   "Write evidence-led paragraphs",
   "Compare against criteria",
   "Record recurring errors",
   "Retry one weak section"
  ],
  "Review quality of analysis, organization and language, not only the score."
 ]
};
 const topics={
 "math:5-1": [
  "Derivative as a slope",
  "plot",
  {
   "x": "x",
   "y": "y",
   "xmax": 4,
   "ymax": 16,
   "series": [
    [
     "y = x²",
     [
      [
       0,
       0
      ],
      [
       1,
       1
      ],
      [
       2,
       4
      ],
      [
       3,
       9
      ],
      [
       4,
       16
      ]
     ]
    ],
    [
     "Tangent at x = 2",
     [
      [
       1,
       0
      ],
      [
       2,
       4
      ],
      [
       3,
       8
      ],
      [
       4,
       12
      ]
     ]
    ]
   ]
  },
  "The derivative at x = 2 is the tangent slope 4, not the average slope over a finite interval."
 ],
 "math:5-3": [
  "Power rule",
  "matrix",
  [
   [
    "Function",
    "Derivative"
   ],
   [
    "x⁵",
    "5x⁴"
   ],
   [
    "3x²",
    "6x"
   ],
   [
    "7",
    "0"
   ],
   [
    "x⁻¹",
    "−x⁻²"
   ]
  ],
  "Multiply by the exponent, then reduce the exponent by 1."
 ],
 "math:5-4": [
  "Tangent and normal lines",
  "compare",
  [
   [
    "Tangent",
    "Slope m = f′(a); y − f(a) = m(x − a)"
   ],
   [
    "Normal",
    "Slope −1/m, when m ≠ 0; perpendicular to tangent."
   ]
  ],
  "When the tangent is horizontal, the normal is vertical (x = a)."
 ],
 "math:5-6": [
  "Choose the differentiation rule",
  "matrix",
  [
   [
    "Expression",
    "Rule"
   ],
   [
    "uv",
    "u′v + uv′"
   ],
   [
    "u/v",
    "(u′v − uv′)/v²"
   ],
   [
    "f(g(x))",
    "f′(g(x))g′(x)"
   ]
  ],
  "Chain rule: differentiate outside, then multiply by the inside derivative."
 ],
 "math:5-7": [
  "Curvature of a graph",
  "compare",
  [
   [
    "f″ > 0",
    "Concave up (cup shape ∪)"
   ],
   [
    "f″ < 0",
    "Concave down (cap shape ∩)"
   ]
  ],
  "An inflection point needs a change in concavity, not merely f″ = 0."
 ],
 "math:5-8": [
  "Find and classify extrema",
  "flow",
  [
   "Write objective as one variable",
   "Set f′(x) = 0",
   "Check domain and endpoints",
   "Classify using sign or f″",
   "Answer in context"
  ],
  "An endpoint can be a global maximum or minimum."
 ],
 "math:5-9": [
  "Motion relationships",
  "flow",
  [
   "Displacement s(t)",
   "Differentiate → velocity v(t)",
   "Differentiate → acceleration a(t)"
  ],
  "Integrate in the reverse direction; distance is the integral of speed |v|."
 ],
 "math:5-5": [
  "Definite integration",
  "plot",
  {
   "x": "x",
   "y": "y",
   "xmax": 4,
   "ymax": 4,
   "series": [
    [
     "y = x",
     [
      [
       0,
       0
      ],
      [
       4,
       4
      ]
     ]
    ]
   ],
   "shade": [
    0,
    2
   ]
  },
  "From 0 to 2, the area is ½ × 2 × 2 = 2. Signed integral and geometric area differ below the axis."
 ],
 "math:5-10": [
  "Reverse the power rule",
  "matrix",
  [
   [
    "Integrand",
    "Antiderivative"
   ],
   [
    "x²",
    "x³/3 + C"
   ],
   [
    "3x²",
    "x³ + C"
   ],
   [
    "1/x",
    "ln|x| + C"
   ],
   [
    "cos x",
    "sin x + C"
   ]
  ],
  "Add one to the exponent and divide by the new exponent (except x⁻¹)."
 ],
 "math:5-11": [
  "Area between curves",
  "plot",
  {
   "x": "x",
   "y": "y",
   "xmax": 4,
   "ymax": 8,
   "series": [
    [
     "y = 2x",
     [
      [
       0,
       0
      ],
      [
       4,
       8
      ]
     ]
    ],
    [
     "y = x",
     [
      [
       0,
       0
      ],
      [
       4,
       4
      ]
     ]
    ]
   ]
  },
  "On [0, 4], the area between these lines is ∫(2x − x) dx = 8."
 ],
 "math:5-16": [
  "Integration technique choice",
  "compare",
  [
   [
    "Substitution",
    "Inner function and its derivative present? Try u = inner function."
   ],
   [
    "By parts",
    "Product of functions? Try ∫u dv = uv − ∫v du."
   ]
  ],
  "Check the result by differentiating."
 ],
 "math:5-18": [
  "Separable differential equation",
  "flow",
  [
   "dy/dx = g(x)h(y)",
   "Separate dy/h(y) = g(x) dx",
   "Integrate both sides",
   "Apply initial condition",
   "Check equilibrium solutions omitted by division"
  ],
  "Do not divide by h(y) without checking h(y) = 0."
 ],
 "math:5-19": [
  "Maclaurin building blocks",
  "matrix",
  [
   [
    "Function",
    "First terms near x = 0"
   ],
   [
    "eˣ",
    "1 + x + x²/2! + x³/3! + …"
   ],
   [
    "sin x",
    "x − x³/3! + …"
   ],
   [
    "cos x",
    "1 − x²/2! + …"
   ]
  ],
  "The coefficient of xⁿ is f⁽ⁿ⁾(0)/n!."
 ],
 "math:4-7": [
  "Expected value example",
  "matrix",
  [
   [
    "x",
    "P(X=x)",
    "xP"
   ],
   [
    "0",
    "0.25",
    "0"
   ],
   [
    "1",
    "0.50",
    "0.50"
   ],
   [
    "2",
    "0.25",
    "0.50"
   ],
   [
    "Total",
    "1.00",
    "1.00"
   ]
  ],
  "E(X) = ΣxP(X=x); a mean need not be a possible outcome."
 ],
 "math:4-8": [
  "Binomial model n = 4, p = 0.5",
  "bars",
  [
   [
    "0 successes",
    6.25
   ],
   [
    "1 success",
    25
   ],
   [
    "2 successes",
    37.5
   ],
   [
    "3 successes",
    25
   ],
   [
    "4 successes",
    6.25
   ]
  ],
  "Probabilities (%) sum to 100%; fixed n, independent trials and constant p."
 ],
 "math:4-9": [
  "Normal model shape",
  "plot",
  {
   "x": "Value (illustrative)",
   "y": "Relative density",
   "xmax": 6,
   "ymax": 1,
   "series": [
    [
     "Bell curve",
     [
      [
       0,
       0.011
      ],
      [
       1,
       0.135
      ],
      [
       2,
       0.607
      ],
      [
       3,
       1
      ],
      [
       4,
       0.607
      ],
      [
       5,
       0.135
      ],
      [
       6,
       0.011
      ]
     ]
    ]
   ]
  },
  "The symmetric normal curve is centered at the mean; probability is area, not curve height."
 ],
 "math:4-12": [
  "Standardize a value",
  "flow",
  [
   "Subtract the mean: x − μ",
   "Divide by standard deviation σ",
   "z = (x − μ)/σ",
   "Use standard normal probability"
  ],
  "A positive z lies above the mean; negative z lies below."
 ],
 "jpn:sp-1": [
  "Environment words by image cue",
  "compare",
  [
   [
    "🌳 森林（しんりん）",
    "Forest"
   ],
   [
    "🌏 地球（ちきゅう）",
    "Earth"
   ],
   [
    "♻️ 再利用（さいりよう）",
    "Reuse"
   ],
   [
    "💧 水（みず）",
    "Water"
   ]
  ],
  "Build an example sentence: 水を大切にしましょう。 Let’s use water carefully."
 ],
 "jpn:id-1": [
  "Identity and everyday habits",
  "compare",
  [
   [
    "👪 家族（かぞく）",
    "Family"
   ],
   [
    "🎨 趣味（しゅみ）",
    "Hobby"
   ],
   [
    "🏃 健康（けんこう）",
    "Health"
   ]
  ],
  "Say a full sentence: 私の趣味は読書です。 My hobby is reading."
 ],
 "jpn:ex-1": [
  "Travel word pictures",
  "compare",
  [
   [
    "🚆 電車（でんしゃ）",
    "Train"
   ],
   [
    "🏨 旅館（りょかん）",
    "Japanese inn"
   ],
   [
    "🗺️ 旅行（りょこう）",
    "Travel"
   ]
  ],
  "電車で京都へ行きました。 I went to Kyoto by train."
 ],
 "jpn:hi-1": [
  "Technology word pictures",
  "compare",
  [
   [
    "📱 携帯電話（けいたいでんわ）",
    "Mobile phone"
   ],
   [
    "💻 技術（ぎじゅつ）",
    "Technology"
   ],
   [
    "💬 情報（じょうほう）",
    "Information"
   ]
  ],
  "便利ですが、使いすぎに注意しましょう。 It is convenient, but let’s be careful not to overuse it."
 ],
 "jpn:so-1": [
  "School and community",
  "compare",
  [
   [
    "🏫 学校（がっこう）",
    "School"
   ],
   [
    "🤝 地域（ちいき）",
    "Local area/community"
   ],
   [
    "💼 仕事（しごと）",
    "Work"
   ]
  ],
  "地域の活動に参加します。 I participate in local activities."
 ],
 "jpn:writing": [
  "Build a Japanese sentence",
  "flow",
  [
   "Time: 昨日",
   "Topic: 私は",
   "Place: 図書館で",
   "Object: 本を",
   "Verb: 読みました"
  ],
  "昨日、私は図書館で本を読みました。 Yesterday I read a book at the library."
 ],
 "jpn:reading": [
  "Read for meaning",
  "flow",
  [
   "Scan headings and pictures",
   "Find names, times and keywords",
   "Identify connectors and tense",
   "Infer meaning from context",
   "Locate evidence for answers"
  ],
  "しかし signals contrast; だから signals a consequence."
 ],
 "jpn:listening": [
  "Listening signal words",
  "compare",
  [
   [
    "まず",
    "First"
   ],
   [
    "次に（つぎに）",
    "Next"
   ],
   [
    "しかし",
    "However"
   ],
   [
    "最後に（さいごに）",
    "Finally"
   ]
  ],
  "Listen for the relationship between ideas, not every word."
 ],
 "jpn:speaking": [
  "Oral response structure",
  "flow",
  [
   "Describe: この写真には…",
   "Interpret: …と思います",
   "Give a reason: なぜなら…",
   "Connect to a theme or experience"
  ],
  "Use a complete reason rather than listing disconnected vocabulary."
 ],
 "jpn:language": [
  "Particles at a glance",
  "matrix",
  [
   [
    "Particle",
    "Example",
    "Function"
   ],
   [
    "は",
    "私は",
    "Topic"
   ],
   [
    "を",
    "本を読む",
    "Object"
   ],
   [
    "で",
    "学校で勉強する",
    "Action location"
   ],
   [
    "に",
    "学校に行く",
    "Destination"
   ],
   [
    "が",
    "雨が降る",
    "Subject"
   ]
  ],
  "Particles signal grammatical roles; their use depends on the context."
 ],
 "bus:3-1": [
  "Money in, money out",
  "compare",
  [
   [
    "Revenue",
    "Selling price × quantity sold"
   ],
   [
    "Cost",
    "Fixed costs + variable costs"
   ],
   [
    "Profit",
    "Revenue − total cost"
   ]
  ],
  "Revenue is not profit, and profit is not necessarily cash."
 ],
 "bus:3-2": [
  "Types of business finance",
  "compare",
  [
   [
    "Internal",
    "Retained profit, sale of assets"
   ],
   [
    "External",
    "Loans, equity, trade credit"
   ]
  ],
  "Match funding term, cost, risk and control to the business need."
 ],
 "bus:3-3": [
  "Revenue, cost and profit",
  "bars",
  [
   [
    "Revenue",
    100
   ],
   [
    "Total cost",
    70
   ],
   [
    "Profit",
    30
   ]
  ],
  "Illustrative amounts (% of revenue); profit = revenue − total cost."
 ],
 "bus:3-5": [
  "Ratio interpretation",
  "matrix",
  [
   [
    "Ratio",
    "Formula"
   ],
   [
    "Gross profit margin",
    "Gross profit ÷ revenue × 100"
   ],
   [
    "Current ratio",
    "Current assets ÷ current liabilities"
   ],
   [
    "Acid-test ratio",
    "(Current assets − inventory) ÷ current liabilities"
   ]
  ],
  "Compare with past figures, competitors and sector context; no universal ideal ratio."
 ],
 "bus:3-7": [
  "Cash-flow forecast",
  "matrix",
  [
   [
    "Month",
    "Jan",
    "Feb"
   ],
   [
    "Opening cash",
    "100",
    "70"
   ],
   [
    "Inflows",
    "80",
    "130"
   ],
   [
    "Outflows",
    "110",
    "90"
   ],
   [
    "Closing cash",
    "70",
    "110"
   ]
  ],
  "Closing balance = opening balance + inflows − outflows. Figures are illustrative currency units."
 ],
 "bus:3-8": [
  "Investment appraisal",
  "compare",
  [
   [
    "Payback",
    "How long until initial investment is recovered?"
   ],
   [
    "ARR",
    "Average annual profit ÷ initial investment × 100 (check syllabus convention)."
   ]
  ],
  "Compare risk, cash timing and nonfinancial factors before recommending an option."
 ],
 "bus:5-5": [
  "Break-even chart",
  "plot",
  {
   "x": "Units sold",
   "y": "Currency (illustrative)",
   "xmax": 100,
   "ymax": 1000,
   "series": [
    [
     "Revenue",
     [
      [
       0,
       0
      ],
      [
       100,
       1000
      ]
     ]
    ],
    [
     "Total cost",
     [
      [
       0,
       300
      ],
      [
       100,
       700
      ]
     ]
    ]
   ],
   "marker": [
    50,
    500,
    "Break-even: 50 units"
   ]
  },
  "Price 10, variable cost 4, fixed costs 300 → 300/(10 − 4) = 50 units."
 ],
 "bus:1-4": [
  "Stakeholder interests",
  "compare",
  [
   [
    "Customers",
    "Quality, price"
   ],
   [
    "Employees",
    "Pay, job security"
   ],
   [
    "Owners",
    "Profit, growth"
   ],
   [
    "Community",
    "Environmental and social impact"
   ]
  ],
  "Identify possible conflicts and explain how a decision affects each group."
 ],
 "bus:4-5": [
  "Marketing mix",
  "compare",
  [
   [
    "Product / Price",
    "What is offered and at what price?"
   ],
   [
    "Place / Promotion",
    "Where is it sold and how is demand built?"
   ],
   [
    "People / Process / Physical evidence",
    "Who delivers it, how, and what tangible cues support it?"
   ]
  ],
  "The seven Ps must fit the target market and each other."
 ]
};
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
 function chart(d){
  const points=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot((b[0]-a[0])/d.xmax,(b[1]-a[1])/d.ymax)*160));return Array.from({length:n+1},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])};
  const pos=(x,y)=>'left:'+(x/d.xmax*100).toFixed(3)+'%;bottom:'+(y/d.ymax*100).toFixed(3)+'%';
  const ticks=[0,.25,.5,.75,1];
  const fmt=n=>Number(n.toFixed(2));
  let shade='';
  if(d.shade){const [lo,hi]=d.shade;for(let j=0;j<50;j++){const x=lo+(hi-lo)*(j+.5)/50;shade+='<span class="va-shade" style="left:'+(x/d.xmax*100)+'%;height:'+(x/d.ymax*100)+'%;width:'+((hi-lo)/50/d.xmax*100+.1)+'%"></span>'}}
  const plot=d.series.map(([label,ps],i)=>ps.slice(1).flatMap((b,j)=>points(ps[j],b)).map(([x,y])=>'<i aria-hidden="true" class="va-dot va-series-'+i+'" style="'+pos(x,y)+'"></i>').join('')).join('');
  const label=d.series.map(([name],i)=>'<span><i class="va-legend va-series-'+i+'"></i>'+esc(name)+'</span>').join('');
  return '<div class="va-chart"><div class="va-axis-title">'+esc(d.y)+'</div><div class="va-plot-wrap"><div class="va-y-labels">'+ticks.slice().reverse().map(f=>'<span>'+fmt(d.ymax*f)+'</span>').join('')+'</div><div class="va-plot">'+shade+plot+(d.marker?'<i class="va-point" style="'+pos(d.marker[0],d.marker[1])+'"></i>':'')+'</div></div><div class="va-x-labels">'+ticks.map(f=>'<span>'+fmt(d.xmax*f)+'</span>').join('')+'</div><div class="va-x-title">'+esc(d.x)+'</div><div class="va-legend-row">'+label+'</div>'+(d.marker?'<p class="va-marker-text">'+esc(d.marker[2])+'</p>':'')+'</div>';
 }
 function diagram(kind,items){
  if(kind==='flow')return '<ol class="va-flow">'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>';
  if(kind==='compare')return '<div class="va-compare">'+items.map(([a,b])=>'<div><strong>'+esc(a)+'</strong><span>'+esc(b)+'</span></div>').join('')+'</div>';
  if(kind==='matrix')return '<table class="va-matrix"><thead><tr>'+items[0].map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+items.slice(1).map(row=>'<tr>'+row.map((x,i)=>i===0?'<th scope="row">'+esc(x)+'</th>':'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  if(kind==='bars')return '<div class="va-bars">'+items.map(([label,value])=>'<div><div class="va-bar-label"><span>'+esc(label)+'</span><strong>'+esc(value)+'%</strong></div><div class="va-bar-track"><div style="width:'+value+'%"></div></div></div>').join('')+'</div>';
  if(kind==='plot')return chart(items);
  if(kind==='lattice')return '<div class="va-lattice" aria-label="Alternating positive and negative ions">'+Array.from({length:16},(_,i)=>'<span class="va-ion va-ion-'+((i+Math.floor(i/4))%2)+'">'+esc(items[(i+Math.floor(i/4))%2])+'</span>').join('')+'</div>';
  if(kind==='metal')return '<div class="va-metal" aria-label="Metal ion cores surrounded by mobile electrons">'+Array.from({length:9},()=>'<span class="va-metal-core">'+esc(items[0])+'</span>').join('')+[[24,16],[79,18],[48,28],[14,44],[65,43],[82,59],[31,65],[51,82],[13,90],[86,89]].map(([x,y])=>'<span class="va-electron" style="left:'+x+'%;top:'+y+'%">'+esc(items[1])+'</span>').join('')+'</div>';
  return '';
 }
 function render(record){if(!record)return '';const [title,kind,items,cue]=record;return '<section class="card va-card"><h3>'+esc(title)+'</h3><figure class="va-figure">'+diagram(kind,items)+'<figcaption>'+esc(cue)+'</figcaption></figure></section>'}
 return {inline:record=>{if(!record)return '';const [title,kind,items,cue]=record;return '<div class="va-card bio-visual"><h4>'+esc(title)+'</h4><figure class="va-figure">'+diagram(kind,items)+'<figcaption>'+esc(cue)+'</figcaption></figure></div>'},lesson:id=>render(lessons[id]),topic:(subject,id)=>render(topics[subject+':'+id]),hasTopic:(subject,id)=>!!topics[subject+':'+id],lessonIds:Object.keys(lessons),topicIds:Object.keys(topics)};
})();

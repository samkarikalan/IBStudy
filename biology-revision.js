/* Original supplementary Biology HL revision; illustrative data, not official IB mark schemes. */
const BiologyRevision = {
  "bio-l01": {
    "intro": "How do populations change, and when do they become different species?",
    "concepts": [
      [
        "Evolution",
        [
          [
            "Population",
            "A group of individuals of the same species in an area."
          ],
          [
            "Allele frequency",
            "The proportion of all copies of a gene that are a particular allele."
          ],
          [
            "Evolution",
            "A change in inherited characteristics, including allele frequencies, across generations. Individuals do not evolve during their lifetime."
          ]
        ]
      ],
      [
        "Evidence for common ancestry",
        [
          [
            "Homologous structures",
            "Similar underlying anatomy inherited from a common ancestor; function may differ."
          ],
          [
            "Analogous structures",
            "Similar functions evolved independently, such as insect and bird wings."
          ],
          [
            "DNA and fossils",
            "Sequence similarity and fossil evidence can support shared ancestry. Compare several lines of evidence."
          ]
        ],
        "limbs"
      ],
      [
        "How species form",
        [
          [
            "Biological species concept",
            "Members of a species can potentially interbreed and produce fertile offspring. It is difficult to apply to fossils and asexual organisms."
          ],
          [
            "Allopatric",
            "A physical barrier reduces gene flow; divergence may eventually cause reproductive isolation."
          ],
          [
            "Sympatric (HL)",
            "Reproductive isolation develops without geographic separation. Chromosome doubling in plants is one possible mechanism."
          ]
        ],
        [
          "Speciation pathway",
          "flow",
          [
            "Ancestral population",
            "Physical barrier reduces gene flow",
            "Mutation, drift and selection cause divergence",
            "Reproductive barriers develop",
            "New species may form"
          ],
          "A barrier alone does not prove speciation."
        ]
      ],
      [
        "Reproductive barriers",
        [
          [
            "Prezygotic",
            "Prevent mating or fertilization, e.g. different breeding times."
          ],
          [
            "Postzygotic",
            "Reduce viability or fertility of hybrids."
          ],
          [
            "Adaptive radiation",
            "Related lineages diversify into different ecological niches."
          ]
        ]
      ]
    ],
    "formulas": [
      [
        "Allele frequency",
        "Copies of allele A ÷ total copies of the gene",
        "Use gene copies, not individuals."
      ]
    ],
    "example": [
      "Allele frequency",
      "A gene pool contains 60 A alleles out of 200 copies.",
      [
        "Divide 60 by 200.",
        "0.30 = 30%.",
        "If the proportion increases across generations, that is evidence of evolution."
      ]
    ],
    "exam": [
      "Explain why a river separating two beetle populations may lead to speciation. (Original 4-mark example)",
      [
        "The river reduces gene flow between populations.",
        "Independent mutations, drift and different selection pressures cause genetic divergence.",
        "Differences may produce reproductive barriers.",
        "If reproductive isolation develops, the populations may become separate species."
      ]
    ],
    "pitfall": "Do not claim that geographic separation automatically creates a new species.",
    "recall": [
      "What is the difference between homology and analogy?",
      "What evidence would establish reproductive isolation?",
      "Why does evolution describe a population rather than an individual?"
    ],
    "recallAnswers": [
      "Homology reflects common ancestry; analogy reflects independently evolved similarity in function.",
      "Evidence that gene exchange is prevented or strongly reduced by barriers to successful reproduction, including hybrid sterility where applicable.",
      "Evolution concerns inherited variation changing across generations; individuals may acclimatize but do not change a population’s gene pool by themselves."
    ]
  },
  "bio-l02": {
    "intro": "Understand why some inherited traits become more common.",
    "concepts": [
      [
        "Natural selection",
        [
          [
            "Variation",
            "Individuals have different traits, partly due to mutation and recombination."
          ],
          [
            "Selection pressure",
            "Conditions such as food supply, climate or predators affect survival and reproduction."
          ],
          [
            "Fitness",
            "Relative reproductive success in a particular environment."
          ],
          [
            "Inheritance",
            "If successful individuals pass on heritable variants, allele frequencies can change over generations."
          ]
        ],
        [
          "Selection mechanism",
          "flow",
          [
            "Heritable variation",
            "Selection pressure",
            "Different reproductive success",
            "Inheritance",
            "Allele frequency changes"
          ],
          "Traits do not appear because organisms need them."
        ]
      ],
      [
        "Three selection patterns",
        [
          [
            "Directional",
            "One extreme is favoured; the mean tends to shift."
          ],
          [
            "Stabilizing",
            "Intermediate phenotypes are favoured; variation tends to decrease."
          ],
          [
            "Disruptive",
            "Both extremes are favoured over the intermediate."
          ]
        ],
        [
          "Selection patterns (schematic)",
          "plot",
          {
            "x": "Trait value (arbitrary units)",
            "y": "Relative frequency (arbitrary units)",
            "xmax": 8,
            "ymax": 1,
            "series": [
              [
                "Before selection",
                [
                  [
                    0,
                    0
                  ],
                  [
                    1,
                    0.12
                  ],
                  [
                    2,
                    0.4
                  ],
                  [
                    3,
                    0.8
                  ],
                  [
                    4,
                    1
                  ],
                  [
                    5,
                    0.8
                  ],
                  [
                    6,
                    0.4
                  ],
                  [
                    7,
                    0.12
                  ],
                  [
                    8,
                    0
                  ]
                ]
              ],
              [
                "Directional",
                [
                  [
                    0,
                    0
                  ],
                  [
                    1,
                    0
                  ],
                  [
                    2,
                    0.05
                  ],
                  [
                    3,
                    0.2
                  ],
                  [
                    4,
                    0.5
                  ],
                  [
                    5,
                    0.85
                  ],
                  [
                    6,
                    1
                  ],
                  [
                    7,
                    0.65
                  ],
                  [
                    8,
                    0.2
                  ]
                ]
              ]
            ]
          },
          "Illustrative shape: the directional peak shifts toward larger trait values."
        ]
      ],
      [
        "Gene pool calculations (HL)",
        [
          [
            "p and q",
            "The frequencies of two alleles, A and a. Their sum is 1."
          ],
          [
            "Hardy–Weinberg",
            "Predicts genotype frequencies under random mating, a very large population, and no selection, mutation or migration."
          ],
          [
            "Sexual and artificial selection",
            "Mate choice or human selection of breeding parents can also alter inherited characteristics."
          ]
        ]
      ]
    ],
    "formulas": [
      [
        "Counting alleles",
        "p(A) = (2AA + Aa) ÷ 2N",
        "AA and Aa are genotype counts; N is number of diploid individuals."
      ],
      [
        "Hardy–Weinberg",
        "p + q = 1; p² + 2pq + q² = 1",
        "p² = AA; 2pq = Aa; q² = aa (under equilibrium assumptions)."
      ]
    ],
    "example": [
      "Find carrier frequency",
      "9% of an equilibrium population expresses a fully recessive trait.",
      [
        "q² = 0.09, so q = √0.09 = 0.30.",
        "p = 1 − 0.30 = 0.70.",
        "Carrier frequency = 2pq = 2 × 0.70 × 0.30 = 0.42 = 42%."
      ]
    ],
    "exam": [
      "Explain natural selection in a population of insects exposed to a pesticide. (Original 4-mark example)",
      [
        "Heritable variation exists in resistance before exposure.",
        "The pesticide creates a selection pressure; resistant individuals tend to survive.",
        "Resistant survivors may produce relatively more offspring and pass resistance-associated alleles on.",
        "Resistance-associated alleles may increase in frequency over generations."
      ]
    ],
    "pitfall": "Do not confuse 30 percentage points with a 30% relative increase; do not use recessive phenotype frequency directly as q.",
    "recall": [
      "Define fitness.",
      "What assumptions does Hardy–Weinberg make?",
      "Why is survival alone not the same as fitness?"
    ],
    "recallAnswers": [
      "Relative reproductive contribution in a given environment.",
      "Random mating, very large population, no selection, mutation or migration.",
      "Survival contributes to fitness, but individuals must also reproduce and transmit alleles."
    ]
  },
  "bio-l03": {
    "intro": "Predict inheritance probabilities and connect genes to observable traits.",
    "concepts": [
      [
        "Genotype and phenotype",
        [
          [
            "Genotype",
            "The allele combination, such as AA, Aa or aa."
          ],
          [
            "Phenotype",
            "A measurable trait resulting from genotype, environment and their interaction."
          ],
          [
            "Dominance",
            "With complete dominance, AA and Aa have the same phenotype. Dominant does not mean more common or stronger."
          ]
        ]
      ],
      [
        "Meiosis and segregation",
        [
          [
            "Meiosis I",
            "Homologous chromosomes separate."
          ],
          [
            "Meiosis II",
            "Sister chromatids separate, producing haploid cells."
          ],
          [
            "Fertilization",
            "Two haploid gametes unite, restoring the diploid chromosome number."
          ]
        ],
        [
          "From parent to offspring",
          "flow",
          [
            "Aa parent (diploid)",
            "Meiosis separates alleles",
            "A or a gamete (haploid)",
            "Fertilization",
            "Offspring genotype"
          ],
          "Each allele has probability ½ in this simple model."
        ]
      ],
      [
        "Punnett square",
        [
          [
            "Monohybrid cross",
            "Follow the inheritance of one gene. Use a square to combine gametes."
          ],
          [
            "Test cross",
            "Cross an individual displaying a dominant phenotype with aa to investigate possible genotype."
          ]
        ],
        [
          "Aa × Aa",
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
          "Genotype 1:2:1; phenotype 3:1 with complete dominance."
        ]
      ],
      [
        "Other inheritance patterns",
        [
          [
            "Incomplete dominance",
            "Heterozygote has an intermediate phenotype."
          ],
          [
            "Codominance",
            "Both allele products are expressed, e.g. blood type AB."
          ],
          [
            "Multiple alleles",
            "A population can have more than two alleles at a locus; an individual still carries at most two in the diploid model."
          ]
        ]
      ]
    ],
    "formulas": [
      [
        "Independent offspring",
        "P(two aa offspring) = ¼ × ¼ = 1/16",
        "Each birth is an independent event under the model."
      ]
    ],
    "example": [
      "Test cross",
      "Cross an Aa plant with aa.",
      [
        "Gametes: A or a; the aa parent produces a only.",
        "Offspring: Aa and aa, each ½.",
        "Expected phenotype ratio 1:1 (complete dominance)."
      ]
    ],
    "exam": [
      "Explain why Aa × Aa can produce a recessive offspring. (Original 3-mark example)",
      [
        "Each heterozygous parent carries A and a.",
        "Alleles segregate during meiosis; each parent can produce a gametes.",
        "Fusion of two a gametes produces aa with probability ¼."
      ]
    ],
    "pitfall": "A predicted ratio is a probability, not a guarantee for a small family.",
    "recall": [
      "What separates in meiosis I and II?",
      "What is a test cross?",
      "How does codominance differ from incomplete dominance?"
    ],
    "recallAnswers": [
      "Homologous chromosomes in meiosis I; sister chromatids in meiosis II.",
      "Cross a dominant-phenotype organism with a homozygous recessive organism to investigate genotype.",
      "Codominance expresses both allele products; incomplete dominance gives an intermediate heterozygote phenotype."
    ]
  },
  "bio-l04": {
    "intro": "Choose the correct inheritance model before calculating.",
    "concepts": [
      [
        "Independent assortment",
        [
          [
            "Dihybrid cross",
            "Two genes are considered together. AaBb can produce AB, Ab, aB and ab at equal probabilities if the loci assort independently."
          ],
          [
            "9:3:3:1",
            "Expected phenotypes for AaBb × AaBb with independent assortment, complete dominance and equal viability."
          ]
        ]
      ],
      [
        "Linkage and crossing over",
        [
          [
            "Linked genes",
            "Loci on the same chromosome may be inherited together."
          ],
          [
            "Recombinants",
            "Crossing over between homologues in prophase I can produce new allele arrangements."
          ],
          [
            "Map distance",
            "Recombination percentage approximates distance for close loci; double crossovers can cause underestimation."
          ]
        ],
        [
          "Linked test cross: illustrative offspring",
          "matrix",
          [
            [
              "Class",
              "Count"
            ],
            [
              "AB (parental)",
              "42"
            ],
            [
              "ab (parental)",
              "40"
            ],
            [
              "Ab (recombinant)",
              "9"
            ],
            [
              "aB (recombinant)",
              "9"
            ]
          ],
          "Parental types are more frequent in this example."
        ]
      ],
      [
        "Sex-linked inheritance",
        [
          [
            "X-linked recessive",
            "An XY individual expresses a recessive allele on the single X chromosome in the simplified model."
          ],
          [
            "Conditional probability",
            "Among sons and among all offspring have different denominators."
          ]
        ],
        [
          "Carrier mother × unaffected father",
          "matrix",
          [
            [
              "Gametes",
              "Xᴴ",
              "Y"
            ],
            [
              "Xᴴ",
              "XᴴXᴴ",
              "XᴴY"
            ],
            [
              "Xʰ",
              "XᴴXʰ",
              "XʰY"
            ]
          ],
          "One affected son among two possible sons; ¼ of all births under equal probabilities."
        ]
      ],
      [
        "Testing ratios (HL)",
        [
          [
            "Chi-square",
            "Compare observed counts against counts expected under a specified genetic model."
          ],
          [
            "Decision",
            "If χ² exceeds the critical value, reject the model. Otherwise fail to reject; this does not prove the model."
          ],
          [
            "Continuous variation",
            "Polygenic traits often vary continuously; use a box plot to compare median, quartiles and spread."
          ]
        ]
      ]
    ],
    "formulas": [
      [
        "Product rule",
        "P(A_bb) = P(A_) × P(bb) = ¾ × ¼",
        "Only multiply when events are independent."
      ],
      [
        "Recombination frequency",
        "100 × recombinant offspring ÷ total offspring",
        "Example: 18 / 100 × 100 = 18%."
      ],
      [
        "Chi-square",
        "χ² = Σ (O − E)² / E",
        "O = observed; E = expected; degrees of freedom = categories − 1 for a fully specified ratio."
      ]
    ],
    "example": [
      "Check 9:3:3:1 ratio",
      "160 offspring: observed 84, 34, 32, 10.",
      [
        "Expected: 90, 30, 30, 10.",
        "χ² = 36/90 + 16/30 + 4/30 + 0/10 = 1.07 (rounded).",
        "df = 3; critical value 7.815 at 5%. Fail to reject the expected ratio."
      ]
    ],
    "exam": [
      "Explain why parental combinations can be more common in a linked-gene test cross. (Original 3-mark example)",
      [
        "The loci lie on the same chromosome.",
        "Alleles on the same homologous chromosome tend to pass together into gametes.",
        "Crossing over can generate recombinant gametes, but may occur less frequently between close loci."
      ]
    ],
    "pitfall": "Never apply the 9:3:3:1 ratio without checking its assumptions.",
    "recall": [
      "What creates recombinant chromosomes?",
      "Why may 50% recombination be ambiguous?",
      "What is the difference between failing to reject and proving a hypothesis?"
    ],
    "recallAnswers": [
      "Crossing over between homologous chromosomes during prophase I.",
      "It may reflect unlinked loci or widely separated linked loci.",
      "Failure to reject means insufficient evidence against the model; it does not establish that the model is true."
    ]
  },
  "bio-l05": {
    "intro": "Trace a DNA sequence change through RNA and protein to phenotype.",
    "concepts": [
      [
        "Mutation and variation",
        [
          [
            "Mutation",
            "A persistent change in genetic material. Replication errors and mutagens can contribute; repair mechanisms correct many changes."
          ],
          [
            "New alleles",
            "Mutation creates new sequence variants; recombination reshuffles existing variants."
          ],
          [
            "Germline vs somatic",
            "Germline changes may be passed to offspring; somatic changes are generally not inherited by offspring in animals."
          ]
        ]
      ],
      [
        "Substitutions",
        [
          [
            "Synonymous",
            "The codon changes but encodes the same amino acid."
          ],
          [
            "Missense",
            "A different amino acid is encoded."
          ],
          [
            "Nonsense",
            "A premature stop codon is produced."
          ]
        ],
        [
          "Coding DNA and predicted products",
          "matrix",
          [
            [
              "Coding triplet",
              "Predicted result"
            ],
            [
              "GAA → GAG",
              "Glu → Glu"
            ],
            [
              "GAA → GTA",
              "Glu → Val"
            ],
            [
              "GAA → TAA",
              "Glu → Stop"
            ]
          ],
          "The coding DNA corresponds to mRNA with T replaced by U."
        ]
      ],
      [
        "Insertions and deletions",
        [
          [
            "Frameshift",
            "Inserting or deleting nucleotides in a coding region changes downstream triplet grouping if the length is not a multiple of three."
          ],
          [
            "In-frame change",
            "A three-base insertion or deletion may add or remove an amino acid without shifting downstream codons."
          ]
        ],
        [
          "A one-base deletion (schematic)",
          "matrix",
          [
            [
              "Before",
              "ATG | GAA | TTT | GGA"
            ],
            [
              "After deleting first G of GAA",
              "ATG | AAT | TTG | GA…"
            ]
          ],
          "The grouping of triplets downstream has shifted."
        ]
      ],
      [
        "From mutation to phenotype",
        [
          [
            "Protein effect",
            "An amino acid substitution may change folding, active-site shape or activity, but not necessarily."
          ],
          [
            "Regulatory mutation",
            "May change gene expression rather than protein sequence."
          ],
          [
            "Conservation",
            "Similar sequences across species may reflect functional constraint; recent ancestry is another possible explanation."
          ]
        ],
        [
          "Possible consequences",
          "flow",
          [
            "DNA sequence changes",
            "mRNA or gene expression may change",
            "Protein sequence or quantity may change",
            "Phenotype may change"
          ],
          "Each arrow is possible, not inevitable."
        ]
      ]
    ],
    "formulas": [],
    "example": [
      "Predict the amino acid change",
      "Coding DNA: ATG GAA TTT TGA → ATG GTA TTT TGA.",
      [
        "Original mRNA: AUG GAA UUU UGA.",
        "Original product: Met–Glu–Phe–stop.",
        "Mutant mRNA: AUG GUA UUU UGA → Met–Val–Phe–stop. This is missense."
      ]
    ],
    "exam": [
      "Explain how a substitution could affect an enzyme. (Original 3-mark example)",
      [
        "A base substitution may alter an mRNA codon.",
        "The amino acid sequence may change, affecting folding or the active site.",
        "This may alter substrate binding or catalytic activity; some substitutions have little effect."
      ]
    ],
    "pitfall": "A mutation is not automatically harmful, beneficial or visible in the phenotype.",
    "recall": [
      "Which substitution produces an early stop?",
      "When does an indel cause a frameshift?",
      "How is a regulatory mutation different from a coding mutation?"
    ],
    "recallAnswers": [
      "Nonsense substitution.",
      "When the number of inserted or deleted coding bases is not a multiple of three.",
      "A regulatory change can affect timing or quantity of expression; a coding change may alter the polypeptide."
    ]
  },
  "bio-l06": {
    "intro": "Understand the principle of gene editing and judge the strength of experimental evidence.",
    "concepts": [
      [
        "Gene function",
        [
          [
            "Gene knockout",
            "Loss or disruption of a gene's function can help test its contribution to a phenotype."
          ],
          [
            "Gene editing",
            "A deliberate DNA sequence change at a chosen locus; differs from choosing breeding parents."
          ],
          [
            "CRISPR concept (HL)",
            "RNA-guided recognition allows a Cas protein to target DNA. Repair may produce a sequence change. This is conceptual, not a laboratory procedure."
          ]
        ]
      ],
      [
        "Evidence at different levels",
        [
          [
            "Sequence",
            "Shows whether a DNA change is present."
          ],
          [
            "Expression",
            "Measures RNA or protein abundance."
          ],
          [
            "Phenotype",
            "Measures a trait or biological function."
          ]
        ],
        [
          "Evidence ladder",
          "flow",
          [
            "DNA sequence evidence",
            "RNA or protein measurement",
            "Phenotype measurement",
            "Compare with suitable controls",
            "Interpret with limitations"
          ],
          "A sequence change alone cannot establish that a trait improved."
        ]
      ],
      [
        "Evaluate conclusions",
        [
          [
            "Controls and replication",
            "Comparable controls and independent replicates reduce alternative explanations."
          ],
          [
            "Rescue of function",
            "Restoration of a lost function can strengthen evidence that a gene contributes."
          ],
          [
            "Limitations",
            "Off-target changes, mosaicism, genetic background and environmental factors may complicate inference."
          ],
          [
            "Ethics",
            "Consider consent, heritability, ecological effects and uncertainty."
          ]
        ],
        [
          "Illustrative pigment measurements",
          "bars",
          [
            [
              "Control mean (100 units)",
              100
            ],
            [
              "Loss-of-function mean (42 units)",
              42
            ]
          ],
          "Bars show percentages of the control mean (synthetic measurements)."
        ]
      ]
    ],
    "formulas": [
      [
        "Relative decrease",
        "(Control mean − altered mean) ÷ control mean × 100",
        "For a nonzero positive control value."
      ]
    ],
    "example": [
      "Interpret pigment data",
      "Control values 98, 102, 100; altered group 40, 44, 42 arbitrary units.",
      [
        "Control mean = 100; altered mean = 42.",
        "Decrease = (100 − 42)/100 × 100 = 58%.",
        "The result supports a contribution of the gene to pigment production under these conditions; it is not proof that the gene alone determines the trait."
      ]
    ],
    "exam": [
      "Evaluate the claim that a gene alone determines a pigment because disruption reduces pigment. (Original 4-mark example)",
      [
        "Reduced pigment is consistent with a contribution of the gene.",
        "Other genes or environmental factors could influence pigment.",
        "Independent replication and matched controls strengthen the comparison.",
        "Restoration of function or additional evidence would help test causality; necessity is not the same as sufficiency."
      ]
    ],
    "pitfall": "Do not confuse verifying a DNA change with demonstrating a functional outcome.",
    "recall": [
      "What does a knockout investigate?",
      "Why measure phenotype as well as sequence?",
      "What can a matched control help rule out?"
    ],
    "recallAnswers": [
      "Whether loss of gene function affects the measured trait under the conditions.",
      "Sequence evidence confirms a change, whereas phenotype evidence tests functional effects.",
      "Differences caused by unrelated treatment conditions, genetic background or other confounders."
    ]
  },
  "bio-l07": {
    "intro": "Explain how cells with the same genome become specialized.",
    "concepts": [
      [
        "Different expression, same genome",
        [
          [
            "Gene expression",
            "Use of genetic information to produce functional RNA or protein."
          ],
          [
            "Transcriptome",
            "All RNA expressed in a cell at a particular time."
          ],
          [
            "Proteome",
            "The protein complement of a cell at a particular time."
          ],
          [
            "Differentiation",
            "Different expression patterns enable cells to perform different functions."
          ]
        ]
      ],
      [
        "Regulatory control",
        [
          [
            "Transcription factors",
            "Bind regulatory DNA regions and influence transcription."
          ],
          [
            "Promoter",
            "A region involved in transcription initiation."
          ],
          [
            "Epigenetics",
            "Changes to DNA-associated marks or chromatin can influence expression without changing the base sequence. Effects depend on context."
          ]
        ],
        [
          "Where expression is controlled",
          "flow",
          [
            "DNA accessibility and transcription factors",
            "Transcription → RNA",
            "RNA processing and turnover",
            "Translation → protein",
            "Protein modification and degradation"
          ],
          "A change at any stage may affect the final protein output."
        ]
      ],
      [
        "Interpret RNA and protein data",
        [
          [
            "mRNA abundance",
            "Reflects the balance of transcription and RNA degradation."
          ],
          [
            "Protein abundance",
            "Also depends on translation and protein turnover."
          ],
          [
            "Epigenetic patterns",
            "Some persist through cell division; many are reset during reproduction. Do not assume all changes are inherited across generations."
          ]
        ],
        [
          "Synthetic measurements",
          "matrix",
          [
            [
              "Cell",
              "mRNA (a.u.)",
              "Protein (a.u.)"
            ],
            [
              "A",
              "50",
              "100"
            ],
            [
              "B",
              "50",
              "30"
            ]
          ],
          "Equal RNA abundance with unequal protein abundance may indicate differences after transcription."
        ]
      ]
    ],
    "formulas": [
      [
        "Fold change",
        "New amount ÷ original amount",
        "0.25-fold means a 75% decrease."
      ],
      [
        "Percentage decrease",
        "(Original − new) ÷ original × 100",
        "Original must be nonzero."
      ]
    ],
    "example": [
      "Compare expression",
      "mRNA decreases from 240 to 60 arbitrary units.",
      [
        "Fold change = 60/240 = 0.25.",
        "Relative decrease = (240 − 60)/240 × 100 = 75%.",
        "Protein activity may not fall by the same percentage; additional measurements are needed."
      ]
    ],
    "exam": [
      "Explain how a neuron and a liver cell can have different proteins despite similar genomes. (Original 3-mark example)",
      [
        "Most nucleated somatic cells contain similar genetic information.",
        "Different regulatory signals and transcription factors activate or repress different genes.",
        "Different RNA and protein outputs contribute to cell specialization."
      ]
    ],
    "pitfall": "Do not equate more mRNA with more active protein, or methylation with a base substitution.",
    "recall": [
      "Define transcriptome and proteome.",
      "How can chromatin affect expression?",
      "Why can protein persist after transcription stops?"
    ],
    "recallAnswers": [
      "Transcriptome: RNA expressed at a given time; proteome: proteins present at a given time.",
      "Chromatin organisation affects access of transcription machinery and regulatory proteins to DNA.",
      "Existing protein may have a long lifetime even when new transcription has stopped."
    ]
  },
  "bio-l08": {
    "intro": "Learn a reliable method to answer graph, data and evaluation questions.",
    "concepts": [
      [
        "Read the question and graph",
        [
          [
            "State",
            "Give a concise fact or value."
          ],
          [
            "Describe",
            "Report the pattern and quantify it using data and units."
          ],
          [
            "Explain",
            "Link the pattern to a biological mechanism."
          ],
          [
            "Evaluate",
            "Discuss evidence, limitations and a justified conclusion."
          ]
        ],
        [
          "Data response method",
          "flow",
          [
            "Identify variables and units",
            "Describe trend with numbers",
            "Identify unusual points",
            "Explain using biology",
            "Evaluate uncertainty and alternatives"
          ],
          "Do not jump from correlation to causation."
        ]
      ],
      [
        "Graph interpretation",
        [
          [
            "Absolute change",
            "Subtract the starting value. A proportion change of 0.15 equals 15 percentage points."
          ],
          [
            "Relative change",
            "Express the difference relative to the initial value."
          ],
          [
            "Precision",
            "Standard deviation describes spread; confidence intervals estimate precision. Know what error bars represent before interpreting them."
          ]
        ],
        [
          "Allele frequency over generations (synthetic)",
          "plot",
          {
            "x": "Generation",
            "y": "Allele frequency (%)",
            "xmax": 4,
            "ymax": 100,
            "series": [
              [
                "Allele A",
                [
                  [
                    0,
                    25
                  ],
                  [
                    1,
                    29
                  ],
                  [
                    2,
                    31
                  ],
                  [
                    3,
                    36
                  ],
                  [
                    4,
                    40
                  ]
                ]
              ]
            ]
          },
          "Increases from 25% to 40%: +15 percentage points, +60% relative. A trend does not identify its cause."
        ]
      ],
      [
        "Design and evaluation",
        [
          [
            "Independent variable",
            "The factor manipulated or compared."
          ],
          [
            "Dependent variable",
            "The response measured."
          ],
          [
            "Controlled variables",
            "Factors kept comparable between groups."
          ],
          [
            "Biological replicates",
            "Independent organisms or units; repeated readings of one organism are not independent replicates."
          ]
        ],
        [
          "Synthetic survival data",
          "matrix",
          [
            [
              "Background",
              "Pale",
              "Dark"
            ],
            [
              "Light",
              "82%",
              "46%"
            ],
            [
              "Dark",
              "43%",
              "79%"
            ]
          ],
          "Environment-associated survival is shown; reproductive success and heritability would strengthen a selection claim."
        ]
      ]
    ],
    "formulas": [
      [
        "Mean",
        "Σx ÷ n",
        "Add observations and divide by their number."
      ],
      [
        "Range",
        "Maximum − minimum",
        "Measure of spread."
      ],
      [
        "Relative change",
        "(New − initial) ÷ initial × 100",
        "Initial value must be nonzero."
      ]
    ],
    "example": [
      "Quantify and explain",
      "Allele A changes from 0.25 to 0.40 over four generations.",
      [
        "Absolute difference = 0.15 = 15 percentage points.",
        "Relative increase = 0.15/0.25 × 100 = 60%.",
        "This is consistent with evolution; selection, drift or gene flow could contribute."
      ]
    ],
    "exam": [
      "Compare survival on the two backgrounds and evaluate natural selection evidence. (Original 4-mark example)",
      [
        "On light background pale survives better (82% vs 46%).",
        "On dark background dark survives better (79% vs 43%).",
        "Survival depends on environment in these illustrative data.",
        "Measure reproduction, heritability and independent replicates before claiming allele-frequency change due to selection."
      ]
    ],
    "pitfall": "Avoid saying 'human error' without explaining a source of error and its likely effect.",
    "recall": [
      "How do mean and range differ?",
      "Why is correlation not proof of causation?",
      "What is the difference between biological and technical replicates?"
    ],
    "recallAnswers": [
      "Mean describes central tendency; range describes the difference between largest and smallest values.",
      "An association can arise from confounding variables, chance or other explanations.",
      "Biological replicates are independent units; technical replicates repeat measurements of the same sample."
    ]
  },
  "bio-l09": {
    "intro": "Connect genetics, evolution and data skills; identify mistakes before the test.",
    "concepts": [
      [
        "Connect the topics",
        [
          [
            "Mutation",
            "Creates sequence variants."
          ],
          [
            "Inheritance",
            "Transmits alleles through reproduction."
          ],
          [
            "Expression",
            "Influences protein output and phenotype."
          ],
          [
            "Selection and evolution",
            "Heritable variation in fitness can change allele frequencies across generations."
          ]
        ],
        [
          "Integrated concept map",
          "flow",
          [
            "DNA variation",
            "Inheritance and gene expression",
            "Phenotype",
            "Environmental selection pressure",
            "Differential reproductive success",
            "Population allele frequencies change"
          ],
          "Not all mutations alter phenotype; not all evolutionary change is selection."
        ]
      ],
      [
        "Choose the appropriate answer",
        [
          [
            "Calculation",
            "Write formula, substitute values, calculate, include units or percentages."
          ],
          [
            "Explanation",
            "Use a cause → mechanism → consequence chain."
          ],
          [
            "Evaluation",
            "Use data, consider limitations, then state a qualified conclusion."
          ],
          [
            "Revision",
            "Record missed ideas, correct them, then retry from memory."
          ]
        ],
        [
          "Check the common distinctions",
          "matrix",
          [
            [
              "Do not confuse",
              "Correct distinction"
            ],
            [
              "Evolution / speciation",
              "Allele-frequency change / reproductive isolation"
            ],
            [
              "Genotype / phenotype",
              "Alleles / observable trait"
            ],
            [
              "Mutation / expression",
              "Sequence change / use of genetic information"
            ],
            [
              "Relative change / percentage points",
              "Divide by initial value / subtract percentages"
            ]
          ],
          "Choose precise vocabulary in each response."
        ]
      ]
    ],
    "formulas": [
      [
        "Allele frequency",
        "p = (2AA + Aa) ÷ 2N",
        "For diploid genotype counts."
      ],
      [
        "Equilibrium model",
        "p² + 2pq + q² = 1",
        "Check Hardy–Weinberg assumptions."
      ],
      [
        "Recombination",
        "100 × recombinant offspring ÷ total offspring",
        "Approximates map distance for close loci."
      ],
      [
        "Chi-square",
        "χ² = Σ (O − E)² / E",
        "Compare with critical value; adequate expected counts."
      ],
      [
        "Percent change",
        "100 × (new − old) ÷ old",
        "Old must be nonzero."
      ]
    ],
    "example": [
      "Integrate genetics and statistics",
      "60 AA, 30 Aa, 10 aa in a population of 100 diploids.",
      [
        "p = (120 + 30)/200 = 0.75; q = 0.25.",
        "Under equilibrium, expected Aa = 2 × 0.75 × 0.25 = 0.375 (37.5%).",
        "Observed Aa = 30%. This difference alone does not prove selection; sampling chance or other factors may contribute."
      ]
    ],
    "exam": [
      "Explain why a mutation that increases enzyme expression may not increase in frequency. (Original 3-mark example)",
      [
        "The mutation may increase expression and alter phenotype.",
        "Its effect on reproductive fitness depends on the environment.",
        "If the allele provides no reproductive advantage, selection need not increase its frequency; drift may also influence frequencies."
      ]
    ],
    "pitfall": "Practice percentages are not IB grades. Check GIIS test scope and focus on errors you can now explain.",
    "recall": [
      "Reconstruct the mutation-to-selection chain.",
      "Choose the correct formula for a linked test cross.",
      "Explain why population divergence alone is insufficient evidence of speciation."
    ],
    "recallAnswers": [
      "Mutation → inherited variation → gene expression and phenotype → differential reproduction → allele-frequency change, if variation is heritable.",
      "Recombination frequency = 100 × recombinant count ÷ total offspring.",
      "Reproductive isolation may not have developed; divergence alone does not establish a new species."
    ]
  }
};

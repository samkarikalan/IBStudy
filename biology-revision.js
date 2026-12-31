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


/* Original exam-training questions. Each listed marking point is worth one mark. */
const BiologyExamTraining = {
 "bio-l01": [
  ["Paper 1A · Multiple choice","Which observation most directly supports reproductive isolation? A. Two populations occupy different habitats. B. Their hybrids are sterile. C. Their average size differs. D. They have different diets.",["B — sterile hybrids cannot transmit alleles between the parental populations through fertile offspring."],"A habitat difference alone does not establish reproductive isolation."],
  ["Paper 1B · Data reasoning","Two populations differ at 4 of 800 aligned DNA bases; another pair differs at 24 of 800. Calculate both percentage differences and interpret the result.",["First pair: 4 ÷ 800 × 100 = 0.5%.","Second pair: 24 ÷ 800 × 100 = 3%.","The first pair has greater sequence similarity, consistent with closer ancestry if comparable genes and mutation rates are used."],"Do not claim a single DNA comparison proves a species relationship."],
  ["Paper 2 · Extended response","Explain how a population colonizing a new island could undergo allopatric speciation.",["The water barrier restricts migration and gene flow with the original population.","Mutation and recombination generate heritable variation.","Different selective pressures or genetic drift change allele frequencies independently.","Genetic divergence may produce differences in mating signals or other reproductive barriers.","Once successful interbreeding is prevented or sufficiently restricted, the populations may constitute separate species."],"Connect each step causally; do not say individuals evolve."]
 ],
 "bio-l02": [
  ["Paper 1A · Multiple choice","Which condition is necessary for natural selection to cause evolutionary change? A. All offspring survive. B. Variation is heritable. C. Individuals change their alleles when challenged. D. Allele frequencies never change.",["B — differences in reproductive success can change allele frequencies only if the relevant variation is inherited."],"Use reproductive success, not survival alone."],
  ["Paper 1B · Calculation","In a hypothetical population of 100 diploid individuals, 36 are AA, 48 are Aa and 16 are aa. Calculate p and q and the expected heterozygote frequency under Hardy–Weinberg equilibrium.",["A allele copies = 2 × 36 + 48 = 120 out of 200.","p = 0.60 and q = 0.40.","Expected heterozygotes = 2pq = 2 × 0.60 × 0.40 = 0.48 (48%)."],"Do not divide allele copies by the number of individuals."],
  ["Paper 2 · Extended response","Explain how drought could cause directional selection for deeper roots in a plant population.",["Root depth varies among plants and may be heritable.","Deep-rooted plants can access water unavailable to shallow-rooted plants during drought.","These plants may survive and produce more viable offspring.","Alleles contributing to deeper roots are transmitted more often.","Their frequency and the population's mean root depth may increase over generations."],"Avoid implying that drought creates a beneficial allele because plants need it."]
 ],
 "bio-l03": [
  ["Paper 1A · Multiple choice","In a complete-dominance cross Aa × aa, which fraction is expected to show the recessive phenotype? A. 0 B. 1/4 C. 1/2 D. 3/4.",["C — Aa × aa produces equal expected proportions of Aa and aa."],"Aa is heterozygous, not a blend of the two phenotypes."],
  ["Paper 1B · Calculation","A test cross produces 48 dominant and 52 recessive offspring. Give the most likely genotype of the dominant parent and explain the reasoning.",["The dominant parent is most likely heterozygous Aa.","Aa × aa predicts a 1:1 phenotypic ratio.","48:52 is close to 1:1; sampling variation can cause the difference."],"A finite sample does not prove a genotype with certainty."],
  ["Paper 2 · Explain","Explain how two unaffected parents can have a child with an autosomal recessive condition.",["Each parent can carry one recessive allele and one dominant allele (Aa).","Alleles segregate during meiosis, so either parent can contribute a.","Fertilization can combine two recessive alleles (aa).","The child expresses the recessive condition; probability is 1/4 per pregnancy in this model."],"State your inheritance assumptions and do not confuse carrier status with disease."]
 ],
 "bio-l04": [
  ["Paper 1A · Multiple choice","Which gametes are possible from AaBb if the genes assort independently? A. AB only B. AB and ab only C. AB, Ab, aB, ab D. AA, BB.",["C — either allele at each locus can combine with either allele at the other locus."],"Gametes contain one allele per locus."],
  ["Paper 1B · Calculation","In a linked-gene test cross, 88 and 92 offspring have parental combinations and 12 and 8 have recombinant combinations. Calculate recombination frequency and estimate map distance.",["Total offspring = 88 + 92 + 12 + 8 = 200.","Recombinant offspring = 12 + 8 = 20.","Recombination frequency = 20 ÷ 200 × 100 = 10%.","Estimated distance is about 10 cM for a relatively short interval."],"Use both recombinant classes; large distances can be underestimated by multiple crossovers."],
  ["Paper 2 · Explain","Explain why an X-linked recessive trait may appear more often in XY individuals than XX individuals.",["The relevant gene is on the X chromosome.","An XY individual typically has one copy of that X-linked locus.","A single recessive allele can therefore be expressed.","An XX individual typically needs two recessive alleles to express a simple fully recessive trait.","Transmission patterns can differ because XY offspring receive their X chromosome from the egg-producing parent."],"Specify the sex chromosome inheritance pattern rather than using autosomal ratios."]
 ],
 "bio-l05": [
  ["Paper 1A · Multiple choice","A substitution changes a codon but the amino acid stays the same. What type of change is this? A. Synonymous B. Frameshift C. Nonsense D. Chromosome duplication.",["A — multiple codons can specify the same amino acid."],"A synonymous mutation can still affect expression or processing; it need not always be biologically neutral."],
  ["Paper 1B · Data interpretation","A synthetic enzyme assay gives wild type activity 80 units and variant activity 20 units under identical conditions. Calculate the percentage decrease and give a cautious interpretation.",["Decrease = 80 − 20 = 60 units.","Percentage decrease = 60 ÷ 80 × 100 = 75%.","The variant has lower measured activity under these conditions; the result alone does not establish the molecular mechanism."],"Use the original value as the denominator."],
  ["Paper 2 · Explain","Explain how a single-base insertion in a protein-coding sequence can alter protein function.",["Insertion of one base shifts the downstream reading frame.","Many downstream mRNA codons can change.","This may alter the amino acid sequence or introduce a premature stop codon.","Changed interactions can affect folding and the active site.","The altered protein may have reduced or different activity."],"A substitution does not normally shift the reading frame."]
 ],
 "bio-l06": [
  ["Paper 1A · Multiple choice","What is the role of guide RNA in CRISPR-Cas9? A. Provides the amino acids for the enzyme B. Helps direct Cas9 to a complementary target sequence C. Makes all cells genetically identical D. Guarantees correct repair.",["B — sequence complementarity helps target Cas9 to a suitable DNA site."],"Target recognition does not guarantee a particular repair outcome."],
  ["Paper 1B · Evaluate data","A hypothetical knockout experiment records mean enzyme activity of 60 units in controls and 9 units in edited cells. Suggest three further checks and explain why they matter.",["Confirm the intended DNA change by sequencing or another appropriate genotyping method so the phenotype can be related to the intended edit.","Include independent biological replicates and suitable control cells to test reproducibility and separate editing effects from background variation.","Check protein abundance or use another functional assay, as reduced activity alone does not prove the intended gene was knocked out."],"Distinguish evidence for loss of function from proof of a specific genomic change."],
  ["Paper 2 · Discuss","Discuss the limitations of using a gene knockout to infer a gene's normal role.",["The intended loss of gene function may change the phenotype.","Off-target changes can confound attribution.","Other genes may compensate for the lost function.","Effects may depend on tissue, developmental stage or environment.","A rescue experiment or independent perturbation can strengthen the causal inference."],"Give both what the experiment can show and its limitations."]
 ],
 "bio-l07": [
  ["Paper 1A · Multiple choice","Why can liver cells and neurons differ despite sharing most of the same DNA? A. All genes are expressed equally B. Different sets of genes are expressed C. Both lack DNA D. Every gene mutates in each cell.",["B — regulated expression produces different complements of RNA and proteins."],"Differentiation does not require widespread changes to DNA sequence."],
  ["Paper 1B · Data interpretation","A reporter assay has mean expression of 100 units in controls and 35 units after promoter methylation. Calculate the relative decrease and suggest a limitation.",["Decrease = 65 units.","Relative decrease = 65 ÷ 100 × 100 = 65%.","This supports reduced expression in this assay, but does not show the same effect at every genomic site or prove a universal mechanism."],"Use 'supports' rather than 'proves' for limited data."],
  ["Paper 2 · Explain","Explain how two cells can maintain different gene expression patterns without changing their base sequences.",["Transcription factors activate or repress specific genes.","DNA methylation and histone modifications can influence chromatin accessibility.","Different accessibility and regulatory proteins alter transcription rates.","The resulting mRNA and protein profiles differ.","Some regulatory states can be maintained through cell division."],"Distinguish an epigenetic change from mutation."]
 ],
 "bio-l08": [
  ["Paper 1A · Multiple choice","Which design best reduces a confounding variable when measuring how temperature affects germination? A. Different seed types at each temperature B. Same seed batch with randomly allocated seeds and consistent light and water C. One seed per group D. Measure groups on different days.",["B — allocation and controlled conditions reduce confounding while groups differ in temperature."],"Replication helps quantify variability; it is not the same as controlling variables."],
  ["Paper 1B · Data interpretation","Three synthetic measurements in each group are control 9, 10, 11 and treatment 14, 16, 18. Calculate the group means and describe the difference.",["Control mean = (9 + 10 + 11) ÷ 3 = 10.","Treatment mean = (14 + 16 + 18) ÷ 3 = 16.","Treatment mean is 6 units higher, or 60% higher than the control.","Treatment range is 4 versus control range of 2; a statistical test and more evidence may be needed to assess the difference."],"Do not infer statistical significance from means alone."],
  ["Paper 2 · Evaluate","Evaluate a study claiming that a new environment increases fitness based only on body mass measurements.",["Body mass is a phenotype but not a direct measure of reproductive fitness.","Measure survival to reproduction and number of viable offspring.","Control variables such as age, diet and genetic background.","Use replicated samples and suitable comparison groups.","Conclude only what the measured data support; a fitness claim needs further evidence."],"Identify the actual outcome variable and a practical improvement."]
 ],
 "bio-l09": [
  ["Paper 1A · Multiple choice","A new allele increases in frequency in a population. Which conclusion is warranted without further information? A. Selection definitely occurred B. Drift definitely occurred C. Evolution occurred in allele frequency D. A new species definitely formed.",["C — a change in allele frequency is evolutionary change; the mechanism is not established."],"Do not assume all evolution is adaptive."],
  ["Paper 1B · Calculation","A diploid population has 25 AA, 50 Aa and 25 aa. Calculate p and q, then predict the expected aa frequency under Hardy–Weinberg equilibrium.",["A copies = 2 × 25 + 50 = 100 of 200.","p = 0.50 and q = 0.50.","Expected aa frequency = q² = 0.25, or 25%."],"Observed agreement with equilibrium expectations does not prove all model assumptions hold."],
  ["Paper 2 · Extended response","Explain how a DNA sequence change can ultimately contribute to evolution, using a hypothetical inherited enzyme variant.",["Mutation creates a new allele in a lineage able to transmit it to offspring.","A coding or regulatory change may modify enzyme activity or abundance.","The altered activity may affect phenotype in a given environment.","If it changes reproductive success, carriers may contribute different numbers of offspring.","Inheritance changes the allele's representation in the gene pool over generations.","Genetic drift can also change allele frequency; not every variant is beneficial."],"Link molecular biology, phenotype, reproductive success and population-level change."]
 ]
};
const BiologyVideoLibrary = {
 evolution:["A4.1 Evolution and speciation","https://www.youtube.com/watch?v=LS1iWR7sfTA"],
 selection:["D4.1 Natural selection","https://www.youtube.com/watch?v=WR-fwkUnZ7Q"],
 inheritance:["D3.2 Inheritance","https://www.youtube.com/watch?v=cKLEI2g_1v8"],
 mutation:["D1.3 Mutation and gene editing","https://www.youtube.com/watch?v=1CCedMHHcRM"],
 expression:["D2.2 Gene expression (HL)","https://youtu.be/NTfr8XoqQtE"]
};
const BiologyLessonVideos = {
 "bio-l01":["evolution"],"bio-l02":["selection"],"bio-l03":["inheritance"],"bio-l04":["inheritance"],"bio-l05":["mutation"],"bio-l06":["mutation"],"bio-l07":["expression"],"bio-l08":["selection","inheritance"],"bio-l09":["evolution","selection","inheritance","mutation","expression"]
};
const BiologyOfficialPapers = [
 ["IB 2025 syllabus specimen papers & markschemes (Paper 1A, 1B and 2)","https://www.ibo.org/globalassets/new-structure/programmes/dp/pdfs/biology-hl-sl-specimen-papers-1a-2b-2-en.pdf"],
 ["May 2025 Biology HL Paper 1A","https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/subject-guides-documents/hl-sample-exam-paper-1a--biology.pdf"],
 ["May 2025 Biology HL Paper 1B","https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/subject-guides-documents/hl-sample-exam-paper-1b--biology.pdf"],
 ["Official Paper 2 sample marking scheme","https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/subject-guides-documents/hl-mark-scheme-paper-2--biology.pdf"]
];

/* Original interactive MCQs: stable IDs are lesson ID + numbered question.
   The correct option index is zero-based. Never reorder published records. */
const BiologyMCQ = {
 "bio-l01":[
 ["Which statement describes evolution?",["A change in allele frequencies in a population over generations","An individual's growth during life","Learning a new behaviour","Seasonal changes in body mass"],0,"Evolution is inherited population change across generations, not individual development."],
 ["Which pair is homologous?",["A butterfly wing and bird wing as flight surfaces","A dolphin flipper and human forearm","A fish fin and squid tentacle","A plant thorn and animal claw"],1,"The mammalian forelimbs share underlying bones inherited from a common ancestor."],
 ["Which is a prezygotic barrier?",["Sterility of an adult hybrid","Death of hybrid offspring after fertilization","Different breeding seasons","Reduced fertility of hybrid gametes"],2,"Temporal isolation prevents mating and fertilization before a zygote forms."],
 ["What first separates gene pools in allopatric speciation?",["Identical mutation rates","Greater interbreeding","Identical selective pressures","A geographical barrier"],3,"A physical barrier can reduce migration and hence gene flow."],
 ["Which evidence most strongly supports biological speciation?",["A change in colour alone","Persistent inability to produce fertile offspring together","Different body mass means","Different habitats alone"],1,"Reproductive isolation is the key under the biological species concept."]
 ],
 "bio-l02":[
 ["What causes natural selection?",["Differences in survival and reproduction linked to heritable variation","A need for a helpful mutation","Equal reproduction by all genotypes","Individuals choosing new alleles"],0,"Variation must affect reproductive success and be inherited for selection to change the gene pool."],
 ["Which describes genetic drift?",["Selection for the most useful trait","Chance changes in allele frequencies, especially in small populations","Migration between populations","An increase in mutation rate only"],1,"Drift is stochastic; it does not necessarily favour adaptive alleles."],
 ["If p = 0.8 in a two-allele model, what is q?",["0.64","0.40","0.20","0.04"],2,"p + q = 1, so 1 − 0.8 = 0.2."],
 ["Which pattern favours both extreme phenotypes over intermediate ones?",["Directional selection","Stabilizing selection","Random mating","Disruptive selection"],3,"Disruptive selection favours phenotypes at both ends of the distribution."],
 ["Under Hardy–Weinberg equilibrium, if q = 0.3, what is the expected frequency of aa?",["0.09","0.30","0.42","0.49"],0,"q² = 0.3 × 0.3 = 0.09."]
 ],
 "bio-l03":[
 ["What is a genotype?",["The observed characteristic","The allele combination at a locus or loci","Only recessive characteristics","The environmental effect alone"],1,"Genotype is the inherited allele combination; phenotype is the observable characteristic."],
 ["In Aa × Aa, what is the expected fraction of AA offspring?",["1/2","3/4","1/4","All"],2,"The Punnett outcomes are AA, Aa, Aa and aa; one in four is AA."],
 ["What does the principle of segregation describe?",["Both alleles stay together in every gamete","Gametes have duplicate chromosome sets","All genes are linked","The two alleles of a gene separate during gamete formation"],3,"Meiosis separates homologous chromosomes, yielding one allele per locus in a gamete."],
 ["Which cross tests whether a dominant-phenotype individual is AA or Aa?",["Cross with aa","Cross with AA","Cross only with a dominant-phenotype individual of unknown genotype","Self-cross with an unrelated species"],0,"A homozygous recessive tester reveals whether the other parent contributes a recessive allele."],
 ["Two parents are Aa. What is the probability of two independent offspring both being aa?",["1/4","1/16","1/8","1/2"],1,"Multiply independent probabilities: 1/4 × 1/4 = 1/16."]
 ],
 "bio-l04":[
 ["Which locus arrangement is most likely to show linkage?",["Two genes on different chromosomes","Alleles on different organisms","Two nearby loci on the same chromosome","Two different alleles at unrelated loci on different chromosomes"],2,"Physical proximity on a chromosome reduces the chance a crossover separates loci."],
 ["AaBb × aabb with independently assorting genes gives which expected phenotypic ratio under complete dominance?",["9:3:3:1","3:1","1:2:1","1:1:1:1"],3,"The heterozygote produces AB, Ab, aB, ab equally; the tester produces ab only."],
 ["A test cross yields 30 recombinant offspring among 200 total. What is the recombination frequency?",["15%","30%","60%","6.7%"],0,"30 ÷ 200 × 100 = 15%."],
 ["What is the expected blood group phenotype of genotype IᴬIᴮ?",["O","AB","A","B"],1,"Iᴬ and Iᴮ are codominant, so both antigens are expressed."],
 ["A chi-squared test statistic is below the critical value. What is the appropriate conclusion?",["The null hypothesis is proven true","The model is proven false","Fail to reject the null hypothesis at the chosen significance level","The observed and expected values must be identical"],2,"A small test statistic means insufficient evidence to reject the model; it does not prove it."]
 ],
 "bio-l05":[
 ["A base substitution introduces an early stop codon. What is the usual term?",["Synonymous","Inversion","Missense","Nonsense"],3,"A nonsense mutation changes a codon into a premature termination codon."],
 ["Which change usually causes a frameshift within a coding sequence?",["Deletion of one nucleotide","Substitution of one base","Deletion of three complete bases","A synonymous substitution"],0,"One nucleotide is not a multiple of three, so the reading frame shifts."],
 ["Which mutation is most likely to be passed to offspring through sexual reproduction?",["A mutation in a skin cell","A mutation in a gamete","A mutation in a mature red blood cell","A mutation confined to a liver cell"],1,"Gamete DNA can be inherited by the zygote; ordinary somatic changes are not transmitted this way."],
 ["What is the direct consequence of a missense mutation?",["It always stops transcription","It necessarily changes chromosome number","It changes an encoded amino acid","It always eliminates enzyme activity"],2,"A missense codon encodes a different amino acid; the functional effect depends on context."],
 ["Which explains why a synonymous substitution may have no effect on amino acid sequence?",["Every amino acid has one codon","RNA contains no sequence information","Mutations never affect translation","The genetic code is degenerate"],3,"Several codons may specify the same amino acid."]
 ],
 "bio-l06":[
 ["Which component directs classical CRISPR-Cas9 to a complementary target sequence?",["Guide RNA","Ribosome","DNA ligase alone","ATP synthase"],0,"Guide RNA contributes sequence specificity through base pairing."],
 ["What does Cas9 do in the standard programmable nuclease system?",["Translates mRNA","Cuts DNA at a suitably recognized target","Duplicates every chromosome","Synthesizes a protein"],1,"Cas9 is a nuclease; cellular repair can produce different outcomes after cleavage."],
 ["Which result most directly confirms a targeted sequence change?",["A cell looks larger","The culture grows faster","Sequencing identifies the intended DNA change","A microscope image shows a nucleus"],2,"Sequence-level evidence checks whether the desired change actually occurred."],
 ["Why include an unedited control?",["It guarantees no experimental errors","It supplies a new mutation","It ensures every cell is identical","It provides a baseline for comparing phenotype"],3,"Controls help distinguish effects of editing from baseline variation."],
 ["Which limitation makes a knockout phenotype difficult to interpret?",["Other genes may compensate","All genes have only one function","A knockout can never affect a phenotype","The genome no longer contains DNA"],0,"Redundancy or compensatory pathways can mask the usual role of a gene."]
 ],
 "bio-l07":[
 ["What directly controls whether many eukaryotic genes are transcribed?",["The number of ribosomes only","Transcription factors and chromatin accessibility","The number of amino acids in water","The cell membrane only"],1,"Regulatory proteins and accessible DNA influence transcription initiation."],
 ["Which example is epigenetic regulation?",["Replacement of a base by another base","Deletion of a chromosome","DNA methylation affecting transcription","Insertion of a nucleotide"],2,"Methylation can affect gene expression without changing the underlying base sequence."],
 ["Which protein products can differ between two differentiated cells sharing the same genome?",["None","Only products encoded by mitochondrial DNA","Only enzymes","Many proteins because different genes are expressed"],3,"Tissue-specific expression produces different protein profiles."],
 ["What can histone acetylation often promote?",["More accessible chromatin","Permanent deletion of genes","RNA translation in the nucleus","A changed genetic code"],0,"Acetylation is often associated with more open chromatin and increased transcriptional accessibility."],
 ["Which statement about promoter methylation is most accurate?",["It always increases expression","It can be associated with reduced transcription, depending on context","It always changes the DNA base sequence","It can never be inherited through cell division"],1,"Promoter methylation often correlates with repression, but effects depend on context."]
 ],
 "bio-l08":[
 ["What is an independent variable?",["A variable measured as an outcome","A factor kept constant","The factor deliberately varied","A random error"],2,"The independent variable is deliberately manipulated or chosen."],
 ["A sample has values 6, 8, 10. What is its arithmetic mean?",["6","10","24","8"],3,"(6 + 8 + 10) ÷ 3 = 8."],
 ["Which most improves the precision of an estimated population mean?",["More independent representative observations","Removing inconvenient results","Using only one observation","Rounding all values to whole numbers"],0,"Larger representative samples reduce sampling uncertainty in estimates."],
 ["A correlation between temperature and enzyme activity proves what?",["Temperature is the only causal factor","An association exists in the measured data, not necessarily causation","No relationship can exist","All enzymes respond identically"],1,"Correlation alone cannot establish causation; controlled evidence is required."],
 ["Which is an appropriate graph for relating enzyme activity to a series of numerical temperatures?",["A pie chart of sample names","A labelled drawing of an enzyme only","A scatter or line plot with temperature on the x-axis","A list of temperatures with no activity values"],2,"Numerical ordered temperatures and measured activities are suited to a plot with labelled axes and units."]
 ],
 "bio-l09":[
 ["Which process directly generates new alleles?",["Independent assortment alone","Fertilization alone","Migration alone","Mutation"],3,"Mutations change DNA sequence and may generate new alleles; other processes redistribute alleles."],
 ["Which statement connects molecular variation to natural selection?",["A heritable sequence variant may affect phenotype and reproductive success","A mutation always improves fitness","Selection changes DNA as soon as the environment changes","Acquired traits are always inherited"],0,"Selection can change inherited variant frequencies when phenotypes affect reproduction."],
 ["If p = 0.7 and q = 0.3, what is expected 2pq?",["0.21","0.42","0.49","0.09"],1,"2 × 0.7 × 0.3 = 0.42."],
 ["A new species under the biological species concept requires which key evidence?",["A different average body size","Different environmental temperatures","Reproductive isolation from the ancestral population","Identical allele frequencies"],2,"Divergence alone is insufficient; reproductive isolation is the central criterion."],
 ["A knockout reduces mean enzyme activity. What would strengthen the conclusion that the intended gene causes the change?",["Ignore control data","Use only one edited cell","Change the assay for each sample","Confirm edits independently and restore the gene function in a rescue experiment"],3,"Independent verification and rescue help establish causal attribution."]
 ]
};

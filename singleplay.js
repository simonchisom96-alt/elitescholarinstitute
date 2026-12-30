/* ===== MERGED TOPIC BANK + SELECT TOPIC PICKER ===== */
/* Elite Scholar Institute — SS1–SS3 topic bank (clean names only). */
(function(global){
"use strict";
const TOPIC_BANK = {
  "Mathematics": {
    "SS1": [
      "Probability & Permutation/Combination",
      "Logarithms, Surds & Indices",
      "Circle Theorem & Geometry",
      "Trigonometry Sine/Cosine Rule",
      "Sequence & Series AP/GP",
      "Inequalities & Linear Programming",
      "Polynomials & Remainder Theorem",
      "Mensuration Cones/Spheres",
      "Word Problems Commercial Maths",
      "Modulus & Absolute Value",
      "Number Bases & Logarithms",
      "Algebraic Fractions & Variation",
      "Simultaneous Equations & Quadratics",
      "Sets Venn Diagrams & Logic",
      "Statistics Mean Median Mode",
      "Graphs of Linear & Quadratic Functions",
      "Coordinate Geometry Straight Lines",
      "Rates of Change & Motion",
      "Standard Deviation & Probability Distributions",
      "Mathematical Modeling & Real Life Problems",
      "Identity Elements & Binary Operations",
      "Surd Rationalization & Applications",
      "Set Theory Cardinality",
      "Ratio Proportion & Rates",
      "Rational Functions Asymptotes",
      "Number Bases",
      "Modular Arithmetic",
      "Standard Form",
      "Approximation",
      "Logarithms",
      "Sets",
      "Simple Equations",
      "Linear Inequalities",
      "Quadratic Equations",
      "Variation",
      "Logical Reasoning",
      "Construction",
      "Bearings",
      "Mensuration of Plane Shapes"
    ],
    "SS2": [
      "Bearings & Trigonometric Applications",
      "Linear & Quadratic Programming",
      "Probability Tree Diagrams",
      "Arithmetic & Geometric Mean",
      "Approximation & Significant Figures",
      "Construction & Loci",
      "Transformation Geometry",
      "Compound Interest & Annuities",
      "Functions Domain Range Inverse",
      "Trigonometric Identities & Equations",
      "Differentiation Chain Product Quotient",
      "Kinematics Motion",
      "Statics & Dynamics",
      "Work Energy Power",
      "Impulse Momentum",
      "Quadratic Roots Discriminant",
      "Exponential Equations",
      "Vectors Dot Cross Product",
      "Sequence and Series",
      "Circle Geometry",
      "Trigonometry",
      "Sine and Cosine Rules",
      "Latitude and Longitude",
      "Statistics",
      "Probability",
      "Coordinate Geometry",
      "Polygons",
      "Geometrical Transformation"
    ],
    "SS3": [
      "Calculus - Differentiation & Integration",
      "Vectors & Matrices",
      "Complex Numbers",
      "Binomial Expansion",
      "Application of Calculus Maxima/Minima",
      "Integration Area & Volume",
      "Differential Equations",
      "Matrices Determinants & Inverse",
      "Partial Fractions",
      "Integration Substitution & Parts",
      "Simple Harmonic Motion",
      "Conditional Probability Bayes",
      "Circular Permutation",
      "Binomial Distribution",
      "Normal Distribution",
      "Correlation Regression",
      "Hypothesis Testing",
      "Truth Tables Logic",
      "Number Theory Modulo",
      "Parametric Equations",
      "Loci Complex Plane",
      "Summation Series",
      "Financial Maths Depreciation",
      "Longitude Latitude",
      "Conic Sections",
      "Game Theory",
      "Surds Conjugates",
      "Polynomial Graphs",
      "Vector Geometry",
      "Probability Distributions",
      "Integration Applications",
      "Mechanics Friction",
      "Elastic Collisions",
      "Matrix Transformation",
      "Venn Diagram Probability",
      "Limits Continuity",
      "Curve Sketching",
      "Differentiation",
      "Integration",
      "Vectors",
      "Matrices",
      "Surds",
      "Commercial Arithmetic",
      "Loci"
    ]
  },
  "English": {
    "SS1": [
      "Concord & Subject-Verb Agreement",
      "Idioms & Phrasal Verbs",
      "Figures of Speech",
      "Comprehension Inference",
      "vowel and consonant sound very hard",
      "commonly misspelt hard words",
      "Synonyms & Antonyms Confusable",
      "Oral Stress & Intonation very hard",
      "Clauses & Phrases",
      "Question Tags & Inversion",
      "Vocabulary Sentence Interpretation",
      "Subjunctive Mood & Conditionals",
      "Punctuation & Capitalization Traps",
      "Tricky spelling of Double Letters",
      "Summary Topic Sentence",
      "Near Synonyms",
      "Parts of Speech Identification",
      "Tenses & Aspect Sequence",
      "Active & Passive Voice",
      "Direct & Indirect Speech",
      "Prepositions & Appropriate Usage",
      "Articles & Determiners",
      "Word Classes & Functions",
      "Sentence Types Simple/Compound/Complex",
      "Antonyms in Context",
      "Collocations & Fixed Expressions",
      "Oral Consonant Clusters",
      "Oral Vowel Contrasts",
      "Plural Forms & Irregular Nouns",
      "Letter Writing Formats",
      "Parts of Speech",
      "Nouns and Pronouns",
      "Verbs and Tenses",
      "Agreement",
      "Comprehension",
      "Letter Writing",
      "Narrative Essay",
      "Vocabulary Development"
    ],
    "SS2": [
      "Emphatic Stress & Schwa Sounds",
      "Comprehension Central Idea",
      "Comprehension Lexical Items",
      "Lexis in Context Difficult Words",
      "Comparatives & Superlatives",
      "Degrees of Comparison",
      "Tag Questions & Short Answers",
      "Modal Auxiliaries & Usage",
      "Gerund & Infinitive Usage",
      "Conjunctions & Connectives",
      "Verb Forms & Concord Traps",
      "Word Formation Prefix/Suffix",
      "Contextual Antonyms in Passage",
      "Report Writing Formal/Informal",
      "Essay Structure & Coherence",
      "Debate & Argumentative Writing",
      "News Report Analysis",
      "Editing & Proofreading Skills",
      "Homophones & Homonyms",
      "Loan Words & Borrowed Terms",
      "Speech Writing Techniques",
      "Ellipsis & Substitution",
      "Cleft Sentences & Inversion",
      "Nominalization & Transformation",
      "Dangling Modifiers & Ambiguity",
      "Parallelism & Faulty Construction",
      "Phrasal Verbs",
      "Idioms",
      "Summary Writing",
      "Descriptive Essay",
      "Speech Work",
      "Registers",
      "Punctuation",
      "Clauses and Phrases"
    ],
    "SS3": [
      "Registers Legal/Medical/Tech",
      "Formal vs Informal Register",
      "Discourse Markers & Cohesion",
      "Pragmatics Implicature & Inference",
      "Stylistics & Literary Devices",
      "Cohesive Devices & Linking",
      "Reference & Anaphora",
      "Lexical Relations Hyponymy Meronymy",
      "Semantic Change & Polysemy",
      "Phonetics IPA Transcription",
      "Diphthongs & Triphthongs",
      "Syllable Stress Patterns",
      "Sentence Stress & Rhythm",
      "Intonation Functions",
      "Contractions & Weak Forms",
      "Minimal Pairs & Confusable Sounds",
      "Dictation & Listening Traps",
      "Vocabulary Spelling Traps",
      "Word Stress Shift",
      "Sentence Completion",
      "Cloze Test Advanced",
      "Paraphrasing & Synonym Replacement",
      "Logical Connectors",
      "Proverbs & Idiomatic Meanings",
      "Register Conversion Formality",
      "Jargon & Specialized Vocabulary",
      "Euphemism & Dysphemism",
      "Tautology & Redundancy",
      "Pleonasm & Circumlocution",
      "Oxymoron Paradox & Irony",
      "Argumentative Essay",
      "Article Writing",
      "Oral English",
      "Stress and Intonation",
      "Lexis and Structure",
      "Figure of Speech"
    ]
  },
  "Physics": {
    "SS1": [
      "Vectors & Equilibrium",
      "Electric Field & Capacitors",
      "Heat Gas Laws & Thermodynamics",
      "Current Electricity Bridge Circuits",
      "Electromagnetism & Magnetic Field",
      "Gravitation & Escape Velocity",
      "Momentum Collisions",
      "Optics Lenses & Mirrors",
      "Fluids Pressure & Viscosity",
      "Modern Physics Photoelectric",
      "Dimensions & Units",
      "Projectiles & Circular Motion",
      "Waves Sound & Light",
      "Work Energy & Power",
      "Friction & Inclined Planes",
      "Newton's Laws & Applications",
      "Rotational Motion & Torque",
      "Elasticity & Hooke's Law",
      "Electrostatics Coulomb's Law",
      "Kirchhoff's Laws & Networks",
      "EMF & Internal Resistance",
      "AC Circuits & Resonance",
      "Transformers & Induction",
      "Magnetic Flux & Faraday's Law",
      "Wave Properties & Interference",
      "Diffraction & Polarization",
      "Atomic Spectra & Energy Levels",
      "Measurement Errors & Experiments",
      "Physical Quantities",
      "Motion",
      "Forces",
      "Work Energy Power",
      "Heat Energy",
      "Temperature",
      "Wave Motion",
      "Sound",
      "Light",
      "Mirrors and Lenses",
      "Electric Current"
    ],
    "SS2": [
      "Binding Energy & Mass Defect",
      "Satellites & Orbital Motion",
      "Mechanical Advantage Machines",
      "Surface Tension & Capillarity",
      "Thermal Expansion & Calorimetry",
      "Kinetic Theory of Gases",
      "Doppler Effect & Resonance",
      "Total Internal Reflection",
      "Density & Relative Density",
      "Simple Machines & Efficiency",
      "Rectilinear Motion & Graphs",
      "Reflection & Refraction at Plane Surfaces",
      "Electric Field Lines & Equipotential",
      "Bernoulli's Principle",
      "Van der Graaff Generator",
      "Cathode Ray Oscilloscope",
      "Photocells & Photodiodes",
      "Logic Gates in Physics",
      "Simple Pendulum Experiments",
      "Young's Modulus & Stress-Strain",
      "Interference of Sound Waves",
      "Communication Systems & Signals",
      "Lagrangian Mechanics Conceptual",
      "Relativistic Velocity & Mass Variation",
      "Lenz's Law & Eddy Currents",
      "Wheatstone Bridge Unbalanced Hard",
      "Scalars and Vectors",
      "Projectiles",
      "Equilibrium of Forces",
      "Gas Laws",
      "Linear Momentum",
      "Simple Harmonic Motion",
      "Electrostatics",
      "Capacitors",
      "Magnetic Field"
    ],
    "SS3": [
      "Radioactivity & Nuclear Physics",
      "SHM Simple Harmonic Motion",
      "Nuclear Fission & Fusion",
      "Semiconductors & Diodes",
      "Nuclear Reactors & Safety",
      "Quantum Tunneling",
      "Metre Bridge & Potentiometer Traps",
      "Combined Lens System Power",
      "Prism Minimum Deviation",
      "Heat capacity, specific heat capacity,heat and specific heat capacity of vaporization/combustion/neutralization/ionization calculation and differences",
      "Apparent Depth & Real Depth Traps",
      "Critical Damping & Resonance Curve",
      "Moment of Inertia Parallel Perpendicular Axis",
      "Escape Velocity vs Orbital Velocity Problems",
      "Gravitational Potential Hard Integrals",
      "Equilibrium of Three Coplanar Forces Hard",
      "Collision Oblique & Coefficient Restitution",
      "Ballistic Pendulum",
      "Viscosity Terminal Velocity Stokes",
      "Thermodynamics Carnot Cycle Efficiency Hard",
      "Entropy & Second Law",
      "Van der Waals Equation Real Gas",
      "Waves Stationary Beats Hard",
      "Doppler Effect Moving Observer Source",
      "Photoelectric Stopping Potential Graphs",
      "De Broglie Wavelength & Uncertainty",
      "Nuclear Binding Energy Curve Traps",
      "Semiconductor Zener Diode Regulation",
      "Transistor Amplifier",
      "Logic Gates NAND NOR Universal Hard",
      "AC Power Factor Wattless Current",
      "Mutual Inductance Coupled Coils",
      "Hysteresis Loop",
      "X-Rays Moseley's Law Hard",
      "Compton Scattering Derivation Trap",
      "Electromagnetic Induction",
      "Alternating Current",
      "Atomic Physics",
      "Radioactivity",
      "Electronics",
      "Wave-Particle Duality",
      "Gravitational Field"
    ]
  },
  "Chemistry": {
    "SS1": [
      "Organic chemistry",
      "True and false solutions",
      "Examples, characterics and definition of crystalloids, colloids, suspension",
      "Emperical and molecular formula",
      "Percentage composition of elements in a molecule",
      "Calculations on relative abundance and relative atomic mass",
      "Types of salts",
      "Examples of efflorescent, deliquescent, hydroscopic salts",
      "separation techniques",
      "Metals and their extraction",
      "Allotropes,isotopes,isotones and isobars of elements and examples",
      "Periodic table and periodic trends",
      "Equilibrium Kp/Kc Le Chatelier",
      "Thermodynamics Hess Law/heat of reaction",
      "Organic Isomerism & IUPAC",
      "Redox reactions",
      "Hybridization of orbitals and elements",
      "Alloys of common metals and their percentage composition",
      "Formation, physical and chemical properties of non metals",
      "Transition elements",
      "chemical bonding/bond pair and lone pair/bond angle",
      "Rate of Reaction Kinetics",
      "Acid Base pH & Buffers",
      "Redox Balancing",
      "Mole Concept",
      "Periodic Table Anomalies",
      "Hybridization & Molecular Shapes",
      "Alkanols/Alkanoates Reactions",
      "Qualitative Analysis Salts",
      "Solubility Product Ksp",
      "Volumetric Analysis Titrations",
      "Buffer Solutions Preparation",
      "Mole Concept Back Titration Hard",
      "Nature of Matter",
      "Particulate Nature of Matter",
      "Atomic Structure",
      "Periodic Table",
      "Chemical Combination",
      "Air",
      "Water",
      "Acids Bases Salts",
      "Carbon and its Compounds"
    ],
    "SS2": [
      "Enthalpy & Entropy",
      "octane rating",
      "knocking of hydrocarbon fuel",
      "Stoichiometry & Gas Laws",
      "Electrolysis & Faraday's Laws",
      "Colligative Properties",
      "Chemical Equilibrium",
      "Benzene & Aromatic Compounds",
      "Carboxylic Acids & Derivatives",
      "Alkanes Alkenes Alkynes Reactions",
      "Petroleum & Fractional Distillation",
      "Water Hardness & Treatment",
      "Corrosion & Prevention",
      "Environmental Chemistry Pollution",
      "Fats Oils Soaps Detergents",
      "Standard Enthalpies Formation Combustion",
      "Electrochemical Cells & Batteries",
      "Catalysis & Catalysts",
      "Chromatography Techniques",
      "Nomenclature IUPAC Rules",
      "Gas Laws Real vs Ideal",
      "Water of Crystallization",
      "Flame Tests & Ion Identification",
      "Fertilizers NPK Composition",
      "Green Chemistry & Sustainability",
      "IUPAC Hardest Bicyclic Spiro",
      "Conformational Isomerism Newman Fischer",
      "Chemical Kinetics",
      "Energy Changes",
      "Electrolysis",
      "Solubility",
      "Rate of Reaction",
      "Organic Chemistry Introduction",
      "Hydrocarbons",
      "Alkanols"
    ],
    "SS3": [
      "Atomic Structure Quantum Numbers",
      "Organic Polymers & Plastics",
      "Radioactivity & Half Life",
      "Aromaticity Huckel Rule",
      "Carbocation Carbanion Stability Order",
      "Named Reactions Cannizzaro Aldol Claisen",
      "Acidity Basicity Organic",
      "Stereoisomerism R/S E/Z",
      "Reaction Mechanism SN1 SN2 E1 E2",
      "Ksp Common Ion Effect",
      "pH of Salt Hydrolysis",
      "Kp Kc Relation Delta n Hard",
      "Born Haber Cycle",
      "Faraday's Second Law Mixed Electrolysis",
      "Volumetric Double Indicator Traps",
      "Transition Metal Complex Nomenclature",
      "Crystal Field Theory CFSE Calculation",
      "Enthalpy Entropy Gibbs Free Energy Trap",
      "Rate Law Experimental Determination Hard",
      "Zero First Second Order Graphs",
      "Ostwald Dilution Law",
      "Osmotic Pressure Van't Hoff Factor",
      "Electrochemical Series Nernst Equation Hard",
      "Isotopes Mass Spectrometer Calculation",
      "Allotropy Sulphur Phosphorus Complex",
      "Extraction Metallurgy Ellingham Diagram",
      "Qualitative Cation Anion Confusing Pairs",
      "Solubility Curves Hardest Problems",
      "Polymers Teflon Nylon Perspex Structure",
      "Detergent Micelle Action",
      "Environmental Ozone Depletion Mechanism",
      "Nuclear Chemistry Binding Energy Per Nucleon",
      "Metals and Compounds",
      "Transition Metals",
      "Quantitative Analysis",
      "Qualitative Analysis",
      "Nuclear Chemistry",
      "Fats and Oils",
      "Soaps and Detergents",
      "Polymers"
    ]
  },
  "Biology": {
    "SS1": [
      "sexual and asexual reproduction in plants",
      "Ecology Energy & Cycles",
      "Physiology Kidney & Homeostasis",
      "Nervous System Brain & Reflex",
      "Cell Division Meiosis and mitosis Stages",
      "Endocrine Hormones Functions",
      "Plant Physiology Photosynthesis",
      "Circulatory Blood Groups & ECG",
      "Microbiology Viruses & Bacteria",
      "Reproduction in flowering plants/formation of plants ,seeds, fruits",
      "Placentation,types and examples",
      "Cell theories",
      "Mode of nutrition in animals and plants",
      "Chemical test for classes of food nutrients",
      "Respiration, excretion, supporting tissue in plants and animals",
      "Hormonal and nervous coordination",
      "Definition/characteristics/examples of Ephemeral, annual, biennials and perennial corps",
      "Definition/characteristics/examples of monocots and dicots",
      "Tropical biomes, savanna and locations of tropic regions",
      "Reproduction Embryology, stages in pregnancy",
      "fruits and seed dispersal",
      "Classification Phyla Characteristics",
      "Adaptation Xerophytes/Hydrophytes/halophytes/heliophytes/sciocophytes/mesophytes",
      "Level of organization in plants and animals",
      "Population Studies & Variation",
      "stages of photosynthesis",
      "Respiration & Gaseous Exchange",
      "DNA & RNA Structure",
      "Sex Determination & Sex Linked Traits",
      "Soil Types & Nutrients",
      "Living Things",
      "Cell Structure",
      "Cell Physiology",
      "Tissues and Organs",
      "Nutrition",
      "Photosynthesis",
      "Transport System",
      "Respiration",
      "Excretion"
    ],
    "SS2": [
      "Ecosystem & Food Webs",
      "Nitrogen Cycle & Carbon Cycle",
      "Ecological Succession",
      "Pollution & Environmental Conservation",
      "Digestive System & Enzymes",
      "Skeletal System & Joints",
      "Excretion in Plants",
      "Growth & Development Germination",
      "Plant Growth Hormones Auxins",
      "Animal Behavior & Tropisms",
      "Parasitism & Symbiosis",
      "Conservation & Wildlife Management",
      "Human Reproductive System",
      "Blood Clotting Mechanism",
      "Photoperiodism in Plants",
      "Osmoregulation in Organisms",
      "Taxonomy & Binomial Nomenclature",
      "Enzyme Inhibition Types",
      "Biodiversity & Conservation Strategies",
      "Epistasis Complementary Supplementary",
      "Hardy Weinberg Chi Square Problems",
      "Blood Group Bombay Phenotype",
      "Karyotype Aneuploidy Euploidy",
      "Meiosis Nondisjunction Consequences",
      "Reproduction",
      "Growth",
      "Support and Movement",
      "Nervous Coordination",
      "Sense Organs",
      "Ecology",
      "Soil",
      "Food Tests"
    ],
    "SS3": [
      "Genetics Dihybrid & Linkage",
      "Evolution Lamarck/Darwin Theories",
      "evolution of plants and animals",
      "Mendelian Genetics Monohybrid",
      "Mutation & Genetic Disorders",
      "Immunity & Antibodies",
      "Biotechnology & Genetic Engineering",
      "Vestigial Organs & Evolution",
      "Genetic Engineering Applications",
      "Vaccination & Immunization",
      "Genetics Linkage Mapping Recombination Frequency",
      "Kidney Nephron Counter Current",
      "Hormonal Feedback Positive Negative",
      "Cranial Nerves 12 Functions Traps",
      "ECG Cardiac Cycle",
      "Photosynthesis Light Reaction Z Scheme",
      "Calvin Cycle C3 C4 CAM Enzymes",
      "Nitrogen Fixation Nitrification Denitrification Bacteria",
      "Ecological Pyramids Energy Biomass Numbers",
      "Population Survivorship Curves Type I II III",
      "DNA Replication Okazaki Fragments Enzymes",
      "Protein Synthesis Transcription Translation",
      "Operon Lac Trp Regulation",
      "Immunity Innate Adaptive",
      "Agglutination Blood Transfusion Reactions",
      "Enzyme Kinetics Competitive Noncompetitive",
      "Osmoregulation ADH Aldosterone",
      "Plant Anatomy Vascular Cambium",
      "Invertebrate vs Vertebrate Phyla Traps",
      "Ecological Succession Primary Secondary",
      "Auxin Phototropism Geotropism Experiments",
      "Synapse Neurotransmitters IPSP EPSP",
      "Evidence of Evolution Atavism Analogy",
      "Speciation Isolation Mechanisms",
      "IUCN Categories Extinct Endangered",
      "PCR Primer Design",
      "Menstrual Cycle FSH LH Oestrogen Progesterone Graph",
      "Placenta Types Diffuse Cotyledonary",
      "Fruit Types Dehiscent Indehiscent",
      "Seed Dormancy Breaking Mechanisms",
      "Pollination Adaptations Anemophily Entomophily",
      "Soil Horizons Profile",
      "Nutrient Deficiency Symptoms NPK",
      "Genetics",
      "Variation",
      "Evolution",
      "Disease and Health",
      "Conservation",
      "Pest and Parasites",
      "Reproduction in Humans"
    ]
  },
  "Economics": {
    "SS1": [
      "National Income GDP/GNP",
      "Balance of Payments & Exchange Rates",
      "Elasticity",
      "Money Inflation Quantity Theory",
      "Market Structures Monopoly/Oligopoly",
      "Production Returns to Scale",
      "Demand & Supply Exceptional Cases",
      "International Trade Comparative Advantage",
      "Population & Labour Market",
      "Economic Growth & Development",
      "Budget Fiscal Policy",
      "Petroleum Economics Nigeria",
      "Unemployment Multiplier",
      "Scarcity & Opportunity Cost",
      "Law of Diminishing Returns",
      "Cost Curves & Revenue",
      "Utility Theory & Consumer Behavior",
      "Indifference Curves & Budget Line",
      "Perfect Competition & Pricing",
      "Factors of Production",
      "Business Organizations & Finance",
      "Agricultural Economics",
      "Industrialization & Industrial Policies",
      "Transportation & Communication",
      "Economic Systems Capitalism/Socialism",
      "Wage Determination & Trade Unions",
      "Price Control & Rationing",
      "Distribution of Income & Poverty",
      "Law of Variable Proportions Stage Analysis",
      "Capital Output Ratio ICOR Problems",
      "Informal Sector Measurement Issues",
      "Meaning of Economics",
      "Basic Concepts",
      "Theory of Demand",
      "Theory of Supply",
      "Theory of Production",
      "Scale of Production",
      "Business Organizations"
    ],
    "SS2": [
      "Economic Planning & Development Plans",
      "Central Bank & Commercial Banks",
      "Credit Instruments & Financial Institutions",
      "International Trade Barriers Tariffs",
      "Foreign Aid & Foreign Investment",
      "Development Problems in Nigeria",
      "Resource Allocation & Economics Problems",
      "Statistics & Graphs in Economics",
      "Consumer Protection & Government Regulation",
      "Savings Investment & Capital Formation",
      "Entrepreneurship & Factors of Production",
      "Circular Flow of Income",
      "Multiplier & Accelerator Effect",
      "Privatization vs Nationalization",
      "Informal Sector Economy",
      "Cost Benefit Analysis",
      "Economic Indicators GDP/GNP/HDI",
      "Subsidy & Price Support",
      "Regional Trade Blocs",
      "Human Capital Development",
      "Sustainable Development Goals",
      "GDP GNP NNP Real Nominal Deflator",
      "National Income Triple Approach Problems",
      "Balance of Payments Disequilibrium Correction",
      "Exchange Rate Devaluation J Curve",
      "Elasticity Midpoint Arc Calculation Traps",
      "Inflation Demand Pull Cost Push Stagflation",
      "Quantity Theory MV=PT Fisher",
      "Population",
      "Labour Market",
      "Price Determination",
      "Money",
      "Financial Institutions",
      "Public Finance",
      "National Income"
    ],
    "SS3": [
      "Public Finance Taxation",
      "Money Market Capital Market",
      "Economic Integration ECOWAS/EU",
      "Tax Incidence Progressive Regressive Calculation",
      "Monopoly Price Discrimination Degrees",
      "Oligopoly Kinked Demand Game Theory",
      "Perfect vs Monopolistic Competition Graphs",
      "Production Isoquant Isocost Equilibrium",
      "Demand Giffen Veblen Inferior Goods",
      "Trade Comparative Absolute Gains Calculation",
      "Population Malthusian Optimum Theory",
      "Phillips Curve Unemployment Inflation",
      "Fiscal Policy Crowding Out Effect",
      "Monetary Policy CRR SLR Repo",
      "Petroleum OPEC Quota Economics",
      "Multiplier Leakage Tax MPC",
      "Opportunity Cost PPC Bowed",
      "Utility Marginal Cardinal Ordinal",
      "Budget Line Shift Rotation",
      "Cost Curves MC AC AVC ATC Relations",
      "Trade Union Collective Bargaining",
      "Price Floor Ceiling Surplus Shortage",
      "Lorenz Curve Gini Coefficient",
      "Development Plans Nigeria 1962-2020",
      "Bank Money Creation Multiplier",
      "International Finance IMF World Bank",
      "Tariff Quota Effective Rate Protection",
      "FDI Portfolio Crowding",
      "ECOWAS CET Problems",
      "International Trade",
      "Balance of Payments",
      "Economic Development",
      "Economic Systems",
      "Privatization",
      "Inflation and Unemployment"
    ]
  },
  "Government": {
    "SS1": [
      "Constitutions 1999/1963/1979",
      "Federalism & Resource Control",
      "Political Parties Ideologies",
      "Pressure Groups Public Opinion",
      "Electoral Systems FPTP/PR",
      "Arms of Government Checks & Balances",
      "Public Administration Bureaucracy",
      "UN OAU/AU Organs Functions",
      "Military Rule Transitions",
      "Citizenship Rights & Duties",
      "Local Government Reforms",
      "Separation of Powers",
      "Rule of Law Judiciary",
      "Political Concepts State/Nation/Government",
      "Sovereignty & Political Power",
      "Political Socialization & Participation",
      "Political Culture & Ideologies",
      "Democracy Types & Features",
      "Authoritarianism & Totalitarianism",
      "Political Development & Modernization",
      "Colonial Administration Indirect/Assimilations",
      "Post-Independence Constitutions",
      "Executive Powers President/Governor",
      "Judicial Review & Precedent",
      "Fundamental Human Rights",
      "Electoral Commission INEC Functions",
      "Political Processes Election/Rigging",
      "Civil Service & Public Corporations",
      "Electoral System Mixed Member Proportional",
      "Doctrine of Separation Montesquieu",
      "Local Government 1976 Reform",
      "Public Corporation Commercialization Privatization",
      "Meaning of Government",
      "Basic Concepts",
      "Organs of Government",
      "Types of Government",
      "Constitution",
      "Citizenship"
    ],
    "SS2": [
      "Revenue Allocation & Fiscal Federalism",
      "Inter-Governmental Relations",
      "Traditional Rulers & Chieftaincy",
      "Civil Society & NGOs",
      "International Organizations ECOWAS/UN",
      "Diplomacy & Treaties",
      "Political Problems Corruption/Census",
      "Public Opinion & Mass Media",
      "Constitutionalism & Supremacy of Constitution",
      "Political Obedience & Legitimacy",
      "Government Revenue Sources",
      "Impeachment Process",
      "One-Party vs Multi-Party Systems",
      "Referendum & Plebiscite",
      "Public Opinion Polls",
      "Political Apathy Causes",
      "State of Emergency Powers",
      "Regionalism in Nigerian Politics",
      "Constitutional Amendment Entrenched Clause",
      "Federalism Fiscal Unitary Confederal Differences",
      "Resource Control Derivation Principle History",
      "Party System Institutionalization",
      "Pressure Group Anomic Associational",
      "Bureaucracy Weberian Characteristics Dysfunctions",
      "UN Security Council Veto Power Reform",
      "Electoral Process",
      "Political Parties",
      "Public Opinion",
      "Federalism",
      "Local Government",
      "Public Administration"
    ],
    "SS3": [
      "Nigerian Foreign Policy",
      "Legislature Types & Functions",
      "Nationalism & Independence Movements",
      "Devolution of Powers",
      "Bicameral vs Unicameral Legislature",
      "Diplomatic Immunity",
      "Nigerian Foreign Policy Afrocentric",
      "AU Agenda 2063 Organs",
      "Military Disengagement Models",
      "Citizenship Jus Soli Jus Sanguinis",
      "Rule of Law Dicey Principles",
      "Judicial Independence Removal of Judges",
      "Legislative Oversight Functions",
      "Sovereignty De Jure De Facto Internal External",
      "Political Participation Milbrath Model",
      "Political Culture Almond Verba",
      "Democracy Liberal Illiberal",
      "Totalitarianism Features Orwellian",
      "Lucian Pye Modernization Theory",
      "Colonial Policy French Portuguese British Comparison",
      "Nationalism Pan Africanism Negritude",
      "Republican Constitution 1963 vs Presidential 1979",
      "Executive Veto Pocket Veto Types",
      "Judicial Activism Restraint",
      "Enforcement of Fundamental Rights Procedure",
      "INEC Electoral Act 2022",
      "Electoral Malpractice Vote Buying",
      "Revenue Allocation Formulas Aboyade Okigbo",
      "Intergovernmental Fiscal Relations",
      "Chieftaincy Obas Emirs Classification",
      "NGO Registration CAC Part C",
      "ECOWAS Protocol Free Movement",
      "Diplomacy Shuttle Track One Two",
      "Corruption Transparency International Index",
      "Media Agenda Setting Theory",
      "Constitutional Supremacy vs Parliamentary",
      "Colonial Administration",
      "Nationalism",
      "Military Rule",
      "Nigeria Foreign Policy",
      "International Organizations"
    ]
  },
  "Literature": {
    "SS1": [
      "African Poetry Analysis",
      "Unseen Prose & Poetry",
      "Drama Tragic Hero & Foils",
      "Literary Terms Bathos/Epiphany",
      "Novels Themes & Characterization",
      "Shakespeare Tempest/Macbeth",
      "Meter Rhythm Iambic Pentameter",
      "Satire Irony Types",
      "Narrative Techniques Flashback",
      "African Prose Achebe/Ngugi",
      "Oral Literature Folktales",
      "Tone Mood & Atmosphere",
      "Drama Techniques Aside/Soliloquy",
      "Literary Appreciation",
      "Prose Fiction Elements Plot",
      "Poetry Sound Devices Alliteration",
      "Characterization Direct/Indirect",
      "Setting Time & Place",
      "Point of View Narrator",
      "Symbolism Allegory Motif",
      "Theme Universal/Moral Lesson",
      "Genre Classification Drama/Prose/Poetry",
      "African Drama Wole Soyinka",
      "Modern African Novels",
      "Conflict Types Man/Man",
      "Diction & Syntax",
      "Irony Dramatic/Situational",
      "Comic Relief",
      "Foreshadowing Suspense",
      "Genres of Literature",
      "Figures of Speech",
      "Poetry Appreciation",
      "Drama Elements",
      "Prose Elements"
    ],
    "SS2": [
      "Epic Heroic Poetry",
      "Sonnet Structure Types",
      "Literary Criticism Schools",
      "Post-Colonial Literature",
      "Gender in Literature",
      "Literary Devices Juxtaposition",
      "Bildungsroman Novel",
      "Tragedy vs Comedy",
      "Ballad & Elegy",
      "Prose Style Techniques",
      "Postmodernism in Literature",
      "Existentialism in Drama",
      "Magic Realism",
      "Stream of Consciousness",
      "Anti-Hero Characterization",
      "Chorus & Greek Tragedy",
      "Metafiction Techniques",
      "Historical Fiction Elements",
      "Children's Literature Themes",
      "Anagnorisis Peripeteia Catharsis",
      "Hamartia Hubris Nemesis Tragic Flaw",
      "Freytag Pyramid Climax Denouement",
      "Unreliable Narrator Hardest Traps",
      "Dramatic Structure Three Unities",
      "Poetry Enjambment Caesura Elision",
      "Synecdoche Metonymy Litotes Distinction",
      "Paradox Oxymoron Antithesis",
      "Bathos Anticlimax",
      "Pathetic Fallacy Atmospheric",
      "African Poetry",
      "Non-African Poetry",
      "African Drama",
      "Non-African Drama"
    ],
    "SS3": [
      "Figures of Speech Advanced",
      "Feminist Literary Theory",
      "Chiasmus Anaphora Epistrophe",
      "Euphemism Dysphemism Cacophony",
      "Tetrameter Trimeter Scansion Problems",
      "Blank Verse Free Verse Difference",
      "Sestina Villanelle Pantoum Structure",
      "Satire Horatian Juvenalian Menippean",
      "Irony Socratic Verbal Understatement",
      "African Oral Epic Griot Praise Song",
      "Negritude Literature Senghor CESAIRE",
      "Protest Literature South Africa",
      "Feminist Womanism Stiwanism",
      "Existentialist Angst Absurd Camus Sartre",
      "Postcolonial Othering Hybridity Mimicry",
      "Marxist Literary Base Superstructure",
      "Psychoanalytic Id Ego Superego Criticism",
      "Structuralist Binary Opposition",
      "Deconstruction Differance Aporia",
      "Ecocriticism Pastoral",
      "Queer Theory Literature",
      "Magical Realism Alejo Carpentier Features",
      "Theatre of Absurd Beckett Pinter",
      "Epic Theatre Brecht Alienation",
      "Naturalism vs Realism Zola",
      "Gothic Literature Sublime Terror",
      "Picaresque Anti Hero Journey",
      "Allegory Pilgrim's Progress Second Meaning",
      "Motif Leitmotif Archetype",
      "Intertextuality Allusion Parody Pastiche",
      "Defamiliarization Shklovsky",
      "Foregrounding Deviation",
      "African Prose",
      "Non-African Prose",
      "Unseen Poetry",
      "Literary Devices in Context"
    ]
  },
  "Commerce": {
    "SS1": [
      "Insurance Indemnity Subrogation",
      "Stock Exchange Bull/Bear",
      "Bills of Exchange Cheques",
      "Business Law Agency Contract",
      "Partnership Dissolution",
      "International Trade Incoterms",
      "Transportation Documents",
      "Advertising Media Types",
      "Banking Monetary Policy",
      "Trade Associations Functions",
      "Privatization Commercialization",
      "E-Commerce Digital Payment",
      "Cooperative Societies Types",
      "Capital Profit Types",
      "Business Organizations Sole/Company",
      "Communication Business",
      "Tourism & Hospitality",
      "Retailing Wholesaling",
      "Consumer Protection",
      "Business Ethics CSR",
      "Import Export Procedures",
      "Cargo Insurance",
      "Entrepreneurship SMEs",
      "Business Finance Sources",
      "Production Process",
      "Market Research",
      "Branding Trademarks",
      "Risk Management",
      "Taxation VAT Customs",
      "Multinational Corporations",
      "Contract Offer Acceptance Consideration",
      "Meaning of Commerce",
      "Occupation",
      "Production",
      "Trade",
      "Home Trade",
      "Foreign Trade",
      "Retail Trade",
      "Wholesale Trade"
    ],
    "SS2": [
      "Balance of Trade",
      "Tariffs Quotas",
      "Currency Exchange",
      "Marketing Mix",
      "Business Cycles",
      "Credit Instruments",
      "Warehousing Types",
      "Legal Aspects Company Law",
      "Aids to Trade",
      "Franchising Business Model",
      "Mergers & Acquisitions",
      "Consumer Credit & Hire Purchase",
      "Trade Fairs & Exhibitions",
      "Business Documents Invoice/Receipt",
      "Chambers of Commerce",
      "Free Trade Zones",
      "Business Communication Channels",
      "Outsourcing & Offshoring",
      "Insurance Principles Utmost Good Faith Proximate Cause",
      "Double Insurance Contribution",
      "Reinsurance Treaty Facultative",
      "Stock Exchange Speculation Stag Jobber",
      "Bulls Bears Lame Duck Hardest Terms",
      "Bills of Exchange Parties Acceptor Drawer",
      "Cheques Crossing Special General",
      "Partnership Garner vs Murray Rule",
      "Incoterms 2020 FOB CIF EXW DDP",
      "Bill of Lading Charter Party Types",
      "Warehousing Bonded Private Public",
      "Business Units",
      "Partnership",
      "Companies",
      "Marketing",
      "Advertising",
      "Transportation",
      "Communication",
      "Warehousing"
    ],
    "SS3": [
      "Warehousing Logistics",
      "Company Registration CAC",
      "Advertising DAGMAR AIDA Models",
      "Banking CRR SLR Monetary Tools",
      "Trade Union Employers Association",
      "Privatization Decree 1988 Methods",
      "E-Commerce B2B B2C C2C",
      "Cooperative Rochdale Principles",
      "Capital Authorized Issued Working",
      "Memorandum Articles Ultra Vires",
      "Communication Formal Informal Grapevine",
      "Tourism Multiplier Effect",
      "Retailing Supermarket Hypermarket",
      "Consumer Rights Redress",
      "CSR Triple Bottom Line",
      "Import Bill Entry Procedure",
      "Cargo Marine Insurance Institute Clauses",
      "SME Survival Challenges",
      "CAC Registration Steps Pre Incorporation",
      "Finance Equity Debt Gearing",
      "Production EOQ Batch Job Flow",
      "Market Research Primary Secondary",
      "Branding Brand Equity Pyramid",
      "Risk Pure Speculative Insurable",
      "Taxation Incidence Progressive Degressive",
      "BOT BOP Current Capital Account",
      "Tariff Ad Valorem Specific",
      "Exchange Rate Spot Forward",
      "Marketing 4Ps 7Ps Extended",
      "Business Cycle Phases Leading Indicators",
      "Credit Letter Credit Types",
      "Warehouse Warrant Lien",
      "Company Law Piercing Veil Doctrine",
      "Finance and Banking",
      "Insurance",
      "Stock Exchange",
      "Privatization and Commerce"
    ]
  },
  "Accounting": {
    "SS1": [
      "Partnership Accounts Goodwill",
      "Branch Accounts Accounting",
      "Depreciation Reducing Balance",
      "Bank Reconciliation Hard",
      "Final Accounts Adjustments",
      "Ratio Analysis Interpretation",
      "Consignment Joint Venture",
      "Manufacturing Accounts",
      "Error Correction Suspense Account",
      "Contract Accounts",
      "Non-Profit Organizations",
      "Income Tax PAYE",
      "Budgeting Variance Analysis",
      "Costing Marginal/Absorption",
      "Double Entry Bookkeeping",
      "Cash Book Bank Reconciliation",
      "Ledger Posting Principles",
      "Trial Balance Errors",
      "Financial Statements IFRS",
      "Inventory Valuation FIFO/LIFO",
      "Auditing Principles",
      "Capital & Revenue Expenditure",
      "Working Capital Management",
      "Cash Flow Statement",
      "Company Liquidation",
      "Single Entry Records",
      "Cost Center Profit Center",
      "Budgetary Control",
      "Standard Costing",
      "Accounting Concepts Conventions",
      "Computerized Accounting",
      "Banking Accounting",
      "Cash Budgets Preparation",
      "Admission Revaluation Sacrifice Ratio",
      "Ratio Gearing Acid Test Interest Cover",
      "Marginal Contribution Breakeven C/S Ratio",
      "Amalgamation Purchase Consideration Goodwill",
      "Journal Narration Opening Entry",
      "Introduction to Bookkeeping",
      "Source Documents",
      "Journals",
      "Ledger",
      "Trial Balance",
      "Cash Book",
      "Bank Reconciliation"
    ],
    "SS2": [
      "Insurance Accounting",
      "Not-for-Profit Clubs",
      "Royalty Accounts",
      "Hire Purchase",
      "Departmental Accounts",
      "Control Accounts",
      "Amalgamation of Businesses",
      "Provision for Bad Debts",
      "Accruals & Prepayments",
      "Journal Entries & Ledgers",
      "Suspense Account Errors",
      "Manufacturing Overheads",
      "Sinking Fund Accounts",
      "Partnership Admission & Retirement",
      "IFRS vs GAAP Standards",
      "Partnership Goodwill Valuation Methods Average Super Profit",
      "Retirement Garner vs Murray Capital Adjustment",
      "Company Forfeiture Reissue Discount Premium",
      "Bonus Issue Right Issue",
      "Branch Debtors System Stock Adjustment",
      "Depreciation Change Method IAS 8",
      "Bank Unpresented Presented Adjusted Balance Trap",
      "Final Accounts Provision Contingent Liability",
      "Consignment Del Credere Overriding Commission",
      "Joint Venture Memorandum Method",
      "Manufacturing Apportionment Blending",
      "Suspense Trial Balance Difference",
      "Contract Escalation Retention Notional Profit",
      "Non Profit Subscription Arrears Advance Life Member",
      "PAYE Tax Relief Allowance Calculation",
      "Variance Material Labour Sales Mix Yield",
      "Depreciation",
      "Incomplete Records",
      "Partnership Accounts"
    ],
    "SS3": [
      "Company Accounts Share Issues",
      "Public Sector Accounting",
      "Double Entry Discount Cash Trade",
      "Three Column Cash Book Contra",
      "Ledger Control Account Reconciliation",
      "Trial Balance Transposition Error",
      "IFRS 15 Revenue IFRS 16 Lease",
      "FIFO LIFO Average Inflation Effect",
      "Auditing Vouching Verification",
      "Capital Revenue Deferred Revenue",
      "Working Capital Operating Cycle",
      "Cash Flow IAS 7 Indirect Method",
      "Liquidation Statement of Affairs Deficiency",
      "Single Entry Conversion Gross Profit",
      "Cost Centre Allocation Apportionment",
      "Budgetary Zero Base Rolling",
      "Standard Labour Material Variance Analysis",
      "Concept Accrual Matching Prudence",
      "Computerized ERP Advantage",
      "Public Sector Fund Accounting",
      "Banking Non Performing Loan Provision",
      "Insurance Unearned Premium",
      "Club Bar Trading Profit",
      "Royalty Minimum Rent Shortworkings",
      "Hire Purchase Repossession Calculation",
      "Departmental Inter Department Transfer Pricing",
      "Control Reconciliation Total Debtors Creditors",
      "Doubtful Debt Provision Aging Method",
      "Accrual Prepaid Income Receivable",
      "Suspense Fraud Error Correction",
      "Overhead Under Over Absorption",
      "Sinking Fund Debenture Redemption",
      "Cash Budget Receipt Payment Forecast",
      "Company Accounts",
      "Public Sector Accounts",
      "Interpretation of Accounts"
    ]
  },
  "Geography": {
    "SS1": [
      "Map Reading Bearings Gradients",
      "Population Census Migration",
      "Economic Activities Location Theory",
      "Soils Laterization Profile",
      "Oceanography Currents Tides",
      "Environmental Hazards Pollution",
      "Transport Trade Routes",
      "Settlement Conurbation",
      "Weather Synoptic Charts",
      "Agriculture Systems Problems",
      "Nigeria Drainage Vegetation",
      "Rocks Weathering Types",
      "Latitude Longitude Time",
      "Earth Structure Layers",
      "Atmospheric Pressure Winds",
      "Climate Change Global Warming",
      "Erosion Types Prevention",
      "Biomes Distribution",
      "Natural Resources Minerals",
      "Urbanization Problems",
      "Rural Development",
      "Tourism Geography",
      "Regional Geography West Africa",
      "World Trade Patterns",
      "Cartography Map Projections",
      "Field Work Methods",
      "Environmental Conservation",
      "Energy Resources",
      "Industrial Location Factors",
      "Migration Push Pull Factors",
      "Mineral Exploration Methods",
      "Industrial Agglomeration Deglomeration",
      "Population Momentum Dependency Ratio",
      "Migration Ravenstein Laws",
      "The Earth",
      "Map Reading",
      "Rocks",
      "Landforms",
      "Weather and Climate",
      "Elements of Climate"
    ],
    "SS2": [
      "Population Structure Pyramid",
      "Geomorphology Landforms",
      "Hydrology Water Cycle",
      "Statistics in Geography",
      "Sustainable Development",
      "Natural Vegetation Types",
      "Desertification Causes & Control",
      "River Basin Development",
      "Mining & Quarrying Impact",
      "Coastal Landforms",
      "Karst Topography",
      "Wind Patterns & Circulation",
      "Agricultural Land Use Patterns",
      "Urban Planning & Zoning",
      "Renewable Energy Geography",
      "Satellite Imagery Applications",
      "Bearings Back Bearing Grid Magnetic",
      "Contours Intervisibility Cross Section",
      "Plate Boundaries Wadati Benioff Zone",
      "Volcanism Intrusive Extrusive Features",
      "Koppen A B C D E Subtypes",
      "Air Mass Tropical Continental Fronts",
      "Census De Facto De Jure Errors",
      "Weber Location Least Cost Theory",
      "Laterization Podzolization Calcification",
      "Ocean Salinity Thermocline Pycnocline",
      "Current El Nino La Nina Effect",
      "Hazard Risk Vulnerability Model",
      "Nigeria Physical Setting",
      "Population Geography",
      "Settlement",
      "Agriculture in Nigeria",
      "Transportation in Nigeria"
    ],
    "SS3": [
      "GIS Remote Sensing",
      "Plate Tectonics Volcanism",
      "Climatology Koppen Air Masses",
      "Remote Sensing Applications",
      "GIS Buffer Overlay Georeferencing",
      "Trade Bilateral Multilateral Imbalance",
      "Conurbation Megalopolis Primate City",
      "Synoptic Isobar ITCZ Interpretation",
      "Agriculture Von Thunen Model Intensive",
      "Nigeria Niger Benue Tributaries",
      "Weathering Exfoliation Carbonation",
      "Great Circle Local Time Calculation",
      "Mohorovicic Gutenberg Discontinuity",
      "Pressure Gradient Coriolis Geostrophic Wind",
      "Greenhouse Gases Kyoto Protocol",
      "Gully Sheet Rill Erosion Control",
      "Biome Ecotone Succession",
      "Urban Slum Gentrification",
      "Rural Depopulation Push",
      "Tourism Butler Model",
      "ECOWAS Trade CFA Zone",
      "World WTO GATT Patterns",
      "Projection Mercator Peters Conical Choice",
      "Field Sampling Systematic Random",
      "Conservation In Situ Ex Situ",
      "Energy HEP Geothermal",
      "Karst Limestone Cycle Sinking",
      "Coriolis Ferrel Hadley Cells",
      "Land Use Bid Rent Theory",
      "Zoning Setback Density Control",
      "Renewable Energy Potential Mapping",
      "Satellite Resolution Spectral Spatial Temporal",
      "ECOWAS",
      "Environmental Problems",
      "GIS Basics",
      "World Population",
      "Economic Geography"
    ]
  },
  "CRS": {
    "SS1": [
      "Prophets Isaiah/Jeremiah",
      "Parables Interpretation",
      "Miracles Significance",
      "Old Testament Covenant Law",
      "Life of Jesus Temptation-Ascension",
      "Apostolic Age Jerusalem Council",
      "Wisdom Literature Job",
      "Kingship Saul/David/Solomon",
      "Major Minor Prophets Comparison",
      "Synoptic Problem Gospels",
      "Sermon on Mount Teachings",
      "Faith Justification Works",
      "Holy Spirit Pentecost",
      "Christian Ethics & Morality",
      "Creation Fall Salvation",
      "Church Sacraments Baptism",
      "Beatitudes Kingdom of God",
      "Apostles Peter/Paul",
      "Early Church Persecution",
      "Prayer Worship Liturgy",
      "Christian Family Marriage",
      "Social Justice Issues",
      "Biblical Archaeology",
      "Christian Denominations",
      "Evangelism Missions",
      "Christian Festivals Easter",
      "Ten Commandments",
      "Psalms Worship",
      "Proverbs Teachings",
      "Gospel of John Themes",
      "Acts of Apostles",
      "Christian Leadership",
      "The Creation",
      "The Sovereignty of God",
      "Leadership in the Bible",
      "Disobedience",
      "Call to Service"
    ],
    "SS2": [
      "Forgiveness Reconciliation",
      "Stewardship Resources",
      "Christian Witness",
      "Discipleship Cost",
      "Christian Unity Ecumenism",
      "Bible Canon Authority",
      "Job's Suffering & Faith",
      "Genesis Creation Accounts",
      "Exodus & Deliverance Theme",
      "Ruth & Loyalty Theme",
      "Christian Marriage Principles",
      "Tithing & Stewardship",
      "Church History Reformation",
      "Missionary Journeys of Paul",
      "Servanthood & Humility",
      "Christian View on Suffering",
      "Isaiah Servant Songs Suffering Messiah",
      "Jeremiah Temple Sermon New Covenant",
      "Parable Sower Prodigal Mustard Hardest Interpretation",
      "Miracle Nature Healing Eschatological Significance",
      "Romans Justification Sanctification Predestination",
      "Covenant Abrahamic Mosaic Davidic",
      "Temptation Wilderness Synoptic Significance",
      "Jerusalem Council Circumcision Debate Acts 15",
      "Job Theodicy Retribution Friends Speeches",
      "Saul Rejection David Covenant Solomon Apostasy",
      "Prophetic Oracles Judgment Salvation Form",
      "Synoptic Q Source Markan Priority",
      "Sermon Antitheses You Have Heard",
      "Faith James 2 vs Romans 4 Reconciliation",
      "Pentecost Tongues Charismata Cessation",
      "Christian Ethics Situation Absolutist",
      "Creation Imago Dei Fall Original Sin",
      "Sacraments Ordinance Transubstantiation",
      "Parables",
      "Miracles",
      "Sermon on the Mount",
      "The Early Church",
      "Pauline Epistles"
    ],
    "SS3": [
      "Pauline Epistles Romans",
      "Revelation Eschatology",
      "Beatitudes Makarios Kingdom Reversal",
      "Peter Petrine Paul Pauline Conflict Galatians 2",
      "Persecution Nero Domitian Edict Milan",
      "Liturgy Eucharistic Anamnesis Epiclesis",
      "Christian Family Household Codes Col Eph",
      "Social Justice Amos 5 Prophetic Critique",
      "Archaeology Dead Sea Scrolls Nag Hammadi",
      "Revelation Apocalyptic Symbol 666 144000",
      "Denomination Catholic Orthodox Protestant Distinction",
      "Mission Missio Dei Evangelism Proselytism",
      "Easter Paschal Controversy Date",
      "Decalogue Covenant Code Holiness",
      "Psalms Imprecatory Messianic Classification",
      "Proverbs Wisdom Folly Woman",
      "John Logos I Am Signs",
      "Acts Speeches Kerygma",
      "Leadership Servant Diakonia",
      "Reconciliation Atonement Theories",
      "Stewardship Parable Talents Oikonomia",
      "Witness Martyria Koinonia",
      "Discipleship Luke Cost Calculation",
      "Ecumenism WCC Vatican II",
      "Canon Muratorian Athanasius Criteria",
      "Job Elihu Speeches Whirlwind",
      "Creation Priestly Yahwist Contradiction",
      "Exodus Plagues Hardening Pharaoh",
      "Ruth Levirate Kinsman Redeemer Goel",
      "Marriage Divorce Malachi 2 Matthew 19",
      "Tithe Malachi 3 Deut 14",
      "Reformation 95 Theses Indulgence",
      "Paul Journey Shipwreck Chronology",
      "Kenosis Philippians 2 Humility",
      "Suffering 1 Peter Theology Persecution",
      "Faith and Works",
      "Christian Living",
      "Dignity of Labour",
      "Christian Family",
      "Social Justice"
    ]
  },
  "History": {
    "SS1": [
      "Nigerian Civil War Causes",
      "Colonial Indirect Rule",
      "Pre-Colonial Oyo/Benin Empire",
      "Military Coups Nigeria",
      "Amalgamation 1914 Effects",
      "Constitutional Developments 1922-1999",
      "Slave Trade Abolition",
      "Islamic Jihad Dan Fodio",
      "Missionary Activities Impact",
      "Independence Movements Africa",
      "Apartheid South Africa",
      "World Wars Effects Nigeria",
      "Trade Trans-Saharan/Atlantic",
      "Political Systems Benin/Oyo",
      "Ancient Civilizations Egypt/Greece",
      "Decolonization Asia/Africa",
      "UN Formation Functions",
      "League of Nations",
      "Renaissance Reformation",
      "Imperialism Scramble Africa",
      "Nigeria First Republic",
      "Second Republic Politics",
      "Third Republic June 12",
      "Fourth Republic Democracy",
      "Ahmadu Bello/Awolowo/Zik",
      "Political Parties History",
      "Civil Society Role",
      "Human Rights Movements",
      "Economic History Nigeria",
      "Education History",
      "Sokoto Caliphate Administration",
      "Historiography",
      "Nok Culture",
      "Igbo Ukwu",
      "Benin Kingdom",
      "Hausa States",
      "Kanem-Borno",
      "Yoruba States"
    ],
    "SS2": [
      "Pan-Africanism",
      "Cultural History",
      "Women in Politics",
      "Youth Movements",
      "Berlin Conference 1884",
      "Aba Women's Riot 1929",
      "Nigerian Press History",
      "Trade Unionism in Nigeria",
      "Biafra & Reconciliation",
      "ECOWAS Formation & Role",
      "African Union Objectives",
      "Nigerian Constitutional Conferences",
      "Civil War Aburi Accord Gowon Ojukwu",
      "Indirect Rule Lugard Dual Mandate Critique",
      "Herbert Macaulay NNDP 1923",
      "Oyo Mesi Alaafin Ogboni Checks",
      "Military Coup 1966 Major Kaduna Nzeogwu",
      "Amalgamation Fiscal Railway Motive",
      "Clifford 1922 Richards 1946 Macpherson 1951",
      "Slave Trade Triangular Abolition 1807 Wilberforce",
      "Dan Fodio Hijra Sokoto Fulani Hegemony",
      "Mission CMS Education Fourah Bay",
      "Independence Nkrumah Kenyatta Senghor Comparison",
      "Apartheid Sharpeville Soweto Mandela Release",
      "World War II Herbert Macaulay KIA Resources",
      "Trans Saharan Gold Salt Mansa Musa",
      "Egypt Pyramids Hieroglyph Papyrus",
      "Trans-Saharan Trade",
      "Atlantic Slave Trade",
      "Jihads",
      "Colonial Conquest",
      "Indirect Rule"
    ],
    "SS3": [
      "Nationalism Herbert Macaulay",
      "Cold War Politics",
      "French Revolution",
      "Industrial Revolution",
      "Foreign Policy Nigeria",
      "International Relations",
      "Cold War Proxy Conflicts Africa",
      "Benin Ogiso Obas Guilds",
      "Cold War Non Aligned Bandung 1955",
      "Decolonization India Ghana Method",
      "UN Trusteeship Decolonization",
      "League Failure Manchuria Abyssinia",
      "Renaissance Humanism Reformation Indulgence",
      "French Estates Tennis Court Napoleon Code",
      "Industrial Enclosure Capital Accumulation",
      "Scramble Berlin King Leopold Congo",
      "First Republic Action Group Crisis 1962",
      "Second Republic NPN UPN Shagari Austerity",
      "June 12 Abiola Annulment IBB",
      "Fourth Republic Obasanjo PDP Rotation",
      "Bello Sardauna Ahmadu Awolowo Federalism Zik Nationalism",
      "Parties AG NCNC NPC Ideology",
      "Civil Society NADECO Pro Democracy",
      "Human Rights UDHR 1948 Vienna",
      "Economic SAP 1986 Structural Adjustment Effect",
      "Education 6-3-3-4 UPE",
      "Foreign Policy Murtala Muhammed Angola",
      "IR Realism Liberalism Dependency Theory",
      "Pan African Du Bois Garvey Nkrumah",
      "Cultural NOK Ife Bronze",
      "Women Funmilayo Ransome Kuti Politics",
      "Youth NYM Zikist Movement",
      "Berlin Artificial Borders Effect",
      "Caliphate Emirate Tributary System",
      "Aba Women's Taxation Warrant Chiefs",
      "Press Lagos Weekly Record Azikiwe West African Pilot",
      "Trade Union Enugu Coal 1949",
      "Biafra Starvation Blockade 3Rs",
      "ECOWAS Lome Treaty CET",
      "AU Constitutive Act Peer Review",
      "Proxy Angola Mozambique Cold War",
      "Conference Lancaster House Constitutional",
      "Nationalist Movements",
      "Independence",
      "Military Intervention",
      "Nigeria Civil War",
      "Foreign Policy of Nigeria"
    ]
  },
  "Civic Education": {
    "SS1": [
      "Constitution Rule of Law",
      "Human Rights UDHR",
      "Citizenship Dual Naturalization",
      "Drug Abuse Trafficking",
      "Governance Democracy Dictatorship",
      "Values National Unity",
      "Youth Restiveness Cultism",
      "EFCC/ICPC Anti-Corruption",
      "Civil Society NGOs",
      "Popular Participation",
      "International Organizations UN",
      "Leadership Followership",
      "Voters Apathy",
      "Traffic Rules Road Safety",
      "Inter-communal Conflicts Resolution",
      "Political Apathy",
      "Responsible Parenthood",
      "Family Life HIV/AIDS",
      "Social Issues Poverty",
      "National Identity",
      "Patriotism Loyalty",
      "Constitutional Rights",
      "Law & Order",
      "Community Service",
      "Environmental Protection",
      "Peace Building",
      "Inter-Ethnic Relations",
      "Gender Equality",
      "Consumer Protection",
      "Financial Literacy",
      "Entrepreneurship Skills",
      "ICT in Governance",
      "Public Property Protection",
      "National Symbols",
      "UDHR Generations Covenant 1966 Enforcement",
      "Citizenship",
      "National Values",
      "Human Rights",
      "Law and Order",
      "The Constitution"
    ],
    "SS2": [
      "Civic Duties Obligations",
      "Emergency Services",
      "Conflict Management",
      "Tolerance Accommodation",
      "Social Justice",
      "Democratic Values",
      "Whistleblowing & Accountability",
      "Cybercrime & Online Safety",
      "National Values & Ethics",
      "Human Trafficking Awareness",
      "Child Rights & Protection",
      "Disaster Preparedness",
      "Federal Character Principle",
      "Public Complaints Commission",
      "Election Observer Groups",
      "National Orientation Agency Role",
      "Constitution Supremacy Entrenchment Judicial Review",
      "Rule of Law Dicey Exceptions",
      "Citizenship Jus Sanguinis Jus Soli Loss Deprivation",
      "Drug NDLEA Classification Schedule Punishment",
      "Governance Good Indicators World Bank",
      "Cultism Fraternity Origin Pyrates Confraternity",
      "EFCC Establishment Act 2004 ICPC 2000 Difference",
      "Civil Society Pressure Group Distinction NGO CBO",
      "Popular Participation Factors Apathy",
      "UN Specialized WHO UNESCO FAO",
      "Leadership Transformational Transactional Traits",
      "Voter Apathy Causes Solution INEC",
      "Road FRSC Highway Code Speed Limit",
      "Intercommunal Jos Tiv Jukun War Resolution ADR",
      "Political Apathy Youth Factor",
      "Parenting Styles Authoritative Effect HIV",
      "Democracy",
      "Rule of Law",
      "Civil Society"
    ],
    "SS3": [
      "National Unity Integration Baguio Model",
      "Family Functions Reproductive Regulation",
      "Poverty Absolute Relative Indicators",
      "Identity Primordial Constructivist",
      "Patriotism Chauvinism Differences",
      "Rights Derogation Non Derogable",
      "Law Order Maintenance Agencies",
      "Community Self Help Projects",
      "Pollution NESREA Environmental Law",
      "Peace Galtung Negative Positive",
      "Ethnic Pluralism Assimilation",
      "Gender CEDAW Affirmative Action Beijing",
      "Consumer CPC Rights Responsibilities",
      "Financial Money Management Saving",
      "Entrepreneurship MSME Challenges",
      "E Government Types G2C G2B",
      "Public Property Vandalization",
      "Symbols Motto Anthem Pledge Respect",
      "Duties Civic Legal",
      "Emergency NEMA Fire Service Response",
      "Conflict Thomas Kilmann Model",
      "Tolerance Social Cohesion",
      "Justice Distributive Retributive",
      "Democratic Consensus Dialogue",
      "Whistleblower Protection Policy 2016 Reward",
      "Cybercrime EFCC Act 2015 Types Yahoo",
      "Ethics Values Societal Decay",
      "Trafficking NAPTIP Protocol Palermo",
      "Child CRA 2003 Rights Best Interest",
      "Disaster Mitigation Preparedness NEMA",
      "Federal Character Quota Derivation",
      "Ombudsman Public Complaints Functions",
      "Observer AU ECOWAS EU Role",
      "NOA Value Reorientation Campaign",
      "Drug Abuse",
      "Human Trafficking",
      "Youth Empowerment",
      "Public Service",
      "Nigeria and World Peace"
    ]
  },
  "Further Maths": {
    "SS1": [
      "Conic Sections Parabola/Ellipse",
      "Probability Binomial/Poisson",
      "Vectors Triple Products",
      "Statics Moments Couples",
      "Kinematics Projectiles",
      "Polynomials Roots Relations",
      "Trigonometry R-Formula",
      "Inequalities Graphical",
      "Logic Sets Proofs",
      "Linear Algebra Eigenvalues",
      "Group Theory",
      "Number Theory Modulo",
      "Numerical Methods Interpolation",
      "Statistics Regression",
      "Hypothesis Testing",
      "Fourier Series",
      "Partial Derivatives",
      "Multiple Integrals",
      "Mechanics Energy Work",
      "Friction Problems",
      "Circular Motion",
      "Probability Distributions",
      "Sampling Techniques",
      "Correlation Regression",
      "Sets and Binary Operations",
      "Mappings",
      "Surds",
      "Polynomials",
      "Logical Reasoning",
      "Coordinate Geometry I"
    ],
    "SS2": [
      "Linear Programming",
      "Graph Theory",
      "Boolean Algebra",
      "Mathematical Proofs",
      "Real Analysis Basics",
      "Hyperbolic Functions",
      "Taylor & Maclaurin Series",
      "Iterative Methods Newton-Raphson",
      "Mechanics Impulse & Momentum",
      "Probability Generating Functions",
      "Recurrence Relations",
      "Optimization Lagrange Multipliers",
      "Difference Equations",
      "Continued Fractions",
      "Implicit Differentiation Second Order",
      "Parametric Differentiation Tangents Normals",
      "Transformation Enlargement Shear",
      "Parabola Ellipse Hyperbola Eccentricity",
      "De Moivre Roots Unity",
      "Binomial Mean Variance Poisson Approx",
      "Triple Product Volume Coplanar",
      "ODE Second Order Complementary Particular",
      "Moments Varignon Couple Equilibrium",
      "Projectile Range Time Maximum Height",
      "Polynomial Symmetric Sums Alpha Beta Cubed",
      "Binomial Fractional Negative Expansion Validity",
      "R Formula Harmonic Addition Max Min",
      "Inequality Region Feasible Shading",
      "Logic Tautology Contradiction Proof",
      "Eigenvalues Characteristic Polynomial 2x2 3x3",
      "Differentiation",
      "Integration",
      "Sequence and Series",
      "Trigonometric Functions",
      "Statistics II",
      "Probability II"
    ],
    "SS3": [
      "Calculus Implicit Parametric",
      "Matrices Inverse Transformation",
      "Complex Numbers De Moivre",
      "Differential Equations",
      "Series Binomial Expansion",
      "Integration Reduction Formula",
      "Laplace Transforms",
      "Vector Calculus Gradient",
      "Simple Harmonic Motion",
      "Matrices Eigenvectors",
      "Differential Equations ODE",
      "Matrix Transformations 3D",
      "Matrix Inverse 3x3 Adjoint Method",
      "Reduction Integration Sin^n Cos^n",
      "Group Subgroup Cyclic Order",
      "Modulo Fermat Euler Theorem",
      "Newton Forward Backward Interpolation",
      "Regression Lines Correlation Coefficient",
      "Hypothesis Z T Test Type I II Error",
      "Laplace Unit Step Dirac Delta",
      "Fourier Half Range Even Odd",
      "Gradient Divergence Curl Laplacian",
      "Partial Chain Rule Total Differential",
      "Double Triple Integral Polar",
      "Work Energy Power Conservation",
      "Friction Ladder Rough Inclined Plane",
      "Circular Conical Pendulum Banking",
      "SHM Damping Forced Resonance",
      "Eigenvector Diagonalization",
      "Distribution Normal Poisson Chi Square",
      "Sampling Stratified Cluster",
      "Correlation Rank Spearman",
      "ODE Exact Integrating Factor",
      "LP Simplex Graphical Slack",
      "Graph Euler Hamiltonian",
      "Boolean Karnaugh Simplification",
      "Proof Induction Contradiction",
      "Real Supremum Infimum Limit",
      "Hyperbolic Identity Osborn Rule",
      "Taylor Remainder Lagrange Error",
      "Newton Raphson Convergence Failure",
      "Impulse Conservation Linear Angular",
      "PGF MGF Moment Extraction",
      "Recurrence Homogeneous Particular",
      "Lagrange Constraint Optimization",
      "Difference Homogeneous",
      "3D Rotation Reflection",
      "Continued Fraction Convergents",
      "Vectors in Three Dimensions",
      "Mechanics",
      "Correlation and Regression",
      "Complex Numbers"
    ]
  },
  "Agric Science": {
    "SS1": [
      "Soil Science CEC pH",
      "Animal Nutrition Ration Formulation",
      "Crop Pathology Diseases",
      "Farm Mechanization Tillage",
      "Agric Economics Demand/Supply",
      "Fisheries Aquaculture",
      "Forestry Deforestation",
      "Extension Services Methods",
      "Weed Science Herbicides",
      "Irrigation Drainage Systems",
      "Animal Physiology Digestion",
      "Farm Records Accounting",
      "Biotechnology Agric",
      "Crop Production Cereals/Legumes",
      "Animal Production Poultry",
      "Farm Management Planning",
      "Agric Marketing",
      "Soil Fertility Fertilizers",
      "Pest Control Methods",
      "Plant Breeding",
      "Animal Breeding",
      "Agric Engineering",
      "Storage Preservation",
      "Pasture Management",
      "Livestock Diseases",
      "Agric Policy Nigeria",
      "Horticulture Vegetables",
      "Ornamental Plants",
      "Bee Keeping",
      "Piggery Production",
      "Dairy Farming",
      "Pond Management",
      "CEC Base Saturation Liming pH Buffer",
      "Pearson Square Ration Balancing Crude Protein",
      "Rural Migration Factors Extension",
      "Meaning of Agriculture",
      "Agricultural Ecology",
      "Soils",
      "Farm Tools",
      "Crop Production",
      "Animal Production"
    ],
    "SS2": [
      "Feed Formulation",
      "Seed Production",
      "Agric Cooperatives",
      "Rural Sociology",
      "Environmental Impact",
      "Agric Research Institutes",
      "Integrated Pest Management",
      "Agroforestry Systems",
      "Precision Agriculture Technology",
      "Farm Structures & Fencing",
      "Livestock Housing Design",
      "Post-Harvest Losses Reduction",
      "Agricultural Insurance",
      "Sustainable Land Management",
      "Cash Crops vs Food Crops",
      "Rural Infrastructure Development",
      "Pathology Fungal Bacterial Viral Control",
      "Mechanization Tractor Power Hp Drawbar",
      "Demand Elasticity Cobweb Model",
      "Aquaculture Recirculating DO Ammonia",
      "Forestry Taungya Afforestation Silviculture",
      "Extension Diffusion Adoption Laggard",
      "Weed Parasitic Striga Herbicide Selectivity",
      "Irrigation Sprinkler Drip Efficiency Leaching",
      "Ruminant Digestion VFA Bloat",
      "Farm Record Profit Loss Balance",
      "Climate Koppen Effect Agriculture Nigeria",
      "Biotech GMO Bt Cotton Biosafety",
      "Cereal Maize Rice Legume Cowpea Fixation",
      "Poultry Brooding Battery Deep Litter",
      "Agricultural Engineering",
      "Farm Mechanization",
      "Pests and Diseases",
      "Forest Resources",
      "Fishery"
    ],
    "SS3": [
      "Genetics Cross Breeding",
      "Climatology Agriculture Effect",
      "Genetics Mendel Dihybrid Test Cross Chi Square",
      "Farm Budget Gross Margin Net",
      "Marketing Channel Middlemen Cooperative",
      "Fertilizer NPK Placement Method",
      "Pest Economic Threshold Injury Level",
      "Breeding Heterosis Mass Selection",
      "Animal Progeny Selection Inbreeding",
      "Engineering Soil Water Conservation",
      "Storage Silo Cribs Pest Fungi",
      "Pasture Legume Grass Mixture Establishment",
      "Disease Anthrax FMD Trypanosomiasis",
      "Policy Land Use Act 1978 SAP Effect",
      "Vegetable Nursery Transplanting Spacing",
      "Ornamental Pruning Lawn Management",
      "Apiculture Hive Langstroth Harvesting",
      "Piggery Farrowing Management",
      "Dairy Lactation Colostrum Milking",
      "Pond Liming Fertilization pH Dissolved Oxygen",
      "Feed Energy TDN Digestibility",
      "Seed Viability Dormancy Certification",
      "Cooperative Rochdale Principles Problems",
      "EIA Agriculture Deforestation",
      "Research IITA CRIN NISER Mandate",
      "IPM Biological Cultural Chemical Integration",
      "Agroforestry Alley Alley Hedgerow",
      "Precision GPS GIS Variable Rate",
      "Structure Types Building Materials",
      "Housing Ventilation Orientation",
      "Loss Aflatoxin Moisture Control",
      "Insurance NAIC Indemnity Perils",
      "Land Terracing Contour Bund",
      "Cash Food Comparative Advantage",
      "Infrastructure Road Storage Cold Chain",
      "Agricultural Economics",
      "Agricultural Extension",
      "Animal Nutrition",
      "Crop Improvement",
      "Farm Records"
    ]
  },
  "Computer Studies": {
    "SS1": [
      "Logic Gates Boolean Algebra",
      "Number Bases Conversion Arithmetic",
      "Algorithms Flowcharts Pseudo",
      "Programming Arrays Loops",
      "Networking OSI TCP/IP",
      "Binary Two's Complement",
      "Computer Architecture CPU",
      "Data Structures Stack/Queue",
      "Internet Protocols Security",
      "System Analysis SDLC",
      "OS Deadlock Scheduling",
      "HTML/CSS/JS Basics",
      "File Management Systems",
      "Cyber Security Cryptography",
      "Programming Languages",
      "Software Types",
      "Hardware Components",
      "Input Output Devices",
      "Memory Management",
      "Operating System Functions",
      "Cloud Computing",
      "Artificial Intelligence",
      "Data Mining",
      "Computer Ethics",
      "Social Media Impact",
      "E-Government",
      "E-Banking",
      "Mobile Computing",
      "Multimedia Applications",
      "Graphics Design",
      "Web Development",
      "Spreadsheet Functions",
      "Presentation Software",
      "Software Engineering",
      "Agile Software Development",
      "Software System Application Utility Firmware",
      "Hardware Motherboard Bus Architecture",
      "History of Computers",
      "Hardware",
      "Software",
      "Input Devices",
      "Output Devices",
      "Number Systems in Computing"
    ],
    "SS2": [
      "Graphics File Formats",
      "Computer Viruses",
      "Firewall VPN",
      "Database Management System",
      "Programming Paradigms",
      "Cloud Storage Services",
      "Artificial Intelligence Ethics",
      "Version Control Systems Git",
      "Mobile App Development",
      "Blockchain Technology",
      "IoT Internet of Things",
      "Data Privacy Regulations",
      "Logic NAND NOR XOR XNOR Truth Table",
      "Boolean Karnaugh De Morgan Simplification",
      "Base Binary Octal Hex Addition Subtraction",
      "Algorithm Big O Complexity Sorting",
      "Array 2D Traversal Bubble Sort Trace",
      "Normalization 1NF 2NF 3NF BCNF Dependency",
      "OSI Layers Encapsulation TCP 3 Way Handshake",
      "Two Complement Subtraction Overflow",
      "CPU Fetch Decode Execute Pipeline Cache",
      "Stack LIFO Queue FIFO Implementation",
      "Protocol HTTP HTTPS FTP SSL TLS",
      "SDLC Waterfall Agile Spiral Comparison",
      "Deadlock Banker Coffman Conditions Prevention",
      "HTML Semantic Tags CSS Box Model Flex Grid JS DOM",
      "File FAT NTFS Access Methods Sequential",
      "Crypto Symmetric Asymmetric RSA Hash",
      "Language Compiler Interpreter Paradigm High Low",
      "Programming Basics",
      "BASIC Programming",
      "Internet",
      "Networking",
      "Database"
    ],
    "SS3": [
      "Database Normalization SQL",
      "API Integration Basics",
      "Machine Learning Basics",
      "I/O Interrupt DMA Polling",
      "Memory Virtual Paging Segmentation Thrashing",
      "OS Process Thread Scheduling FCFS SJF Round Robin",
      "Cloud IaaS PaaS SaaS Deployment",
      "AI Search BFS DFS Expert System",
      "Mining Classification Clustering Association",
      "Ethics Intellectual Property Piracy Plagiarism",
      "Social Media Algorithm Filter Bubble Digital Footprint",
      "E Government G2C G2B Benefits",
      "E Banking Encryption OTP Fraud",
      "Mobile 3G 4G 5G Architecture",
      "Multimedia Codec Compression Lossy Lossless",
      "Graphics Vector Raster DPI",
      "Web Frontend Backend Full Stack API",
      "Spreadsheet VLOOKUP IF Pivot Absolute Relative",
      "Presentation Animation Transition Master Slide",
      "Format JPEG PNG GIF TIFF SVG Comparison",
      "Virus Trojan Worm Ransomware Rootkit",
      "Firewall Stateful Packet Filtering VPN Tunneling",
      "DBMS ACID Transaction Concurrency",
      "Paradigm OOP Functional Procedural Declarative",
      "Engineering Requirement SRS Testing Types",
      "Cloud AWS Drive Dropbox Synchronization",
      "AI Ethics Bias Explainability Trolley Problem",
      "Git Commit Branch Merge Conflict Rebase",
      "App Native Hybrid Cross Platform Flutter",
      "API REST SOAP JSON Endpoint Authentication",
      "ML Supervised Unsupervised Overfitting",
      "Blockchain Hash Block Consensus PoW PoS",
      "IoT Sensors Actuator MQTT Architecture",
      "Privacy GDPR NDPA Nigeria Consent",
      "Agile Scrum Sprint Kanban Standup Retrospective",
      "System Development",
      "Booting",
      "Data Security",
      "Emerging Technologies"
    ]
  },
  "Marketing": {
    "SS1": [
      "Marketing Mix 7Ps",
      "Market Segmentation Targeting",
      "Consumer Behaviour",
      "Product Life Cycle",
      "Pricing Strategies",
      "Promotion Advertising",
      "Distribution Channels",
      "Marketing Research",
      "Branding Packaging",
      "Sales Management",
      "Digital Marketing",
      "International Marketing",
      "Consumerism & Rights",
      "Entrepreneurship Marketing Plan",
      "Public Relations",
      "Services Marketing",
      "Retail Marketing",
      "B2B Marketing",
      "Direct Marketing",
      "Event Marketing",
      "Social Media Marketing",
      "Content Marketing",
      "Customer Relationship Management",
      "Market Entry Strategies",
      "Product Development",
      "Pricing Psychology",
      "Sales Promotion",
      "Personal Selling",
      "Marketing Ethics",
      "Green Marketing",
      "Rural Marketing",
      "Political Marketing",
      "Non-Profit Marketing",
      "Pricing Skimming Penetration Going Rate Cost Plus",
      "Meaning of Marketing",
      "Marketing Concepts",
      "Product",
      "Price"
    ],
    "SS2": [
      "Sports Marketing",
      "Affiliate Marketing",
      "Mobile Marketing",
      "Email Marketing",
      "Marketing Metrics KPI",
      "E-Marketing",
      "Neuromarketing Techniques",
      "Influencer Marketing",
      "Customer Journey Mapping",
      "Loyalty Programs Design",
      "Guerrilla Marketing Tactics",
      "Omnichannel Marketing",
      "Product Positioning Strategy",
      "Competitive Analysis SWOT",
      "Marketing Automation Tools",
      "Mix 7Ps People Process Physical Evidence Extended",
      "Segmentation VALS Geodemographic Behavioral Psychographic",
      "Behaviour Maslow Freud Black Box Model Decision",
      "PLC Extension Strategies BCG Link",
      "Promotion DAGMAR AIDA Hierarchy",
      "Channel Intensive Selective Exclusive Vertical Conflict",
      "Research Experimental Survey Validity Reliability",
      "Branding Brand Architecture Family vs Individual Packaging Label",
      "Sales Territory Quota Forecasting",
      "Digital SEO SEM PPC ROAS Attribution",
      "International EPRG Standardization Adaptation Tariff",
      "Consumerism Ralph Naderism Rights Responsibilities",
      "Plan Executive Summary SWOT 4Ps Financial Forecast",
      "PR Crisis Management Press Release",
      "Services Gap Model SERVQUAL Intangibility Heterogeneity",
      "Retail Wheel Atmospheric Private Label",
      "Promotion",
      "Place and Distribution",
      "Advertising",
      "Salesmanship",
      "Branding"
    ],
    "SS3": [
      "Brand Equity",
      "Marketing Analytics & Big Data",
      "B2B Buygrid Derby Webster Wind Buying Center",
      "Direct Response Database RFM",
      "Event 5Cs Sponsorship Activation",
      "Social Algorithm Engagement Reach CTR",
      "Content Funnel TOFU MOFU BOFU SEO",
      "Equity Keller Aaker Brand Resonance Pyramid",
      "CRM CLV Churn Cohort Analysis",
      "Entry Joint Venture Licensing Franchising Export",
      "Development Stage Gate Design Thinking",
      "Psychology Charm Price Decoy Anchoring",
      "Promotion Push Pull Coupon Rebate",
      "Selling SPIN FAB FABV Objection Handling",
      "Ethics Deceptive Greenwashing Subliminal",
      "Green Sustainability Triple Bottom Line LCA",
      "Rural Haat Mandi Challenges 4As",
      "Political 7Ps Voter Segmentation Negative Marketing",
      "Non Profit Donor Motivation Social Marketing",
      "Sports Ambush Endorsement Sponsorship ROI",
      "Affiliate Commission Cookie Attribution",
      "Mobile SMS USSD App Push Notification",
      "Email Open Rate A/B Subject Deliverability",
      "Metrics CAC LTV ROMI NPS Conversion",
      "E Marketing Payment Gateway Logistics",
      "Neuromarketing Eye Tracking EEG fMRI",
      "Influencer Nano Micro Macro Authenticity Disclosure",
      "Journey Touchpoint Pain Empathy Map Moment Truth",
      "Analytics Predictive Descriptive Google Data Studio",
      "Loyalty Tier Points Gamification Redemption",
      "Guerrilla Buzz Ambient Viral Low Budget",
      "Omnichannel Phygital Consistency Inventory Integration",
      "Positioning Perceptual Map Repositioning Differentiation",
      "Analysis Porter Five Forces SWOT TOWS",
      "Automation HubSpot Mailchimp Drip Workflow Lead Scoring",
      "Marketing Planning"
    ]
  }
};

function flat(subject){
  const g = TOPIC_BANK[subject];
  if(!g) return [];
  return [].concat(g.SS1||[], g.SS2||[], g.SS3||[]);
}
function grouped(subject){
  const g = TOPIC_BANK[subject];
  return g ? {SS1:g.SS1.slice(), SS2:g.SS2.slice(), SS3:g.SS3.slice()} : {SS1:[],SS2:[],SS3:[]};
}
function allSubjects(){ return Object.keys(TOPIC_BANK); }
function sanitizeKey(name){
  return String(name||'').replace(/[.#$\[\]\/]/g,'_').slice(0,90);
}
function isAllSelected(subject, selectedArr){
  const all = flat(subject);
  if(!all.length) return true;
  if(!selectedArr || !selectedArr.length) return true;
  if(selectedArr.length >= all.length) return true;
  return false;
}
function normalizeList(subject, selectedArr){
  const all = flat(subject);
  if(!selectedArr || !selectedArr.length) return all.slice();
  const allow = new Set(selectedArr.map(s=>String(s)));
  const picked = all.filter(t=>allow.has(t));
  return picked.length ? picked : all.slice();
}
function packMap(mapOfSets){
  const out = {};
  Object.keys(mapOfSets||{}).forEach(sub=>{
    const arr = mapOfSets[sub];
    const list = Array.isArray(arr) ? arr : Array.from(arr||[]);
    out[sub] = normalizeList(sub, list);
  });
  return out;
}
function fingerprint(subjects, topicsMap){
  const subs = (subjects||[]).slice().sort();
  const parts = [];
  for(const s of subs){
    if(isAllSelected(s, topicsMap && topicsMap[s])) parts.push(s+':*');
    else parts.push(s+':'+(topicsMap[s]||[]).slice().sort().join('|'));
  }
  return parts.join('||');
}
function displayable(topicsMap, max){
  max = max==null ? 5 : max;
  const names = [];
  Object.keys(topicsMap||{}).forEach(sub=>{
    (topicsMap[sub]||[]).forEach(t=>names.push(t));
  });
  if(!names.length || names.length>max) return [];
  return names;
}
global.ESITopics = {
  BANK: TOPIC_BANK,
  flat, grouped, allSubjects, sanitizeKey,
  isAllSelected, normalizeList, packMap, fingerprint, displayable
};
})(window);

/* Elite Scholar Institute — shared Select Topic sheet
   Used by quiz1.html (single player) and quiz.html (every multiplayer mode).
*/
(function(global){
  'use strict';
  const RECENT_KEY = 'esi_recent_topics_v1';
  const MAX_RECENT = 12;

  function $(id){ return document.getElementById(id); }
  function loadRecent(){
    try{ return JSON.parse(localStorage.getItem(RECENT_KEY)||'{}')||{}; }
    catch(e){ return {}; }
  }
  function saveRecent(map){
    try{ localStorage.setItem(RECENT_KEY, JSON.stringify(map)); }catch(e){}
  }
  function remember(subject, topics){
    if(!subject || !topics || !topics.length) return;
    const all = ESITopics.flat(subject);
    if(topics.length >= all.length) return; // default-all is not a "recent pick"
    const rec = loadRecent();
    const prev = rec[subject]||[];
    const merged = topics.concat(prev.filter(t=>!topics.includes(t)));
    rec[subject] = merged.slice(0, MAX_RECENT);
    saveRecent(rec);
  }
  function recentFor(subject){ return (loadRecent()[subject]||[]).slice(); }

  function ensureDom(){
    if($('esiTopicSheet')) return;
    const style = document.createElement('style');
    style.textContent = `
      #esiTopicSheet{position:fixed;inset:0;background:rgba(0,0,0,.72);display:none;z-index:8000;color-scheme:dark;align-items:flex-end;justify-content:center}
      #esiTopicSheet.show{display:flex}
      .esi-topic-card{width:100%;max-width:520px;max-height:88vh;background:#07111f;border:1px solid #1e4080;border-radius:16px 16px 0 0;padding:12px 12px 16px;display:flex;flex-direction:column;color:#e6eeff}
      .esi-topic-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
      .esi-topic-head h3{margin:0;font-size:14px;font-weight:800;letter-spacing:.02em;color:#ffd700}
      .esi-topic-head .esi-x{border:0;background:transparent;color:#ff4757;font-size:20px;cursor:pointer;line-height:1}
      .esi-topic-search{width:100%;padding:11px 12px;border-radius:10px;border:1px solid #1e4080;background:#0b1220;color:#e6eeff;font-size:13px;outline:none;margin-bottom:8px}
      .esi-topic-tools{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
      .esi-selectall{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;cursor:pointer}
      .esi-selectall input{width:16px;height:16px}
      .esi-topic-count{font-size:11px;color:var(--accent,#ffd700);font-weight:700}
      .esi-topic-hint{font-size:10px;color:var(--muted,#8ea0c8);margin:0 0 8px;line-height:1.35}
      .esi-reset-all{border:0;background:transparent;color:var(--info,#00bfff);font-size:11px;font-weight:800;cursor:pointer;padding:0}
      .esi-topic-scroll{overflow:auto;flex:1;min-height:180px;padding-right:2px}
      .esi-sec{margin:10px 0 6px;font-size:11px;font-weight:800;color:#ffd700;letter-spacing:.04em;text-transform:uppercase;display:flex;align-items:center;justify-content:space-between}
      .esi-row{display:flex;align-items:center;gap:8px;padding:8px 6px;border-bottom:1px solid #1a2a4a;font-size:12.5px;cursor:pointer;color:#e6eeff}
      .esi-row input{width:16px;height:16px;flex-shrink:0}
      .esi-row.on{background:rgba(255,215,0,.12)}
      .esi-recent-wrap{margin-bottom:6px}
      .esi-actions{display:flex;gap:8px;margin-top:10px}
      .esi-actions button{flex:1;padding:11px;border-radius:10px;font-weight:800;font-size:13px;cursor:pointer}
      .esi-btn-cancel{background:transparent;border:1px solid #1e4080;color:#e6eeff}
      .esi-btn-done{background:#ffd700;border:0;color:#111}
      .esi-clear-recent{border:0;background:transparent;color:#7ec8ff;font-size:10px;font-weight:800;cursor:pointer}
      .esi-topic-btn{width:100%;margin-top:6px;padding:9px 10px;border-radius:10px;border:1px solid #1e4080;background:#0f172a;color:#e6eeff;display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer;font-size:11.5px}
      .esi-topic-btn b{color:var(--accent,#ffd700);font-size:10.5px}
      .esi-topic-stack{display:flex;flex-direction:column;gap:4px;margin-top:6px}
    `;
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.id = 'esiTopicSheet';
    wrap.innerHTML = `
      <div class="esi-topic-card" onclick="event.stopPropagation()">
        <div class="esi-topic-head">
          <h3 id="esiTopicTitle">Select Topic</h3>
          <button type="button" class="esi-x" id="esiTopicClose">×</button>
        </div>
        <div class="esi-topic-hint">Saved picks stay ticked. Tick more or fewer any time — nothing is locked.</div>
        <input id="esiTopicSearch" class="esi-topic-search" placeholder="Search topics (arrow, Lens, ss2…)" autocomplete="off">
        <div class="esi-topic-tools">
          <label class="esi-selectall"><input type="checkbox" id="esiTopicSelectAll"> Select All</label>
          <button type="button" class="esi-reset-all" id="esiTopicReset">Reset all</button>
          <span class="esi-topic-count" id="esiTopicCount"></span>
        </div>
        <div class="esi-topic-scroll" id="esiTopicList"></div>
        <div class="esi-actions">
          <button type="button" class="esi-btn-cancel" id="esiTopicCancel">Cancel</button>
          <button type="button" class="esi-btn-done" id="esiTopicDone">DONE(0)</button>
        </div>
      </div>`;
    wrap.addEventListener('click', (e)=>{ if(e.target===wrap) cancel(); });
    document.body.appendChild(wrap);

    $('esiTopicClose').onclick = cancel;
    $('esiTopicCancel').onclick = cancel;
    $('esiTopicDone').onclick = apply;
    $('esiTopicSelectAll').onchange = function(){
      const on = this.checked;
      Object.keys(state.working).forEach(t=>{ state.working[t] = on; });
      renderList();
    };
    $('esiTopicReset').onclick = function(){
      ESITopics.flat(state.subject).forEach(t=>{ state.working[t]=true; });
      renderList();
    };
    $('esiTopicSearch').addEventListener('input', renderList);
  }

  const state = {
    subject: null,
    working: {},
    snapshot: {},
    onApply: null
  };

  function allOn(){
    const keys = Object.keys(state.working);
    return keys.length>0 && keys.every(k=>state.working[k]);
  }
  function selectedNames(){
    return Object.keys(state.working).filter(k=>state.working[k]);
  }
  function matchesQuery(topic, q){
    if(!q) return true;
    const t = topic.toLowerCase();
    if(t.startsWith(q) || t.includes(q)) return true;
    const compact = t.replace(/[^a-z0-9]/g,'');
    const q2 = q.replace(/[^a-z0-9]/g,'');
    return !!(q2 && compact.includes(q2));
  }

  function renderList(){
    const rawQ = ($('esiTopicSearch').value||'').trim();
    const q = rawQ.toLowerCase();
    const group = ESITopics.grouped(state.subject);
    const recent = recentFor(state.subject).filter(t=>state.working[t]!=null);
    const selectedFirst = (arr)=>arr.slice().sort((a,b)=>{
      const as = state.working[a]?0:1, bs = state.working[b]?0:1;
      if(as!==bs) return as-bs;
      return a.localeCompare(b);
    });

    let html = '';
    const bandHint = q==='ss1'||q==='ss2'||q==='ss3';

    if(recent.length && !bandHint){
      const recShow = selectedFirst(recent).filter(t=>matchesQuery(t,q));
      if(recShow.length){
        html += `<div class="esi-sec">Recently Selected <button type="button" class="esi-clear-recent" id="esiClearRecent">Clear</button></div><div class="esi-recent-wrap">`;
        recShow.forEach(t=>{
          html += rowHtml(t);
        });
        html += `</div>`;
      }
    }
    ['SS1','SS2','SS3'].forEach(band=>{
      if(bandHint && q!==band.toLowerCase()) return;
      let items = group[band]||[];
      items = selectedFirst(items).filter(t=>bandHint || matchesQuery(t,q));
      if(!items.length) return;
      html += `<div class="esi-sec">${band}</div>`;
      items.forEach(t=>{ html += rowHtml(t); });
    });
    if(!html) html = '<div class="esi-sec">No topic matches that search</div>';
    $('esiTopicList').innerHTML = html;
    $('esiTopicList').querySelectorAll('.esi-row').forEach(row=>{
      row.onclick = ()=>{
        const t = row.getAttribute('data-t');
        state.working[t] = !state.working[t];
        renderList();
      };
    });
    const clearBtn = $('esiClearRecent');
    if(clearBtn){
      clearBtn.onclick = function(ev){
        ev.stopPropagation();
        if(!confirm('Clear recently selected topics for this subject?')) return;
        const rec = loadRecent();
        delete rec[state.subject];
        saveRecent(rec);
        renderList();
      };
    }
    const n = selectedNames().length;
    const tot = Object.keys(state.working).length;
    $('esiTopicCount').textContent = n+' / '+tot+' topics';
    $('esiTopicSelectAll').checked = allOn();
    const doneBtn = $('esiTopicDone');
    if(doneBtn) doneBtn.textContent = 'DONE('+n+')';
  }

  function rowHtml(t){
    const on = !!state.working[t];
    return `<div class="esi-row${on?' on':''}" data-t="${escapeAttr(t)}"><input type="checkbox" ${on?'checked':''} onclick="event.stopPropagation()"><span>${escapeHtml(t)}</span></div>`;
  }
  function escapeHtml(s){
    return String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function escapeAttr(s){ return escapeHtml(s); }

  function open(opts){
    ensureDom();
    const subject = opts.subject;
    const chosen = opts.selected || ESITopics.flat(subject);
    state.subject = subject;
    state.onApply = opts.onApply || null;
    state.working = {};
    ESITopics.flat(subject).forEach(t=>{ state.working[t] = chosen.includes(t); });
    if(!Object.keys(state.working).length){
      ESITopics.flat(subject).forEach(t=>{ state.working[t] = true; });
    }
    state.snapshot = Object.assign({}, state.working);
    $('esiTopicTitle').textContent = 'Select Topic · '+subject;
    $('esiTopicSearch').value = '';
    $('esiTopicSheet').classList.add('show');
    renderList();
    setTimeout(()=>{ try{ $('esiTopicSearch').focus(); }catch(e){} }, 50);
  }

  function cancel(){
    state.working = Object.assign({}, state.snapshot);
    $('esiTopicSheet').classList.remove('show');
  }
  function apply(){
    let picked = selectedNames();
    if(!picked.length){
      // never allow empty — fall back to all
      picked = ESITopics.flat(state.subject);
    }
    remember(state.subject, picked);
    $('esiTopicSheet').classList.remove('show');
    if(typeof state.onApply==='function') state.onApply(state.subject, picked);
  }

  function defaultAll(subject){
    return ESITopics.flat(subject).slice();
  }

  function renderButtons(container, subjects, getMap, openFor){
    if(!container) return;
    const list = Array.from(subjects||[]);
    if(!list.length){ container.innerHTML=''; return; }

    function currentFor(sub){
      const all = ESITopics.flat(sub);
      const cur = (getMap()[sub] && getMap()[sub].length) ? getMap()[sub] : all;
      return { all, cur };
    }
    function summary(sub){
      const {all,cur}=currentFor(sub);
      const n=cur.length;
      return n>=all.length ? 'All topics' : ('DONE('+n+')');
    }

    container.innerHTML = list.map(sub=>{
      const {all,cur}=currentFor(sub);
      const n=cur.length;
      const right = n>=all.length ? 'All topics' : (n+' selected');
      return `<div class="esi-topic-dd" data-sub="${escapeAttr(sub)}" style="position:relative;margin:0 0 6px;width:100%">
        <div class="esi-topic-dd-btn" style="width:100%;padding:12px;background:var(--card2,#0f172a);border:1.5px solid var(--border,#1e4080);border-radius:10px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;font-size:12.5px;color:var(--text,#e6eeff)">
          <span>Select Topic · ${escapeHtml(sub)}</span>
          <span style="display:flex;align-items:center;gap:8px;flex-shrink:0">
            <b style="color:var(--accent,#ffd700);font-size:11px">${right}</b>
            <span class="esi-topic-dd-arrow" style="color:var(--accent,#ffd700);font-size:10px">▾</span>
          </span>
        </div>
        <div class="esi-topic-dd-panel" style="display:none;margin-top:4px;background:var(--card2,#0f172a);border:1.5px solid var(--border,#1e4080);border-radius:10px;max-height:280px;overflow:auto;padding:8px;box-shadow:0 10px 24px rgba(0,0,0,.4);color:var(--text,#e6eeff)"></div>
      </div>`;
    }).join('');

    function paintPanel(root, sub){
      const panel = root.querySelector('.esi-topic-dd-panel');
      const all = ESITopics.flat(sub);
      const map = getMap();
      if(!Object.prototype.hasOwnProperty.call(map, sub) || map[sub]==null) map[sub] = all.slice();
      const selected = new Set(map[sub]);
      const group = ESITopics.grouped(sub);
      const recent = recentFor(sub).filter(t=>all.includes(t));
      const q = ((panel.dataset.q)||'').toLowerCase();
      const matches = (t)=> !q || t.toLowerCase().includes(q) || t.toLowerCase().startsWith(q);
      const selectedFirst = (arr)=>arr.slice().sort((a,b)=>{
        const as=selected.has(a)?0:1, bs=selected.has(b)?0:1;
        if(as!==bs) return as-bs;
        return a.localeCompare(b);
      });
      function row(t){
        const on = selected.has(t);
        return `<label class="subj-dd-item" data-t="${escapeAttr(t)}" style="display:flex;align-items:center;gap:9px;padding:9px 8px;font-size:12px;color:var(--text,#e6eeff);cursor:pointer;border-bottom:1px solid var(--border2,#1a2a4a);${on?'background:rgba(255,215,0,.12)':''}"><input type="checkbox" ${on?'checked':''} style="width:16px;height:16px;flex-shrink:0;accent-color:#ffd700"> ${escapeHtml(t)}</label>`;
      }
      let html = '';
      html += `<input class="esi-dd-search" type="search" placeholder="Search topics" value="${escapeAttr(panel.dataset.q||'')}" style="width:100%;padding:10px;border-radius:8px;border:1px solid var(--border,#1e4080);background:var(--bg,#020818);color:var(--text,#e6eeff);font-size:12px;margin-bottom:8px">`;
      html += `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap">
        <label style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;cursor:pointer"><input type="checkbox" class="esi-dd-all" ${selected.size>=all.length?'checked':''} style="width:16px;height:16px;accent-color:#ffd700"> Select All</label>
        <span style="font-size:11px;color:var(--accent,#ffd700);font-weight:700">${selected.size} / ${all.length}</span>
        <button type="button" class="esi-dd-done" style="padding:7px 12px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;background:#ffd700;border:0;color:#111">DONE(${selected.size})</button>
      </div>`;
      if(recent.length){
        html += `<div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0 4px;font-size:11px;font-weight:800;color:var(--accent,#ffd700)">Recently Selected <button type="button" class="esi-dd-clear" style="border:0;background:transparent;color:#7ec8ff;font-size:10px;font-weight:800;cursor:pointer">Clear</button></div>`;
        selectedFirst(recent).filter(matches).forEach(t=>{ html += row(t); });
      }
      ['SS1','SS2','SS3'].forEach(band=>{
        const items = (group[band]||[]).filter(t=>matches(t));
        if(!items.length) return;
        html += `<div style="margin:10px 0 4px;font-size:11px;font-weight:800;color:var(--accent,#ffd700)">${band}</div>`;
        items.forEach(t=>{ html += row(t); });
      });
      html += `<div style="display:flex;gap:8px;margin-top:10px">
        <button type="button" class="esi-dd-cancel" style="flex:1;padding:11px;border-radius:10px;font-weight:800;font-size:13px;cursor:pointer;background:transparent;border:1px solid var(--border,#1e4080);color:var(--text,#e6eeff)">Cancel</button>
        <button type="button" class="esi-dd-done" style="flex:1;padding:11px;border-radius:10px;font-weight:800;font-size:13px;cursor:pointer;background:#ffd700;border:0;color:#111">DONE(${selected.size})</button>
      </div>`;
      panel.innerHTML = html;

      panel.querySelector('.esi-dd-search').oninput = function(){
        panel.dataset.q = this.value||'';
        paintPanel(root, sub);
        const again = root.querySelector('.esi-dd-search');
        if(again){ again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
      };
      panel.querySelector('.esi-dd-all').onchange = function(){
        map[sub] = this.checked ? all.slice() : [];
        paintPanel(root, sub);
      };
      const clr = panel.querySelector('.esi-dd-clear');
      if(clr) clr.onclick = function(ev){
        ev.preventDefault(); ev.stopPropagation();
        if(!confirm('Clear recently selected topics for this subject?')) return;
        const rec = loadRecent();
        delete rec[sub];
        saveRecent(rec);
        paintPanel(root, sub);
      };
      panel.querySelectorAll('.subj-dd-item').forEach(lab=>{
        lab.onclick = function(ev){
          ev.preventDefault();
          const t = this.getAttribute('data-t');
          const set = new Set(map[sub]||[]);
          if(set.has(t)) set.delete(t); else set.add(t);
          map[sub] = Array.from(set);
          paintPanel(root, sub);
        };
      });
      panel.querySelector('.esi-dd-cancel').onclick = function(ev){
        ev.preventDefault(); ev.stopPropagation();
        panel.style.display = 'none';
        root.querySelector('.esi-topic-dd-arrow').textContent = '▾';
      };
      function commitDone(ev){
        ev.preventDefault(); ev.stopPropagation();
        let picked = (map[sub]||[]).slice();
        if(!picked.length) picked = all.slice();
        map[sub] = picked;
        remember(sub, picked);
        if(typeof openFor==='function') openFor(sub, picked);
        panel.style.display = 'none';
        root.querySelector('.esi-topic-dd-arrow').textContent = '▾';
        const b = root.querySelector('.esi-topic-dd-btn b');
        if(b) b.textContent = picked.length>=all.length ? 'All topics' : (picked.length+' selected');
      }
      panel.querySelectorAll('.esi-dd-done').forEach(btn=>{ btn.onclick = commitDone; });
    }

    container.querySelectorAll('.esi-topic-dd').forEach(root=>{
      const sub = root.getAttribute('data-sub');
      const btn = root.querySelector('.esi-topic-dd-btn');
      const panel = root.querySelector('.esi-topic-dd-panel');
      const arrow = root.querySelector('.esi-topic-dd-arrow');
      btn.onclick = function(ev){
        ev.preventDefault(); ev.stopPropagation();
        const willOpen = panel.style.display==='none' || !panel.style.display;
        container.querySelectorAll('.esi-topic-dd-panel').forEach(p=>p.style.display='none');
        container.querySelectorAll('.esi-topic-dd-arrow').forEach(a=>a.textContent='▾');
        if(willOpen){
          paintPanel(root, sub);
          panel.style.display = 'block';
          arrow.textContent = '▴';
        }
      };
    });
  }
  global.ESITopicPicker = {
    open, cancel, apply, renderButtons, recentFor, defaultAll, remember, ensureDom
  };
})(window);

/* ================================================================
   ELITE SCHOLAR INSTITUTE — singleplay.js
   All Firebase config/API keys and app logic previously inline in
   quiz1.html now live here instead — the same split already made for
   quiz.html -> multiplayer.js.
   NOTE ON API KEYS: Firebase *client* web API keys are not secret by
   design — they identify the project, they don't grant access by
   themselves. The database rules are what actually protect data (see
   firebase-rules-leaderboard.json). Moving them here is good
   organization, not a security fix by itself — real protection was,
   and remains, the rules file.
   ================================================================ */

// ===== GLOBAL DATA STORE — Firebase Realtime Database (public, shared across everyone) =====
const firebaseConfig = {
  apiKey: "AIzaSyD4JwzZUn5RFMWaj1IP5r2cNWFupaeYWV0",
  authDomain: "leadersboard-7dacc.firebaseapp.com",
  databaseURL: "https://leadersboard-7dacc-default-rtdb.firebaseio.com",
  projectId: "leadersboard-7dacc",
  storageBucket: "leadersboard-7dacc.firebasestorage.app",
  messagingSenderId: "855741214857",
  appId: "1:855741214857:web:d943c7c24d78ec581d5658"
};
// Keep the leaderboard database and auth on a named app so the shared ESI
// account layer can link the same Google identity into this project safely.
const soloApp = firebase.apps.find(app => app.name === 'esiLeaderboardAccount') ||
    firebase.initializeApp(firebaseConfig, 'esiLeaderboardAccount');
const db = soloApp.database();
const auth = soloApp.auth();
// Every leaderboard write is keyed by this uid (never by a client-invented id) so
// firebase-rules-leaderboard.json can actually verify "you may only touch your own
// entry." Anonymous sign-in is invisible to the player — no login screen, same as before.
let myUid = null;
let soloIdentityWaitStarted=false;
auth.onAuthStateChanged(user=>{
    if(user){
        myUid = user.uid;
        updateSoloHistoryAccess();
        // The authenticated UID is the durable profile key. Restore the
        // permanent username only after the central Home-page decision.
        if (!user.isAnonymous) {
            restoreLeaderboardIdentity(user).then(async()=>{
                await flushSoloScoreOutbox();
                if(lastSoloLeaderboardPayload) return ensureSoloLeaderboardIdentity(lastSoloLeaderboardPayload);
            }).catch(()=>{});
        }
        return;
    }
    myUid = null;
    // Authentication is selected once on Home. Single Player only waits for
    // the account manager's restored session; it never creates another guest.
    if(!soloIdentityWaitStarted && window.ESIAccount &&
       typeof window.ESIAccount.whenIdentityReady==='function'){
        soloIdentityWaitStarted=true;
        window.ESIAccount.whenIdentityReady().then(()=>{
            const activeUser=auth.currentUser;
            updateSoloHistoryAccess();
            if(activeUser){
                myUid=activeUser.uid;
                if(!activeUser.isAnonymous){
                    restoreLeaderboardIdentity(activeUser).then(()=>{
                        if(lastSoloLeaderboardPayload) return ensureSoloLeaderboardIdentity(lastSoloLeaderboardPayload);
                    }).catch(()=>{});
                }
            }
        }).catch(()=>{});
    }
});
const FB_CACHE='elite_fb_cache_v1_';
let fbHealthy=true;

    async function kvGet(k){
        try{
            let snap = await db.ref(k).get();
            let v = snap.exists() ? snap.val() : null;
            try{localStorage.setItem(FB_CACHE+k, JSON.stringify(v));}catch(e){}
            fbHealthy=true;
            return v;
        }catch(e){
            console.warn('[DB] read failed for "'+k+'", using local cache:', e && e.message);
            fbHealthy=false;
            try{let c=localStorage.getItem(FB_CACHE+k); return c?JSON.parse(c):null;}catch(e2){return null;}
        }
    }
    async function kvSet(k,v){
        try{
            await db.ref(k).set(v);
            try{localStorage.setItem(FB_CACHE+k, JSON.stringify(v));}catch(e){}
            fbHealthy=true;
            return true;
        }catch(e){
            console.warn('[DB] write failed for "'+k+'":', e && e.message);
            fbHealthy=false;
            try{localStorage.setItem(FB_CACHE+k, JSON.stringify(v));}catch(e2){}
            return false;
        }
    }
    async function kvDel(k){
        try{
            await db.ref(k).remove();
            try{localStorage.removeItem(FB_CACHE+k);}catch(e){}
            return true;
        }catch(e){
            console.warn('[DB] delete failed for "'+k+'":', e && e.message);
            return false;
        }
    }

    // ===== QUESTION BANK Firebase — a SEPARATE project from the leaderboard above.
    // `db` (leaderboard project) never stores questions. `qbDb` (this project) never
    // stores leaderboard/user data. They are two independent Firebase apps on purpose.
    const qbConfig = {
      apiKey: "AIzaSyCEk7uQ48p4roHr0UCtiLrkOiRDDNjOlNo",
      authDomain: "elitequestionbank-d6b6d.firebaseapp.com",
      databaseURL: "https://elitequestionbank-d6b6d-default-rtdb.firebaseio.com/",
      projectId: "elitequestionbank-d6b6d",
      storageBucket: "elitequestionbank-d6b6d.firebasestorage.app",
      messagingSenderId: "1095669206258",
      appId: "1:1095669206258:web:bf3c00ccc812175f98546b"
    };
    const qbApp = firebase.initializeApp(qbConfig, "questionBank");
    const qbDb = qbApp.database();

    // Reads every stored question for one Subject -> Thinking Depth -> Difficulty
    // combo. Always resolves to an object ({} on any failure) so the caller can
    // simply fall through to Puter generation instead of needing its own try/catch.
    async function qbGetBank(subject, subMode, diff){
        let path = `elite_subject_database/${subject}/${subMode}/${diff}/question_bank`;
        let merged = {};
        try{
            let snap = await withSoloTimeout(qbDb.ref(path).get(),10000,'Question-bank read');
            if(snap.exists()) merged = snap.val()||{};
        }catch(e){
            console.warn('[QuestionBank] read failed for "'+path+'":', e && e.message);
        }
        try{
            if(window.ESITopics && !ESITopics.isAllSelected(subject, selTopics[subject])){
                const picks = topicsFor(subject).slice(0, 40);
                for(const topic of picks){
                    let tPath = `elite_subject_database/${subject}/${subMode}/${diff}/topic/${ESITopics.sanitizeKey(topic)}/question_bank`;
                    let ts = await withSoloTimeout(qbDb.ref(tPath).get(),7000,'Topic question-bank read');
                    if(ts.exists()) Object.assign(merged, ts.val()||{});
                }
            }
        }catch(e){}
        return merged;
    }

    // SPAK reads only a small random window from the shared bank. It never
    // downloads the entire bank just to prepare a short timed session.
    async function qbGetBankSample(subject, subMode, diff, limit=30){
        const rootPath=`elite_subject_database/${subject}/${subMode}/${diff}/question_bank`;
        const merged={};
        const readWindow=async(path,count)=>{
            try{
                const randomStart=Math.floor(Math.random()*0xffffffff).toString(16).padStart(8,'0');
                let snap=await withSoloTimeout(qbDb.ref(path).orderByKey().startAt(randomStart).limitToFirst(count).get(),7000,'SPAK question sample');
                if(!snap.exists())snap=await withSoloTimeout(qbDb.ref(path).orderByKey().limitToLast(count).get(),7000,'SPAK question sample fallback');
                if(snap.exists())Object.assign(merged,snap.val()||{});
            }catch(_){}
        };
        const reads=[readWindow(rootPath,limit)];
        if(window.ESITopics&&!ESITopics.isAllSelected(subject,selTopics[subject])){
            const topics=topicsFor(subject).slice();
            for(let i=topics.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[topics[i],topics[j]]=[topics[j],topics[i]];}
            const selectedTopics=topics.slice(0,Math.min(6,topics.length));
            const perTopic=Math.max(4,Math.ceil(limit/Math.max(1,selectedTopics.length)));
            selectedTopics.forEach(topic=>{
                const path=`elite_subject_database/${subject}/${subMode}/${diff}/topic/${ESITopics.sanitizeKey(topic)}/question_bank`;
                reads.push(readWindow(path,perTopic));
            });
        }
        await Promise.all(reads);
        return merged;
    }

    // Writes newly Puter-generated questions back under their hash key so the shared
    // pool grows for every future user of this subject/depth/difficulty combo. Keyed
    // by hash (never a plain array) so two people saving at the same moment can never
    // clobber each other's questions. Deliberately fire-and-forget: a failed save must
    // never stop the person currently playing from getting their quiz.
    function qbSaveVerifiedQuestions(subject, subMode, diff, questions){
        if(!questions || !questions.length) return;
        // The final quiz publication gate already audited these exact items.
        // Saving them must not launch a second AI audit in parallel with quiz generation.
        let path = `elite_subject_database/${subject}/${subMode}/${diff}/question_bank`;
        let updates = {};
        questions.forEach(q=>{
            if(!q || !q.q || !Array.isArray(q.options)) return;
            updates[hashQ(q.q)] = {subject:subject, topic:q.topic||'', q:q.q, options:q.options, answer:q.answer, explanation:q.explanation, esiKind:q.esiKind, esiDepth:q.esiDepth};
        });
        if(!Object.keys(updates).length) return;
        qbDb.ref(path).update(updates).catch(e=>console.warn('[QuestionBank] verified save failed for "'+path+'":', e && e.message));
        questions.forEach(q=>{
            if(!q || !q.q || !q.topic || !window.ESITopics) return;
            let tPath = `elite_subject_database/${subject}/${subMode}/${diff}/topic/${ESITopics.sanitizeKey(q.topic)}/question_bank`;
            let one = {};
            one[hashQ(q.q)] = {subject:subject, topic:q.topic, q:q.q, options:q.options, answer:q.answer, explanation:q.explanation, esiKind:q.esiKind, esiDepth:q.esiDepth};
            qbDb.ref(tPath).update(one).catch(()=>{});
        });
    }
// ===== CORE HELPERS =====
const $=id=>document.getElementById(id);
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&(e.key==='c'||e.key==='x'||e.key==='u'))e.preventDefault();});

const ALL=["Mathematics","English","Physics","Chemistry","Biology","Economics","Government","Literature","Commerce","Accounting","Geography","CRS","History","Civic Education","Further Maths","Agric Science","Computer Studies","Marketing"];
let sel=new Set(), Q=[], i=0, ans=[], flg=new Set(), sc=0, t=null, left=0, mode='spak', subMode='standard', timedOut=new Set();
let selTopics={};
function topicsFor(subject){
    if(window.ESITopics) return ESITopics.normalizeList(subject, selTopics[subject]);
    return (TOPICS[subject]||[]).slice();
}
function ensureSubjectTopics(subject){
    if(!selTopics[subject] || !selTopics[subject].length){
        selTopics[subject] = window.ESITopics ? ESITopics.flat(subject) : (TOPICS[subject]||[]).slice();
    }
}
function dropSubjectTopics(subject){ delete selTopics[subject]; }
function packedSelTopics(){
    const out={};
    sel.forEach(s=>{ out[s]=topicsFor(s); });
    return out;
}
function renderTopicButtons(){
    if(!window.ESITopicPicker) return;
    let wrap=document.getElementById('topicPickWrap');
    if(!wrap){
        const mini=document.getElementById('mini');
        if(!mini || !mini.parentNode) return;
        wrap=document.createElement('div');
        wrap.id='topicPickWrap';
        wrap.className='esi-topic-stack';
        mini.parentNode.insertBefore(wrap, mini.nextSibling);
    }
    ESITopicPicker.renderButtons(wrap, [...sel], ()=>selTopics, function(sub, picked){
        ensureSubjectTopics(sub);
        if(picked){ selTopics[sub]=picked.slice(); topicRotation[sub]=null; }
    });
}
let sessionSpeedLogs=[];
// Preserve the exact timer settings used by the active attempt for resume and redo.
let sessionPerVal=30;
let sessionTotVal=15;
let sessionSpakVal=40;
let reviewMode=false;
let IS_REDO=false;
let IS_ENDING=false;
let curDiff='Hard';         // difficulty picked for the CURRENT session — set in gen(), read by end()/Share Result
let lastSoloResult=null;    // snapshot taken by end() for the Share Result card
let lastSoloLeaderboardPayload=null;
let pendingSoloLeaderboardResult=null;
let pendingSoloResultReveal=false;
let lastSyncedSoloAttemptId=null;
let soloLeaderboardTask=null;
const LB_PATH='leaderboard';         // leaderboard/{month}/{uid} — one entry per verified uid, see firebase-rules-leaderboard.json
const LB_NAMES='leaderboard_names';  // leaderboard_names/{name} -> {uid,name} — global display-name reservation
const LB_USER='elite_lb_user_v55';
const STORE_KEY='elite_store_v56';
const FLAG_KEY='elite_flagged_v55';
const SEEN_KEY='elite_seen_qs_v55'; // Legacy generated-question history; no longer used for uniqueness.
const ANSWERED_KEY='esi_answered_question_ids_v1';
const QS_KEY_PREFIX='elite_qs_history_v56_';
const CACHE_PREFIX='elite_q_cache_style_v2_';
const ACTIVE_KEY='elite_active_session_v56';

function curMonth(){return new Date().toISOString().slice(0,7)}
function prevMonth(){let d=new Date();d.setMonth(d.getMonth()-1);return d.toISOString().slice(0,7)}
const getStore=()=>{try{return JSON.parse(localStorage.getItem(STORE_KEY)||'{"spak":[],"speed":[],"cbt":[],"read":[]}')}catch{return{spak:[],speed:[],cbt:[],read:[]}}};
const saveStore=s=>localStorage.setItem(STORE_KEY,JSON.stringify(s));
const getFlagged=()=>{try{let v=localStorage.getItem(FLAG_KEY);if(!v)return[];let p=JSON.parse(v);return Array.isArray(p)?p:[]}catch(e){localStorage.removeItem(FLAG_KEY);return[]}};
const saveFlagged=a=>{try{localStorage.setItem(FLAG_KEY,JSON.stringify(a))}catch(e){}};
const answeredStorageKey=()=>window.ESIAccount&&typeof window.ESIAccount.getAnsweredQuestionStorageKey==='function'?window.ESIAccount.getAnsweredQuestionStorageKey():ANSWERED_KEY;
const getAnsweredQuestionIds=()=>{try{const v=JSON.parse(localStorage.getItem(answeredStorageKey())||'[]');return new Set(Array.isArray(v)?v:[])}catch{return new Set()}};
const saveAnsweredQuestionIds=set=>localStorage.setItem(answeredStorageKey(),JSON.stringify([...set]));
// Two independent 32-bit FNV-style lanes provide a stable 64-bit question fingerprint.
// Normalize whitespace/case so harmless formatting differences do not create a new identity.
const hashQ=s=>{const v=String(s||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/gi,' ').replace(/\s+/g,' ').trim().toLowerCase();let a=0x811c9dc5,b=0x9e3779b9;for(let i=0;i<v.length;i++){const ch=v.charCodeAt(i);a=Math.imul(a^ch,0x01000193);b=Math.imul(b^((ch+i)&65535),0x85ebca6b);}return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')};
// Backfill the new Gmail-wide ledger from retained completed quiz history.
// Only questions with a recorded user answer are migrated; merely generated
// or skipped questions are deliberately not marked as answered.
const migrateAnsweredQuestionHistory=()=>{
    const ids=getAnsweredQuestionIds();
    const add=(q,answered)=>{if(answered!==null&&answered!==undefined&&q&&q.q)ids.add(hashQ(q.q));};
    ['spak','speed','cbt','read'].forEach(modeName=>{
        try{
            const history=JSON.parse(localStorage.getItem(QS_KEY_PREFIX+modeName)||'[]');
            if(!Array.isArray(history))return;
            history.forEach(record=>{
                if(!record||!Array.isArray(record.qs)||!Array.isArray(record.userAns))return;
                record.qs.forEach((q,index)=>add(q,record.userAns[index]));
            });
        }catch(error){console.warn('[QuestionUniqueness] legacy history migration skipped:',error&&error.message);}
    });
    try{
        const active=JSON.parse(localStorage.getItem(ACTIVE_KEY)||'null');
        if(active&&Array.isArray(active.Q)&&Array.isArray(active.ans))active.Q.forEach((q,index)=>add(q,active.ans[index]));
    }catch(_){}
    saveAnsweredQuestionIds(ids);
    return ids;
};
let seenHashes=getAnsweredQuestionIds();
let answeredSyncPromise=Promise.resolve();
const toast=m=>{let e=$('toast');if(!e)return;e.textContent=m;e.style.display='block';clearTimeout(e._t);e._t=setTimeout(()=>e.style.display='none',2400)};

// Proper uniform shuffle (Fisher-Yates) applied to every question's options so the
// correct answer lands at a genuinely random index (0-3) instead of clustering at
// index 0 the way a naive AI response or a .sort(Math.random()) shuffle tends to.
// Explanations are built as "The correct answer is <copied option text> because <reason>".
// The lead-in phrase itself stays capitalized (it opens the sentence), but whatever follows
// it is mid-sentence, so its first letter is forced lowercase instead of staying capitalized
// the way a copied option (which is its own standalone sentence) naturally starts.
function normalizeExplanationCasing(q){
    if(!q||!Array.isArray(q.options)||typeof q.answer!=='number') return q;
    let raw=String(q.explanation||'').trim();
    let parts=raw.split(/\bbecause\b/i);
    let justification=(parts.length>1?parts.slice(1).join('because'):raw).trim();
    justification=justification.replace(/^[,.:;\s]+/,'');
    let previous='';
    while(justification && justification!==previous){
      previous=justification;
      justification=justification.replace(/^the\s+correct\s+answer\s+is\s+.+?,\s*because\s*/i,'').trim();
      justification=justification.replace(/^(?:because\s*)+/i,'').trim();
      justification=justification.replace(/^[,.:;\s]+/,'');
    }
    const selectedOption=String(q.options[q.answer]||'').trim().replace(/[.!?]+$/,'');
    const repeatedLead=('the correct answer is '+selectedOption).toLowerCase();
    if(selectedOption && justification.toLowerCase().startsWith(repeatedLead)){
      justification=justification.slice(repeatedLead.length).replace(/^[.!?,:;\s]+/,'').trim();
    }
    if(justification.length<10) justification='this matches the correct principle for this question.';
    let opt=selectedOption.replace(/^([A-Z])/m, m=>m.toLowerCase());
    q.explanation=`The correct answer is ${opt}, because ${justification}`;
    return q;
}

function shuffleOptionsFisherYates(q){
    if(!q||!Array.isArray(q.options)||q.options.length<2)return q;
    let correctText=q.options[q.answer];
    let arr=q.options.slice();
    for(let k=arr.length-1;k>0;k--){
        let j=Math.floor(Math.random()*(k+1));
        [arr[k],arr[j]]=[arr[j],arr[k]];
    }
    q.options=arr;
    let newIdx=q.options.indexOf(correctText);
    q.answer=newIdx!==-1?newIdx:0;
    return q;
}

// ===== SHARED SITE-WIDE THEME =====
// The homepage owns the appearance preference. Every ESI page reads and writes
// the same controller so a saved light choice is never reset by this page.
function openS(){let th=window.ESITheme?window.ESITheme.get():(document.documentElement.getAttribute('data-theme')||'dark');let s=$('themeSel');if(s)s.value=th;$('set').style.display='grid'}
function closeS(){$('set').style.display='none'}
function changeTheme(v){if(window.ESITheme&&typeof window.ESITheme.set==='function'){window.ESITheme.set(v);return;}document.documentElement.setAttribute('data-theme',v==='light'?'light':'dark');}
(function(){let th=window.ESITheme?window.ESITheme.get():(document.documentElement.getAttribute('data-theme')||'dark');document.documentElement.setAttribute('data-theme',th==='light'?'light':'dark')})();

// ===== CALC =====
function toggleCalc(){let c=$('calc');c.style.display=c.style.display==='block'?'none':'block'}
function hideCalc(){$('calc').style.display='none'}

// ===== MODE =====
function setMode(m){
  if(!['spak','speed','cbt','read'].includes(m))m='spak';mode=m;
  document.querySelectorAll('.mode-card').forEach(c=>{c.classList.remove('on');c.setAttribute('aria-pressed','false');});
  const active=$('m_'+m);if(active){active.classList.add('on');active.setAttribute('aria-pressed','true');}
  $('spakBox').style.display=m==='spak'?'block':'none';
  $('perBox').style.display=m==='speed'?'block':'none';
  $('totBox').style.display=m==='cbt'?'block':'none';
  const questionCountField=$('qcount');
  if(questionCountField&&questionCountField.parentElement){
    const hideCount=m==='spak';
    questionCountField.parentElement.style.display=hideCount?'none':'';
    questionCountField.disabled=hideCount;
  }
}
function setSubMode(sm){
    if(!['standard','conceptual','numeric','exhaustive'].includes(sm))sm='standard';
    subMode=sm;
    document.querySelectorAll('.submode-chip').forEach(c=>{
        const active=c.dataset.style===sm;
        c.classList.toggle('active',active);
        c.setAttribute('aria-pressed',active?'true':'false');
    });
    const setupLabel=document.querySelector('#submodeWrapper [data-style="'+sm+'"]');
    if(setupLabel)setupLabel.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});
}
function infoMode(m){
 const d={spak:'Answer as many questions as possible. Your session ends when the timer runs out.',speed:'Each question has its own timer. When time runs out, the next question opens.',cbt:'Take a timed exam. Move between questions and submit when you are ready.',read:'Answer at your own pace and read the explanations as you go.'};
 $('infoT').textContent=m.toUpperCase()+' MODE';$('infoB').textContent=d[m]||'';$('info').style.display='grid';
}
// ===== SUBJECT DRAWER =====
function openDrawer(){renderDrawerItems('');$('drawer').style.display='flex'}
function closeDrawer(){$('drawer').style.display='none';upd()}
function renderDrawerItems(f){
    let c=$('subList');if(!c)return;c.innerHTML='';
    ALL.filter(s=>s.toLowerCase().includes((f||'').toLowerCase())).forEach(s=>{
        let d=document.createElement('div');
        d.style.cssText='display:flex;justify-content:space-between;align-items:center;padding:10px 8px;border-bottom:1px solid var(--border2);font-size:11px;cursor:pointer;color:var(--text)';
        if(sel.has(s))d.style.background='var(--card)';
        let check=sel.has(s)?'✓':'+';
        d.textContent=s+' '+check;
        d.onclick=()=>{
            if(sel.has(s)){ sel.delete(s); dropSubjectTopics(s); }
            else { sel.add(s); ensureSubjectTopics(s); }
            renderDrawerItems($('searchSub').value);updMini();
        };
        c.appendChild(d);
    });
    $('count').textContent=sel.size;
}
function filterSubs(){renderDrawerItems($('searchSub').value)}
function updMini(){
    let m=$('mini');if(!m)return;m.innerHTML='';
    sel.forEach(s=>{
        let b=document.createElement('span');b.className='chip-mini';b.textContent=s+' ';
        let ic=document.createElement('i');ic.textContent='×';ic.style.cssText='color:var(--flag);cursor:pointer;margin-left:6px;font-weight:900';
        ic.onclick=(e)=>{e.stopPropagation();sel.delete(s);dropSubjectTopics(s);updMini();upd();};
        b.appendChild(ic);m.appendChild(b);
    });
    $('count').textContent=sel.size;
    renderTopicButtons();
}
function upd(){$('selTxt').textContent=sel.size?[...sel].slice(0,2).join(', ')+(sel.size>2?` +${sel.size-2}`:''):'Choose Subject';}

// ===== NETWORK =====
function netCheck(){
    let on=navigator.onLine;
    let el=$('net');
    if(el){el.style.background=on?'var(--success)':'var(--error)';}
    let badge=$('rtBadge');
    if(badge){badge.textContent=on?'CONNECTED':'DISCONNECTED';}
}
window.addEventListener('online',netCheck);window.addEventListener('offline',netCheck);netCheck();

function cacheKeyFor(subs,diff,count,sm){return CACHE_PREFIX+[...subs].sort().join('|')+'_'+diff+'_'+count+'_'+sm;}
function withSoloTimeout(promise,ms,label){let timer;return Promise.race([Promise.resolve(promise),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(label+' timed out.')),ms);})]).finally(()=>clearTimeout(timer));}

// ===== SESSION PERSISTENCE =====
function saveActiveSession(){
    try{
        let payload={mode,left,i,Q,ans:ans,flg:[...flg],timedOut:[...timedOut],sessionSpeedLogs,quizStart:window.quizStart,expiresAt:Date.now()+(left*1000)+5000,spakVal:sessionSpakVal,perVal:sessionPerVal,totVal:sessionTotVal,qcountVal:Q.length};
        localStorage.setItem(ACTIVE_KEY,JSON.stringify(payload));
    }catch(e){}
}
function clearActiveSession(){localStorage.removeItem(ACTIVE_KEY);}
// A single authoritative gate keeps History & Performance outside every live
// examination and read-only review state, including resumed and retake sessions.
// Single Player history is stored under the central ESI account UID. Its
// access gate must therefore read the central account, not the separate
// leaderboard-project Auth session (which may fail to link for legacy users).
function isESIPermanentAccount(){
    const accountAuth=window.ESIAccount&&typeof window.ESIAccount.getAuth==='function'
        ? window.ESIAccount.getAuth() : null;
    const accountUser=accountAuth&&accountAuth.currentUser;
    return !!(accountUser&&!accountUser.isAnonymous);
}
// Keep leaderboard authentication independent: its score rows still use the
// Single Player project's own UID and must not be inferred from central sign-in.
function isSoloSignedIn(){return isESIPermanentAccount();}
function isSoloAnonymousAccount(){return !!(auth.currentUser&&auth.currentUser.isAnonymous&&sessionStorage.getItem('esi_guest_visit_active_v1')==='1'&&localStorage.getItem('esi_offline_guest_mode_v1')!=='1');}
function isSoloTemporaryGuest(){return localStorage.getItem('esi_offline_guest_mode_v1')==='1';}
function canUseSoloHistory(){return isESIPermanentAccount()||isSoloAnonymousAccount()||isSoloTemporaryGuest();}
function updateSoloHistoryAccess(){
    const allowed=canUseSoloHistory();
    const panel=document.getElementById('historyWrap');
    ['historyToggleSetup','historyToggleResult'].forEach(id=>{
        const button=document.getElementById(id);
        if(!button)return;
        button.hidden=!allowed||document.body.classList.contains('esi-solo-quiz-active');
        if(!allowed)button.setAttribute('aria-hidden','true');
        else button.removeAttribute('aria-hidden');
    });
    if(!allowed&&panel){
        panel.hidden=true;
        panel.style.setProperty('display','none','important');
        panel.setAttribute('aria-hidden','true');
    }
}
function setSoloActiveQuizState(active){
    const body=document.body;
    if(!body)return;
    body.classList.toggle('esi-solo-quiz-active',!!active);
    const panel=document.getElementById('historyWrap');
    if(active&&panel){panel.hidden=true;panel.style.setProperty('display','none','important');panel.setAttribute('aria-hidden','true');}
    updateSoloHistoryAccess();
}
(function installSoloHistoryIsolation(){
    if(document.getElementById('esiSoloHistoryIsolation'))return;
    const style=document.createElement('style');style.id='esiSoloHistoryIsolation';
    style.textContent='body.esi-solo-quiz-active #historyWrap,body.esi-solo-quiz-active #historyToggleSetup,body.esi-solo-quiz-active #historyToggleResult{display:none!important;visibility:hidden!important;pointer-events:none!important}';
    (document.head||document.documentElement).appendChild(style);
})();
function isSoloQuizActive(){
    const quiz=document.getElementById('quiz');
    return !!(document.body.classList.contains('esi-solo-quiz-active')||(quiz&&getComputedStyle(quiz).display!=='none'));
}
// History and performance are a separate review area, never part of the live CBT screen.
function toggleHistoryPanel(){
    if(!canUseSoloHistory()){toast('Continue as a guest or sign in to view History & Performance.');return;}
    if(isSoloQuizActive()){
      toast('History is available after you leave the examination screen.');
      return;
    }
    const panel=$('historyWrap');if(!panel)return;
    const opening=panel.hidden || panel.style.display==='none' || getComputedStyle(panel).display==='none';
    panel.hidden=!opening;
    panel.style.display=opening?'block':'none';
    panel.setAttribute('aria-hidden',opening?'false':'true');
    ['historyToggleSetup','historyToggleResult'].forEach(id=>{
      const button=$(id);
      if(button){
        button.textContent=opening?'✕ CLOSE HISTORY & PERFORMANCE':'📊 VIEW HISTORY & PERFORMANCE';
        button.setAttribute('aria-expanded',opening?'true':'false');
      }
    });
    if(opening){
      // Build full question-by-question history only when requested. Rendering
      // every saved review record during initial/result loading can block mobile UI.
      renderHistory();
      panel.scrollIntoView({behavior:'smooth',block:'start'});
      requestAnimationFrame(()=>panel.scrollIntoView({behavior:'smooth',block:'nearest'}));
    }
}
function tryResumeSession(){
    try{
        let raw=localStorage.getItem(ACTIVE_KEY);if(!raw)return false;
        let s=JSON.parse(raw);if(!s||!s.Q||!s.Q.length)return false;
        if(s.mode!=='read' && Date.now()>s.expiresAt){
            Q=s.Q;ans=s.ans||new Array(Q.length).fill(null);sessionSpeedLogs=s.sessionSpeedLogs||new Array(Q.length).fill(0);
            let total=Q.length;let correct=ans.filter((a,k)=>a===Q[k]?.answer).length;let perc=Math.round(correct/total*100);
            let totalSpent=sessionSpeedLogs.reduce((a,b)=>a+b,0)||Math.floor((Date.now()-s.quizStart)/1000);
            let avgSec=total>0?Math.round(totalSpent/total):0;
            if(avgSec<1)avgSec=1;
            updateGlobalLB(perc,avgSec,total,true);clearActiveSession();toast('Previous session auto-submitted');return false;
        }
        if(!confirm('Resume previous quiz?'+(s.mode==='read'?'':' Timer kept running.'))){clearActiveSession();return false;}
        setSoloActiveQuizState(true);mode=s.mode;Q=s.Q;ans=s.ans||new Array(s.Q.length).fill(null);flg=new Set(s.flg||[]);timedOut=new Set(s.timedOut||[]);sessionSpeedLogs=s.sessionSpeedLogs||new Array(s.Q.length).fill(0);sessionSpakVal=Math.max(1,Math.min(90,parseInt(s.spakVal)||40));sessionPerVal=Math.max(1,Math.min(60,parseInt(s.perVal)||30));sessionTotVal=Math.max(1,Math.min(120,parseInt(s.totVal)||15));i=Math.max(0,Math.min(Number(s.i)||0,s.Q.length-1));left=s.left;window.quizStart=s.quizStart||Date.now();IS_REDO=false;IS_ENDING=false;
        let historyWrap=document.getElementById('historyWrap');if(historyWrap)historyWrap.style.display='none';
        $('setup').style.display='none';$('res').style.display='none';$('quiz').style.display='block';$('spakSec').value=String(sessionSpakVal);$('per').value=String(sessionPerVal);$('tot').value=String(sessionTotVal);
        setMode(mode);buildPal();draw();if(mode!=='read')startTimer();return true;
    }catch(e){clearActiveSession();return false;}
}
window.addEventListener('load',()=>{setTimeout(()=>{if(!tryResumeSession()){renderFlag();}},300)});

// ===== TOPIC DATABASE =====
const TOPICS = {
"Mathematics":["Calculus - Differentiation & Integration & Calculations","Probability & Permutation/Combination & Calculations","Logarithms, Surds & Indices & Calculations","Circle Theorem & Geometry & Calculations","Trigonometry Sine/Cosine Rule & Calculations","Sequence & Series AP/GP & Calculations","Vectors & Matrices & Calculations","Inequalities & Linear Programming & Calculations","Polynomials & Remainder Theorem & Calculations","Complex Numbers & Calculations","Mensuration Cones/Spheres & Calculations","Word Problems Commercial Maths & Calculations","Modulus & Absolute Value & Calculations","Binomial Expansion & Calculations","Number Bases & Logarithms & Calculations","Algebraic Fractions & Variation & Calculations","Simultaneous Equations & Quadratics & Calculations","Sets Venn Diagrams & Logic","Statistics Mean Median Mode & Calculations","Graphs of Linear & Quadratic Functions & Calculations","Coordinate Geometry Straight Lines & Calculations","Application of Calculus Maxima/Minima & Calculations","Integration Area & Volume & Calculations","Differential Equations & Calculations","Rates of Change & Motion & Calculations","Standard Deviation & Probability Distributions & Calculations","Mathematical Modeling & Real Life Problems & Calculations","Matrices Determinants & Inverse & Calculations","Identity Elements & Binary Operations","Surd Rationalization & Applications & Calculations","Bearings & Trigonometric Applications & Calculations","Linear & Quadratic Programming & Calculations","Set Theory Cardinality","Probability Tree Diagrams & Calculations","Arithmetic & Geometric Mean & Calculations","Approximation & Significant Figures & Calculations","Ratio Proportion & Rates & Calculations","Construction & Loci & Calculations","Transformation Geometry & Calculations","Compound Interest & Annuities & Calculations","Partial Fractions & Calculations","Functions Domain Range Inverse & Calculations","Trigonometric Identities & Equations & Calculations","Differentiation Chain Product Quotient & Calculations","Integration Substitution & Parts & Calculations","Kinematics Motion & Calculations","Statics & Dynamics & Calculations","Work Energy Power & Calculations","Impulse Momentum & Calculations","Simple Harmonic Motion & Calculations and theory","Quadratic Roots Discriminant & Calculations","Exponential Equations & Calculations","Vectors Dot Cross Product & Calculations","Conditional Probability Bayes & Calculations","Circular Permutation & Calculations","Binomial Distribution & Calculations","Normal Distribution & Calculations","Correlation Regression & Calculations","Hypothesis Testing & Calculations","Truth Tables Logic","Number Theory Modulo & Calculations","Rational Functions Asymptotes & Calculations","Parametric Equations & Calculations","Loci Complex Plane & Calculations","Summation Series & Calculations","Financial Maths Depreciation & Calculations","Longitude Latitude & Calculations","Conic Sections & Calculations","Game Theory","Surds Conjugates & Calculations","Polynomial Graphs & Calculations","Vector Geometry & Calculations","Probability Distributions & Calculations","Integration Applications & Calculations","Mechanics Friction & Calculations","Elastic Collisions & Calculations","Matrix Transformation & Calculations","Venn Diagram Probability & Calculations","Limits Continuity & Calculations","Curve Sketching & Calculations"],
"English":["Concord & Subject-Verb Agreement hardest","Idioms & Phrasal Verbs hardest","Figures of Speech Hardest","Comprehension Inference","vowel and consonant sound very hard","commonly misspelt hard words","Synonyms & Antonyms Confusable","Oral Stress & Intonation very hard","Clauses & Phrases","Question Tags & Inversion","Registers Legal/Medical/Tech","Vocabulary Sentence Interpretation hardest","Subjunctive Mood & Conditionals","Punctuation & Capitalization Traps","Tricky spelling of Double Letters","Summary Topic Sentence","Near Synonyms","Parts of Speech Identification","Tenses & Aspect Sequence","Active & Passive Voice","Direct & Indirect Speech","Prepositions & Appropriate Usage","Articles & Determiners","Word Classes & Functions","Sentence Types Simple/Compound/Complex","Antonyms in Context","Collocations & Fixed Expressions","Oral Consonant Clusters","Oral Vowel Contrasts","Emphatic Stress & Schwa Sounds","Comprehension Central Idea","Comprehension Lexical Items","Lexis in Context Difficult Words","Comparatives & Superlatives","Degrees of Comparison","Tag Questions & Short Answers","Modal Auxiliaries & Usage","Gerund & Infinitive Usage","Conjunctions & Connectives","Plural Forms & Irregular Nouns","Verb Forms & Concord Traps","Word Formation Prefix/Suffix","Contextual Antonyms in Passage","Report Writing Formal/Informal","Letter Writing Formats","Essay Structure & Coherence","Debate & Argumentative Writing","News Report Analysis","Formal vs Informal Register","Editing & Proofreading Skills","Homophones & Homonyms","Loan Words & Borrowed Terms","Speech Writing Techniques","Ellipsis & Substitution","Cleft Sentences & Inversion","Nominalization & Transformation","Dangling Modifiers & Ambiguity","Parallelism & Faulty Construction","Discourse Markers & Cohesion","Pragmatics Implicature & Inference","Stylistics & Literary Devices","Cohesive Devices & Linking","Reference & Anaphora","Lexical Relations Hyponymy Meronymy","Semantic Change & Polysemy","Phonetics IPA Transcription","Diphthongs & Triphthongs","Syllable Stress Patterns","Sentence Stress & Rhythm","Intonation Functions","Contractions & Weak Forms","Minimal Pairs & Confusable Sounds","Dictation & Listening Traps","Vocabulary Spelling Traps","Word Stress Shift","Sentence Completion Hardest","Cloze Test Advanced","Paraphrasing & Synonym Replacement","Logical Connectors Hardest","Proverbs & Idiomatic Meanings","Register Conversion Formality","Jargon & Specialized Vocabulary","Euphemism & Dysphemism","Tautology & Redundancy","Pleonasm & Circumlocution","Oxymoron Paradox & Irony"],
"Physics":["Vectors & Equilibrium & Calculations","Electric Field & Capacitors & Calculations","Radioactivity & Nuclear Physics & Calculations","SHM Simple Harmonic Motion & Calculations","Heat Gas Laws & Thermodynamics & Calculations","Current Electricity Bridge Circuits & Calculations","Electromagnetism & Magnetic Field & Calculations","Gravitation & Escape Velocity & Calculations","Momentum Collisions & Calculations","Optics Lenses & Mirrors & Calculations","Fluids Pressure & Viscosity & Calculations","Modern Physics Photoelectric","Dimensions & Units & Calculations","Projectiles & Circular Motion & Calculations","Waves Sound & Light Calculations","Work Energy & Power & Calculations","Friction & Inclined Planes & Calculations","Newton's Laws & Applications & Calculations","Rotational Motion & Torque & Calculations","Elasticity & Hooke's Law & Calculations","Electrostatics Coulomb's Law & Calculations","Kirchhoff's Laws & Networks & Calculations","EMF & Internal Resistance & Calculations","AC Circuits & Resonance & Calculations","Transformers & Induction & Calculations","Magnetic Flux & Faraday's Law & Calculations","Wave Properties & Interference","Diffraction & Polarization","Atomic Spectra & Energy Levels","Nuclear Fission & Fusion","Binding Energy & Mass Defect & Calculations","Semiconductors & Diodes","Satellites & Orbital Motion & Calculations","Mechanical Advantage Machines & Calculations","Surface Tension & Capillarity & Calculations","Thermal Expansion & Calorimetry & Calculations","Kinetic Theory of Gases & Calculations","Doppler Effect & Resonance & Calculations","Total Internal Reflection & Calculations","Measurement Errors & Experiments & Calculations","Density & Relative Density & Calculations","Simple Machines & Efficiency & Calculations","Rectilinear Motion & Graphs & Calculations","Reflection & Refraction at Plane Surfaces & Calculations","Electric Field Lines & Equipotential","Bernoulli's Principle & Calculations","Van der Graaff Generator","Cathode Ray Oscilloscope","Photocells & Photodiodes","Logic Gates in Physics","Nuclear Reactors & Safety","Simple Pendulum Experiments & Calculations","Young's Modulus & Stress-Strain & Calculations","Interference of Sound Waves & Calculations","Communication Systems & Signals","Lagrangian Mechanics Conceptual","Quantum Tunneling Hardest","Relativistic Velocity & Mass Variation & Calculations","Lenz's Law & Eddy Currents Hardest & Calculations","Wheatstone Bridge Unbalanced Hard & Calculations","Metre Bridge & Potentiometer Traps & Calculations","Combined Lens System Power & Calculations","Prism Minimum Deviation Hardest & Calculations","Heat capacity, specific heat capacity,heat and specific heat capacity of vaporization/combustion/neutralization/ionization calculation and differences","Apparent Depth & Real Depth Traps & Calculations","Critical Damping & Resonance Curve & Calculations","Moment of Inertia Parallel Perpendicular Axis & Calculations","Escape Velocity vs Orbital Velocity Problems & Calculations","Gravitational Potential Hard Integrals & Calculations","Equilibrium of Three Coplanar Forces Hard & Calculations","Collision Oblique & Coefficient Restitution & Calculations","Ballistic Pendulum Hardest & Calculations","Viscosity Terminal Velocity Stokes & Calculations","Thermodynamics Carnot Cycle Efficiency Hard & Calculations","Entropy & Second Law Hardest","Van der Waals Equation Real Gas & Calculations","Waves Stationary Beats Hard Calculations","Doppler Effect Moving Observer Source & Calculations","Photoelectric Stopping Potential Graphs & Calculations","De Broglie Wavelength & Uncertainty & Calculations","Nuclear Binding Energy Curve Traps & Calculations","Semiconductor Zener Diode Regulation","Transistor Amplifier Hardest & Calculations","Logic Gates NAND NOR Universal Hard","AC Power Factor Wattless Current & Calculations","Mutual Inductance Coupled Coils & Calculations","Hysteresis Loop Hardest","X-Rays Moseley's Law Hard & Calculations","Compton Scattering Derivation Trap & Calculations"],
"Chemistry":["Organic chemistry","True and false solutions","Examples, characterics and definition of crystalloids, colloids, suspension","Emperical and molecular formula","Percentage composition of elements in a molecule","Calculations on relative abundance and relative atomic mass","Types of salts","Examples of efflorescent, deliquescent, hydroscopic salts","separation techniques","Metals and their extraction","Allotropes,isotopes,isotones and isobars of elements and examples","Periodic table and periodic trends","Equilibrium Kp/Kc Le Chatelier","Thermodynamics Hess Law/heat of reaction","Organic Isomerism & IUPAC","Redox reactions","Hybridization of orbitals and elements","Alloys of common metals and their percentage composition","Formation, physical and chemical properties of non metals","Transition elements","chemical bonding/bond pair and lone pair/bond angle","Rate of Reaction Kinetics","Atomic Structure Quantum Numbers","Acid Base pH & Buffers","Redox Balancing Hardest","Mole Concept Calculations","Periodic Table Anomalies","Hybridization & Molecular Shapes","Alkanols/Alkanoates Reactions","Qualitative Analysis Salts","Solubility Product Ksp","Enthalpy & Entropy","octane rating","knocking of hydrocarbon fuel","Stoichiometry & Gas Laws","Electrolysis & Faraday's Laws","Colligative Properties","Chemical Equilibrium Calculations","Volumetric Analysis Titrations","Organic Polymers & Plastics","Benzene & Aromatic Compounds","Carboxylic Acids & Derivatives","Alkanes Alkenes Alkynes Reactions","Petroleum & Fractional Distillation","Radioactivity & Half Life","Water Hardness & Treatment","Corrosion & Prevention","Environmental Chemistry Pollution","Fats Oils Soaps Detergents","Standard Enthalpies Formation Combustion","Electrochemical Cells & Batteries","Catalysis & Catalysts","Chromatography Techniques","Buffer Solutions Preparation","Nomenclature IUPAC Rules","Gas Laws Real vs Ideal","Water of Crystallization","Flame Tests & Ion Identification","Fertilizers NPK Composition","Green Chemistry & Sustainability","IUPAC Hardest Bicyclic Spiro","Conformational Isomerism Newman Fischer","Aromaticity Huckel Rule Hardest","Carbocation Carbanion Stability Order","Named Reactions Cannizzaro Aldol Claisen","Acidity Basicity Organic Hardest","Stereoisomerism R/S E/Z Hardest","Reaction Mechanism SN1 SN2 E1 E2","Ksp Common Ion Effect Hardest","pH of Salt Hydrolysis Hardest","Kp Kc Relation Delta n Hard","Born Haber Cycle Hardest","Faraday's Second Law Mixed Electrolysis","Mole Concept Back Titration Hard","Volumetric Double Indicator Traps","Transition Metal Complex Nomenclature","Crystal Field Theory CFSE Calculation","Enthalpy Entropy Gibbs Free Energy Trap","Rate Law Experimental Determination Hard","Zero First Second Order Graphs","Ostwald Dilution Law Hardest","Osmotic Pressure Van't Hoff Factor","Electrochemical Series Nernst Equation Hard","Isotopes Mass Spectrometer Calculation","Allotropy Sulphur Phosphorus Complex","Extraction Metallurgy Ellingham Diagram","Qualitative Cation Anion Confusing Pairs","Solubility Curves Hardest Problems","Polymers Teflon Nylon Perspex Structure","Detergent Micelle Action Hardest","Environmental Ozone Depletion Mechanism","Nuclear Chemistry Binding Energy Per Nucleon"],
"Biology":["Genetics Dihybrid & Linkage","sexual and asexual reproduction in plants","Ecology Energy & Cycles","Physiology Kidney & Homeostasis","Nervous System Brain & Reflex","Evolution Lamarck/Darwin Theories","Cell Division Meiosis and mitosis Stages","Endocrine Hormones Functions","Plant Physiology Photosynthesis","Circulatory Blood Groups & ECG","Microbiology Viruses & Bacteria","Reproduction in flowering plants/formation of plants ,seeds, fruits","Placentation,types and examples","Cell theories","Mode of nutrition in animals and plants","Chemical test for classes of food nutrients","Respiration, excretion, supporting tissue in plants and animals","Hormonal and nervous coordination","Definition/characteristics/examples of Ephemeral, annual, biennials and perennial corps","Definition/characteristics/examples of monocots and dicots","Tropical biomes, savanna and locations of tropic regions","evolution of plants and animals","Reproduction Embryology, stages in pregnancy","fruits and seed dispersal","Classification Phyla Characteristics","Adaptation Xerophytes/Hydrophytes/halophytes/heliophytes/sciocophytes/mesophytes","Level of organization in plants and animals","Population Studies & Variation","stages of photosynthesis","Respiration & Gaseous Exchange","DNA & RNA Structure","Mendelian Genetics Monohybrid","Sex Determination & Sex Linked Traits","Mutation & Genetic Disorders","Ecosystem & Food Webs","Nitrogen Cycle & Carbon Cycle","Ecological Succession","Soil Types & Nutrients","Pollution & Environmental Conservation","Immunity & Antibodies","Digestive System & Enzymes","Skeletal System & Joints","Excretion in Plants","Growth & Development Germination","Plant Growth Hormones Auxins","Animal Behavior & Tropisms","Parasitism & Symbiosis","Conservation & Wildlife Management","Biotechnology & Genetic Engineering","Human Reproductive System","Blood Clotting Mechanism","Photoperiodism in Plants","Vestigial Organs & Evolution","Osmoregulation in Organisms","Taxonomy & Binomial Nomenclature","Enzyme Inhibition Types","Genetic Engineering Applications","Vaccination & Immunization","Biodiversity & Conservation Strategies","Genetics Linkage Mapping Recombination Frequency","Epistasis Complementary Supplementary Hardest","Hardy Weinberg Chi Square Problems","Blood Group Bombay Phenotype Hardest","Karyotype Aneuploidy Euploidy","Meiosis Nondisjunction Consequences","Kidney Nephron Counter Current Hardest","Hormonal Feedback Positive Negative","Cranial Nerves 12 Functions Traps","ECG Cardiac Cycle Hardest","Photosynthesis Light Reaction Z Scheme","Calvin Cycle C3 C4 CAM Enzymes","Nitrogen Fixation Nitrification Denitrification Bacteria","Ecological Pyramids Energy Biomass Numbers","Population Survivorship Curves Type I II III","DNA Replication Okazaki Fragments Enzymes","Protein Synthesis Transcription Translation","Operon Lac Trp Regulation","Immunity Innate Adaptive Hardest","Agglutination Blood Transfusion Reactions","Enzyme Kinetics Competitive Noncompetitive","Osmoregulation ADH Aldosterone","Plant Anatomy Vascular Cambium","Invertebrate vs Vertebrate Phyla Traps","Ecological Succession Primary Secondary","Auxin Phototropism Geotropism Experiments","Synapse Neurotransmitters IPSP EPSP","Evidence of Evolution Atavism Analogy","Speciation Isolation Mechanisms","IUCN Categories Extinct Endangered","PCR Primer Design Hardest","Menstrual Cycle FSH LH Oestrogen Progesterone Graph","Placenta Types Diffuse Cotyledonary","Fruit Types Dehiscent Indehiscent","Seed Dormancy Breaking Mechanisms","Pollination Adaptations Anemophily Entomophily","Soil Horizons Profile Hardest","Nutrient Deficiency Symptoms NPK"],
"Economics":["National Income GDP/GNP","Balance of Payments & Exchange Rates","Elasticity Calculations","Money Inflation Quantity Theory","Public Finance Taxation","Market Structures Monopoly/Oligopoly","Production Returns to Scale","Demand & Supply Exceptional Cases","International Trade Comparative Advantage","Population & Labour Market","Economic Growth & Development","Budget Fiscal Policy","Money Market Capital Market","Petroleum Economics Nigeria","Unemployment Multiplier","Scarcity & Opportunity Cost","Law of Diminishing Returns","Cost Curves & Revenue","Utility Theory & Consumer Behavior","Indifference Curves & Budget Line","Perfect Competition & Pricing","Factors of Production","Business Organizations & Finance","Agricultural Economics","Industrialization & Industrial Policies","Transportation & Communication","Economic Systems Capitalism/Socialism","Wage Determination & Trade Unions","Price Control & Rationing","Distribution of Income & Poverty","Economic Planning & Development Plans","Central Bank & Commercial Banks","Credit Instruments & Financial Institutions","International Trade Barriers Tariffs","Foreign Aid & Foreign Investment","Economic Integration ECOWAS/EU","Development Problems in Nigeria","Resource Allocation & Economics Problems","Statistics & Graphs in Economics","Consumer Protection & Government Regulation","Savings Investment & Capital Formation","Entrepreneurship & Factors of Production","Circular Flow of Income","Multiplier & Accelerator Effect","Privatization vs Nationalization","Informal Sector Economy","Cost Benefit Analysis","Economic Indicators GDP/GNP/HDI","Subsidy & Price Support","Regional Trade Blocs","Human Capital Development","Sustainable Development Goals","GDP GNP NNP Real Nominal Deflator Hardest","National Income Triple Approach Problems","Balance of Payments Disequilibrium Correction","Exchange Rate Devaluation J Curve","Elasticity Midpoint Arc Calculation Traps","Inflation Demand Pull Cost Push Stagflation","Quantity Theory MV=PT Fisher","Tax Incidence Progressive Regressive Calculation","Monopoly Price Discrimination Degrees","Oligopoly Kinked Demand Game Theory","Perfect vs Monopolistic Competition Graphs","Production Isoquant Isocost Equilibrium","Law of Variable Proportions Stage Analysis","Demand Giffen Veblen Inferior Goods","Trade Comparative Absolute Gains Calculation","Population Malthusian Optimum Theory","Phillips Curve Unemployment Inflation","Fiscal Policy Crowding Out Effect","Monetary Policy CRR SLR Repo","Capital Output Ratio ICOR Problems","Petroleum OPEC Quota Economics","Multiplier Leakage Tax MPC","Opportunity Cost PPC Bowed","Utility Marginal Cardinal Ordinal","Budget Line Shift Rotation","Cost Curves MC AC AVC ATC Relations","Trade Union Collective Bargaining","Price Floor Ceiling Surplus Shortage","Lorenz Curve Gini Coefficient","Development Plans Nigeria 1962-2020","Bank Money Creation Multiplier Hardest","International Finance IMF World Bank","Tariff Quota Effective Rate Protection","FDI Portfolio Crowding","ECOWAS CET Problems","Informal Sector Measurement Issues"],
"Government":["Constitutions 1999/1963/1979","Federalism & Resource Control","Political Parties Ideologies","Pressure Groups Public Opinion","Electoral Systems FPTP/PR","Arms of Government Checks & Balances","Public Administration Bureaucracy","Nigerian Foreign Policy","UN OAU/AU Organs Functions","Military Rule Transitions","Citizenship Rights & Duties","Local Government Reforms","Separation of Powers","Rule of Law Judiciary","Legislature Types & Functions","Political Concepts State/Nation/Government","Sovereignty & Political Power","Political Socialization & Participation","Political Culture & Ideologies","Democracy Types & Features","Authoritarianism & Totalitarianism","Political Development & Modernization","Colonial Administration Indirect/Assimilations","Nationalism & Independence Movements","Post-Independence Constitutions","Executive Powers President/Governor","Judicial Review & Precedent","Fundamental Human Rights","Electoral Commission INEC Functions","Political Processes Election/Rigging","Civil Service & Public Corporations","Revenue Allocation & Fiscal Federalism","Inter-Governmental Relations","Traditional Rulers & Chieftaincy","Civil Society & NGOs","International Organizations ECOWAS/UN","Diplomacy & Treaties","Political Problems Corruption/Census","Public Opinion & Mass Media","Constitutionalism & Supremacy of Constitution","Political Obedience & Legitimacy","Government Revenue Sources","Impeachment Process","Devolution of Powers","One-Party vs Multi-Party Systems","Referendum & Plebiscite","Public Opinion Polls","Political Apathy Causes","Bicameral vs Unicameral Legislature","State of Emergency Powers","Diplomatic Immunity","Regionalism in Nigerian Politics","Constitutional Amendment Entrenched Clause","Federalism Fiscal Unitary Confederal Differences","Resource Control Derivation Principle History","Party System Institutionalization","Pressure Group Anomic Associational","Electoral System Mixed Member Proportional","Doctrine of Separation Montesquieu","Bureaucracy Weberian Characteristics Dysfunctions","Nigerian Foreign Policy Afrocentric","UN Security Council Veto Power Reform","AU Agenda 2063 Organs","Military Disengagement Models","Citizenship Jus Soli Jus Sanguinis","Local Government 1976 Reform Hardest","Rule of Law Dicey Principles","Judicial Independence Removal of Judges","Legislative Oversight Functions","Sovereignty De Jure De Facto Internal External","Political Participation Milbrath Model","Political Culture Almond Verba","Democracy Liberal Illiberal","Totalitarianism Features Orwellian","Lucian Pye Modernization Theory","Colonial Policy French Portuguese British Comparison","Nationalism Pan Africanism Negritude","Republican Constitution 1963 vs Presidential 1979","Executive Veto Pocket Veto Types","Judicial Activism Restraint","Enforcement of Fundamental Rights Procedure","INEC Electoral Act 2022 Hardest","Electoral Malpractice Vote Buying","Public Corporation Commercialization Privatization","Revenue Allocation Formulas Aboyade Okigbo","Intergovernmental Fiscal Relations","Chieftaincy Obas Emirs Classification","NGO Registration CAC Part C","ECOWAS Protocol Free Movement","Diplomacy Shuttle Track One Two","Corruption Transparency International Index","Media Agenda Setting Theory","Constitutional Supremacy vs Parliamentary"],
"Literature":["Figures of Speech Advanced","African Poetry Analysis","Unseen Prose & Poetry","Drama Tragic Hero & Foils","Literary Terms Bathos/Epiphany","Novels Themes & Characterization","Shakespeare Tempest/Macbeth","Meter Rhythm Iambic Pentameter","Satire Irony Types","Narrative Techniques Flashback","African Prose Achebe/Ngugi","Oral Literature Folktales","Tone Mood & Atmosphere","Drama Techniques Aside/Soliloquy","Literary Appreciation","Prose Fiction Elements Plot","Poetry Sound Devices Alliteration","Characterization Direct/Indirect","Setting Time & Place","Point of View Narrator","Symbolism Allegory Motif","Theme Universal/Moral Lesson","Genre Classification Drama/Prose/Poetry","African Drama Wole Soyinka","Modern African Novels","Conflict Types Man/Man","Diction & Syntax","Irony Dramatic/Situational","Comic Relief","Foreshadowing Suspense","Epic Heroic Poetry","Sonnet Structure Types","Literary Criticism Schools","Post-Colonial Literature","Gender in Literature","Literary Devices Juxtaposition","Bildungsroman Novel","Tragedy vs Comedy","Ballad & Elegy","Prose Style Techniques","Postmodernism in Literature","Feminist Literary Theory","Existentialism in Drama","Magic Realism","Stream of Consciousness","Anti-Hero Characterization","Chorus & Greek Tragedy","Metafiction Techniques","Historical Fiction Elements","Children's Literature Themes","Anagnorisis Peripeteia Catharsis Hardest","Hamartia Hubris Nemesis Tragic Flaw","Freytag Pyramid Climax Denouement","Unreliable Narrator Hardest Traps","Dramatic Structure Three Unities","Poetry Enjambment Caesura Elision","Synecdoche Metonymy Litotes Distinction","Paradox Oxymoron Antithesis","Bathos Anticlimax Hardest","Pathetic Fallacy Atmospheric","Chiasmus Anaphora Epistrophe","Euphemism Dysphemism Cacophony","Tetrameter Trimeter Scansion Problems","Blank Verse Free Verse Difference","Sestina Villanelle Pantoum Structure","Satire Horatian Juvenalian Menippean","Irony Socratic Verbal Understatement","African Oral Epic Griot Praise Song","Negritude Literature Senghor CESAIRE","Protest Literature South Africa","Feminist Womanism Stiwanism","Existentialist Angst Absurd Camus Sartre","Postcolonial Othering Hybridity Mimicry","Marxist Literary Base Superstructure","Psychoanalytic Id Ego Superego Criticism","Structuralist Binary Opposition","Deconstruction Differance Aporia","Ecocriticism Pastoral","Queer Theory Literature","Magical Realism Alejo Carpentier Features","Theatre of Absurd Beckett Pinter","Epic Theatre Brecht Alienation","Naturalism vs Realism Zola","Gothic Literature Sublime Terror","Picaresque Anti Hero Journey","Allegory Pilgrim's Progress Second Meaning","Motif Leitmotif Archetype","Intertextuality Allusion Parody Pastiche","Defamiliarization Shklovsky","Foregrounding Deviation"],
"Commerce":["Insurance Indemnity Subrogation","Stock Exchange Bull/Bear","Bills of Exchange Cheques","Business Law Agency Contract","Partnership Dissolution","International Trade Incoterms","Transportation Documents","Warehousing Logistics","Advertising Media Types","Banking Monetary Policy","Trade Associations Functions","Privatization Commercialization","E-Commerce Digital Payment","Cooperative Societies Types","Capital Profit Types","Business Organizations Sole/Company","Communication Business","Tourism & Hospitality","Retailing Wholesaling","Consumer Protection","Business Ethics CSR","Import Export Procedures","Cargo Insurance","Entrepreneurship SMEs","Company Registration CAC","Business Finance Sources","Production Process","Market Research","Branding Trademarks","Risk Management","Taxation VAT Customs","Balance of Trade","Tariffs Quotas","Currency Exchange","Marketing Mix","Business Cycles","Credit Instruments","Warehousing Types","Legal Aspects Company Law","Aids to Trade","Franchising Business Model","Mergers & Acquisitions","Consumer Credit & Hire Purchase","Trade Fairs & Exhibitions","Business Documents Invoice/Receipt","Chambers of Commerce","Free Trade Zones","Multinational Corporations","Business Communication Channels","Outsourcing & Offshoring","Insurance Principles Utmost Good Faith Proximate Cause","Double Insurance Contribution Hardest","Reinsurance Treaty Facultative","Stock Exchange Speculation Stag Jobber","Bulls Bears Lame Duck Hardest Terms","Bills of Exchange Parties Acceptor Drawer","Cheques Crossing Special General","Contract Offer Acceptance Consideration","Partnership Garner vs Murray Rule","Incoterms 2020 FOB CIF EXW DDP","Bill of Lading Charter Party Types","Warehousing Bonded Private Public","Advertising DAGMAR AIDA Models","Banking CRR SLR Monetary Tools","Trade Union Employers Association","Privatization Decree 1988 Methods","E-Commerce B2B B2C C2C","Cooperative Rochdale Principles","Capital Authorized Issued Working","Memorandum Articles Ultra Vires","Communication Formal Informal Grapevine","Tourism Multiplier Effect","Retailing Supermarket Hypermarket","Consumer Rights Redress","CSR Triple Bottom Line","Import Bill Entry Procedure","Cargo Marine Insurance Institute Clauses","SME Survival Challenges","CAC Registration Steps Pre Incorporation","Finance Equity Debt Gearing","Production EOQ Batch Job Flow","Market Research Primary Secondary","Branding Brand Equity Pyramid","Risk Pure Speculative Insurable","Taxation Incidence Progressive Degressive","BOT BOP Current Capital Account","Tariff Ad Valorem Specific","Exchange Rate Spot Forward","Marketing 4Ps 7Ps Extended","Business Cycle Phases Leading Indicators","Credit Letter Credit Types","Warehouse Warrant Lien","Company Law Piercing Veil Doctrine"],
"Accounting":["Partnership Accounts Goodwill","Company Accounts Share Issues","Branch Accounts Accounting","Depreciation Reducing Balance","Bank Reconciliation Hard","Final Accounts Adjustments","Ratio Analysis Interpretation","Consignment Joint Venture","Manufacturing Accounts","Error Correction Suspense Account","Contract Accounts","Non-Profit Organizations","Income Tax PAYE","Budgeting Variance Analysis","Costing Marginal/Absorption","Double Entry Bookkeeping","Cash Book Bank Reconciliation","Ledger Posting Principles","Trial Balance Errors","Financial Statements IFRS","Inventory Valuation FIFO/LIFO","Auditing Principles","Capital & Revenue Expenditure","Working Capital Management","Cash Flow Statement","Company Liquidation","Single Entry Records","Cost Center Profit Center","Budgetary Control","Standard Costing","Accounting Concepts Conventions","Computerized Accounting","Public Sector Accounting","Banking Accounting","Insurance Accounting","Not-for-Profit Clubs","Royalty Accounts","Hire Purchase","Departmental Accounts","Control Accounts","Amalgamation of Businesses","Provision for Bad Debts","Accruals & Prepayments","Journal Entries & Ledgers","Suspense Account Errors","Manufacturing Overheads","Sinking Fund Accounts","Cash Budgets Preparation","Partnership Admission & Retirement","IFRS vs GAAP Standards","Partnership Goodwill Valuation Methods Average Super Profit","Admission Revaluation Sacrifice Ratio","Retirement Garner vs Murray Capital Adjustment","Company Forfeiture Reissue Discount Premium","Bonus Issue Right Issue Hardest","Branch Debtors System Stock Adjustment","Depreciation Change Method IAS 8","Bank Unpresented Presented Adjusted Balance Trap","Final Accounts Provision Contingent Liability","Ratio Gearing Acid Test Interest Cover","Consignment Del Credere Overriding Commission","Joint Venture Memorandum Method","Manufacturing Apportionment Blending","Suspense Trial Balance Difference","Contract Escalation Retention Notional Profit","Non Profit Subscription Arrears Advance Life Member","PAYE Tax Relief Allowance Calculation","Variance Material Labour Sales Mix Yield","Marginal Contribution Breakeven C/S Ratio","Double Entry Discount Cash Trade","Three Column Cash Book Contra","Ledger Control Account Reconciliation","Trial Balance Transposition Error","IFRS 15 Revenue IFRS 16 Lease","FIFO LIFO Average Inflation Effect","Auditing Vouching Verification","Capital Revenue Deferred Revenue","Working Capital Operating Cycle","Cash Flow IAS 7 Indirect Method Hardest","Liquidation Statement of Affairs Deficiency","Single Entry Conversion Gross Profit","Cost Centre Allocation Apportionment","Budgetary Zero Base Rolling","Standard Labour Material Variance Analysis","Concept Accrual Matching Prudence","Computerized ERP Advantage","Public Sector Fund Accounting","Banking Non Performing Loan Provision","Insurance Unearned Premium","Club Bar Trading Profit","Royalty Minimum Rent Shortworkings","Hire Purchase Repossession Calculation","Departmental Inter Department Transfer Pricing","Control Reconciliation Total Debtors Creditors","Amalgamation Purchase Consideration Goodwill","Doubtful Debt Provision Aging Method","Accrual Prepaid Income Receivable","Journal Narration Opening Entry","Suspense Fraud Error Correction","Overhead Under Over Absorption","Sinking Fund Debenture Redemption","Cash Budget Receipt Payment Forecast"],
"Geography":["Map Reading Bearings Gradients","GIS Remote Sensing","Plate Tectonics Volcanism","Climatology Koppen Air Masses","Population Census Migration","Economic Activities Location Theory","Soils Laterization Profile","Oceanography Currents Tides","Environmental Hazards Pollution","Transport Trade Routes","Settlement Conurbation","Weather Synoptic Charts","Agriculture Systems Problems","Nigeria Drainage Vegetation","Rocks Weathering Types","Latitude Longitude Time","Earth Structure Layers","Atmospheric Pressure Winds","Climate Change Global Warming","Erosion Types Prevention","Biomes Distribution","Natural Resources Minerals","Urbanization Problems","Rural Development","Tourism Geography","Regional Geography West Africa","World Trade Patterns","Cartography Map Projections","Field Work Methods","Environmental Conservation","Energy Resources","Industrial Location Factors","Population Structure Pyramid","Migration Push Pull Factors","Geomorphology Landforms","Hydrology Water Cycle","Statistics in Geography","Remote Sensing Applications","Sustainable Development","Natural Vegetation Types","Desertification Causes & Control","River Basin Development","Mining & Quarrying Impact","Coastal Landforms","Karst Topography","Wind Patterns & Circulation","Agricultural Land Use Patterns","Urban Planning & Zoning","Renewable Energy Geography","Satellite Imagery Applications","Bearings Back Bearing Grid Magnetic","Contours Intervisibility Cross Section","GIS Buffer Overlay Georeferencing Hardest","Plate Boundaries Wadati Benioff Zone","Volcanism Intrusive Extrusive Features","Koppen A B C D E Subtypes","Air Mass Tropical Continental Fronts","Census De Facto De Jure Errors","Weber Location Least Cost Theory","Laterization Podzolization Calcification","Ocean Salinity Thermocline Pycnocline","Current El Nino La Nina Effect","Hazard Risk Vulnerability Model","Trade Bilateral Multilateral Imbalance","Conurbation Megalopolis Primate City","Synoptic Isobar ITCZ Interpretation","Agriculture Von Thunen Model Intensive","Nigeria Niger Benue Tributaries","Weathering Exfoliation Carbonation","Great Circle Local Time Calculation","Mohorovicic Gutenberg Discontinuity","Pressure Gradient Coriolis Geostrophic Wind","Greenhouse Gases Kyoto Protocol","Gully Sheet Rill Erosion Control","Biome Ecotone Succession","Mineral Exploration Methods","Urban Slum Gentrification","Rural Depopulation Push","Tourism Butler Model","ECOWAS Trade CFA Zone","World WTO GATT Patterns","Projection Mercator Peters Conical Choice","Field Sampling Systematic Random","Conservation In Situ Ex Situ","Energy HEP Geothermal","Industrial Agglomeration Deglomeration","Population Momentum Dependency Ratio","Migration Ravenstein Laws","Karst Limestone Cycle Sinking","Coriolis Ferrel Hadley Cells","Land Use Bid Rent Theory","Zoning Setback Density Control","Renewable Energy Potential Mapping","Satellite Resolution Spectral Spatial Temporal"],
"CRS":["Prophets Isaiah/Jeremiah","Parables Interpretation","Miracles Significance","Pauline Epistles Romans","Old Testament Covenant Law","Life of Jesus Temptation-Ascension","Apostolic Age Jerusalem Council","Wisdom Literature Job","Kingship Saul/David/Solomon","Major Minor Prophets Comparison","Synoptic Problem Gospels","Sermon on Mount Teachings","Faith Justification Works","Holy Spirit Pentecost","Christian Ethics & Morality","Creation Fall Salvation","Church Sacraments Baptism","Beatitudes Kingdom of God","Apostles Peter/Paul","Early Church Persecution","Prayer Worship Liturgy","Christian Family Marriage","Social Justice Issues","Biblical Archaeology","Revelation Eschatology","Christian Denominations","Evangelism Missions","Christian Festivals Easter","Ten Commandments","Psalms Worship","Proverbs Teachings","Gospel of John Themes","Acts of Apostles","Christian Leadership","Forgiveness Reconciliation","Stewardship Resources","Christian Witness","Discipleship Cost","Christian Unity Ecumenism","Bible Canon Authority","Job's Suffering & Faith","Genesis Creation Accounts","Exodus & Deliverance Theme","Ruth & Loyalty Theme","Christian Marriage Principles","Tithing & Stewardship","Church History Reformation","Missionary Journeys of Paul","Servanthood & Humility","Christian View on Suffering","Isaiah Servant Songs Suffering Messiah","Jeremiah Temple Sermon New Covenant","Parable Sower Prodigal Mustard Hardest Interpretation","Miracle Nature Healing Eschatological Significance","Romans Justification Sanctification Predestination","Covenant Abrahamic Mosaic Davidic","Temptation Wilderness Synoptic Significance","Jerusalem Council Circumcision Debate Acts 15","Job Theodicy Retribution Friends Speeches","Saul Rejection David Covenant Solomon Apostasy","Prophetic Oracles Judgment Salvation Form","Synoptic Q Source Markan Priority","Sermon Antitheses You Have Heard Hardest","Faith James 2 vs Romans 4 Reconciliation","Pentecost Tongues Charismata Cessation","Christian Ethics Situation Absolutist","Creation Imago Dei Fall Original Sin","Sacraments Ordinance Transubstantiation","Beatitudes Makarios Kingdom Reversal","Peter Petrine Paul Pauline Conflict Galatians 2","Persecution Nero Domitian Edict Milan","Liturgy Eucharistic Anamnesis Epiclesis","Christian Family Household Codes Col Eph","Social Justice Amos 5 Prophetic Critique","Archaeology Dead Sea Scrolls Nag Hammadi","Revelation Apocalyptic Symbol 666 144000","Denomination Catholic Orthodox Protestant Distinction","Mission Missio Dei Evangelism Proselytism","Easter Paschal Controversy Date","Decalogue Covenant Code Holiness","Psalms Imprecatory Messianic Classification","Proverbs Wisdom Folly Woman","John Logos I Am Signs","Acts Speeches Kerygma Hardest","Leadership Servant Diakonia","Reconciliation Atonement Theories","Stewardship Parable Talents Oikonomia","Witness Martyria Koinonia","Discipleship Luke Cost Calculation","Ecumenism WCC Vatican II","Canon Muratorian Athanasius Criteria","Job Elihu Speeches Whirlwind","Creation Priestly Yahwist Contradiction","Exodus Plagues Hardening Pharaoh","Ruth Levirate Kinsman Redeemer Goel","Marriage Divorce Malachi 2 Matthew 19","Tithe Malachi 3 Deut 14","Reformation 95 Theses Indulgence","Paul Journey Shipwreck Chronology","Kenosis Philippians 2 Humility","Suffering 1 Peter Theology Persecution"],
"History":["Nigerian Civil War Causes","Colonial Indirect Rule","Nationalism Herbert Macaulay","Pre-Colonial Oyo/Benin Empire","Military Coups Nigeria","Amalgamation 1914 Effects","Constitutional Developments 1922-1999","Slave Trade Abolition","Islamic Jihad Dan Fodio","Missionary Activities Impact","Independence Movements Africa","Apartheid South Africa","World Wars Effects Nigeria","Trade Trans-Saharan/Atlantic","Political Systems Benin/Oyo","Ancient Civilizations Egypt/Greece","Cold War Politics","Decolonization Asia/Africa","UN Formation Functions","League of Nations","Renaissance Reformation","French Revolution","Industrial Revolution","Imperialism Scramble Africa","Nigeria First Republic","Second Republic Politics","Third Republic June 12","Fourth Republic Democracy","Ahmadu Bello/Awolowo/Zik","Political Parties History","Civil Society Role","Human Rights Movements","Economic History Nigeria","Education History","Foreign Policy Nigeria","International Relations","Pan-Africanism","Cultural History","Women in Politics","Youth Movements","Berlin Conference 1884","Sokoto Caliphate Administration","Aba Women's Riot 1929","Nigerian Press History","Trade Unionism in Nigeria","Biafra & Reconciliation","ECOWAS Formation & Role","African Union Objectives","Cold War Proxy Conflicts Africa","Nigerian Constitutional Conferences","Civil War Aburi Accord Gowon Ojukwu","Indirect Rule Lugard Dual Mandate Critique","Herbert Macaulay NNDP 1923 Hardest","Oyo Mesi Alaafin Ogboni Checks","Military Coup 1966 Major Kaduna Nzeogwu","Amalgamation Fiscal Railway Motive","Clifford 1922 Richards 1946 Macpherson 1951","Slave Trade Triangular Abolition 1807 Wilberforce","Dan Fodio Hijra Sokoto Fulani Hegemony","Mission CMS Education Fourah Bay","Independence Nkrumah Kenyatta Senghor Comparison","Apartheid Sharpeville Soweto Mandela Release","World War II Herbert Macaulay KIA Resources","Trans Saharan Gold Salt Mansa Musa","Benin Ogiso Obas Guilds","Egypt Pyramids Hieroglyph Papyrus","Cold War Non Aligned Bandung 1955","Decolonization India Ghana Method","UN Trusteeship Decolonization","League Failure Manchuria Abyssinia","Renaissance Humanism Reformation Indulgence","French Estates Tennis Court Napoleon Code","Industrial Enclosure Capital Accumulation","Scramble Berlin King Leopold Congo","First Republic Action Group Crisis 1962","Second Republic NPN UPN Shagari Austerity","June 12 Abiola Annulment IBB","Fourth Republic Obasanjo PDP Rotation","Bello Sardauna Ahmadu Awolowo Federalism Zik Nationalism","Parties AG NCNC NPC Ideology","Civil Society NADECO Pro Democracy","Human Rights UDHR 1948 Vienna","Economic SAP 1986 Structural Adjustment Effect","Education 6-3-3-4 UPE Hardest","Foreign Policy Murtala Muhammed Angola","IR Realism Liberalism Dependency Theory","Pan African Du Bois Garvey Nkrumah","Cultural NOK Ife Bronze","Women Funmilayo Ransome Kuti Politics","Youth NYM Zikist Movement","Berlin Artificial Borders Effect","Caliphate Emirate Tributary System","Aba Women's Taxation Warrant Chiefs","Press Lagos Weekly Record Azikiwe West African Pilot","Trade Union Enugu Coal 1949","Biafra Starvation Blockade 3Rs","ECOWAS Lome Treaty CET Hardest","AU Constitutive Act Peer Review","Proxy Angola Mozambique Cold War","Conference Lancaster House Constitutional"],
"Civic Education":["Constitution Rule of Law","Human Rights UDHR","Citizenship Dual Naturalization","Drug Abuse Trafficking","Governance Democracy Dictatorship","Values National Unity","Youth Restiveness Cultism","EFCC/ICPC Anti-Corruption","Civil Society NGOs","Popular Participation","International Organizations UN","Leadership Followership","Voters Apathy","Traffic Rules Road Safety","Inter-communal Conflicts Resolution","Political Apathy","Responsible Parenthood","Family Life HIV/AIDS","Social Issues Poverty","National Identity","Patriotism Loyalty","Constitutional Rights","Law & Order","Community Service","Environmental Protection","Peace Building","Inter-Ethnic Relations","Gender Equality","Consumer Protection","Financial Literacy","Entrepreneurship Skills","ICT in Governance","Public Property Protection","National Symbols","Civic Duties Obligations","Emergency Services","Conflict Management","Tolerance Accommodation","Social Justice","Democratic Values","Whistleblowing & Accountability","Cybercrime & Online Safety","National Values & Ethics","Human Trafficking Awareness","Child Rights & Protection","Disaster Preparedness","Federal Character Principle","Public Complaints Commission","Election Observer Groups","National Orientation Agency Role","Constitution Supremacy Entrenchment Judicial Review","Rule of Law Dicey Exceptions Hardest","UDHR Generations Covenant 1966 Enforcement","Citizenship Jus Sanguinis Jus Soli Loss Deprivation","Drug NDLEA Classification Schedule Punishment","Governance Good Indicators World Bank","National Unity Integration Baguio Model","Cultism Fraternity Origin Pyrates Confraternity","EFCC Establishment Act 2004 ICPC 2000 Difference","Civil Society Pressure Group Distinction NGO CBO","Popular Participation Factors Apathy","UN Specialized WHO UNESCO FAO","Leadership Transformational Transactional Traits","Voter Apathy Causes Solution INEC","Road FRSC Highway Code Speed Limit","Intercommunal Jos Tiv Jukun War Resolution ADR","Political Apathy Youth Factor","Parenting Styles Authoritative Effect HIV","Family Functions Reproductive Regulation","Poverty Absolute Relative Indicators","Identity Primordial Constructivist","Patriotism Chauvinism Differences","Rights Derogation Non Derogable","Law Order Maintenance Agencies","Community Self Help Projects","Pollution NESREA Environmental Law","Peace Galtung Negative Positive","Ethnic Pluralism Assimilation","Gender CEDAW Affirmative Action Beijing","Consumer CPC Rights Responsibilities","Financial Money Management Saving","Entrepreneurship MSME Challenges","E Government Types G2C G2B","Public Property Vandalization","Symbols Motto Anthem Pledge Respect","Duties Civic Legal","Emergency NEMA Fire Service Response","Conflict Thomas Kilmann Model","Tolerance Social Cohesion","Justice Distributive Retributive","Democratic Consensus Dialogue","Whistleblower Protection Policy 2016 Reward","Cybercrime EFCC Act 2015 Types Yahoo","Ethics Values Societal Decay","Trafficking NAPTIP Protocol Palermo","Child CRA 2003 Rights Best Interest","Disaster Mitigation Preparedness NEMA","Federal Character Quota Derivation","Ombudsman Public Complaints Functions","Observer AU ECOWAS EU Role","NOA Value Reorientation Campaign"],
"Further Maths":["Calculus Implicit Parametric","Matrices Inverse Transformation","Conic Sections Parabola/Ellipse","Complex Numbers De Moivre","Probability Binomial/Poisson","Vectors Triple Products","Differential Equations","Statics Moments Couples","Kinematics Projectiles","Polynomials Roots Relations","Series Binomial Expansion","Trigonometry R-Formula","Inequalities Graphical","Integration Reduction Formula","Logic Sets Proofs","Linear Algebra Eigenvalues","Group Theory","Number Theory Modulo","Numerical Methods Interpolation","Statistics Regression","Hypothesis Testing","Laplace Transforms","Fourier Series","Vector Calculus Gradient","Partial Derivatives","Multiple Integrals","Mechanics Energy Work","Friction Problems","Circular Motion","Simple Harmonic Motion","Matrices Eigenvectors","Probability Distributions","Sampling Techniques","Correlation Regression","Differential Equations ODE","Linear Programming","Graph Theory","Boolean Algebra","Mathematical Proofs","Real Analysis Basics","Hyperbolic Functions","Taylor & Maclaurin Series","Iterative Methods Newton-Raphson","Mechanics Impulse & Momentum","Probability Generating Functions","Recurrence Relations","Optimization Lagrange Multipliers","Difference Equations","Matrix Transformations 3D","Continued Fractions","Implicit Differentiation Second Order","Parametric Differentiation Tangents Normals","Matrix Inverse 3x3 Adjoint Method","Transformation Enlargement Shear Hardest","Parabola Ellipse Hyperbola Eccentricity","De Moivre Roots Unity Hardest","Binomial Mean Variance Poisson Approx","Triple Product Volume Coplanar","ODE Second Order Complementary Particular","Moments Varignon Couple Equilibrium","Projectile Range Time Maximum Height","Polynomial Symmetric Sums Alpha Beta Cubed","Binomial Fractional Negative Expansion Validity","R Formula Harmonic Addition Max Min","Inequality Region Feasible Shading","Reduction Integration Sin^n Cos^n","Logic Tautology Contradiction Proof","Eigenvalues Characteristic Polynomial 2x2 3x3","Group Subgroup Cyclic Order","Modulo Fermat Euler Theorem","Newton Forward Backward Interpolation","Regression Lines Correlation Coefficient","Hypothesis Z T Test Type I II Error","Laplace Unit Step Dirac Delta","Fourier Half Range Even Odd","Gradient Divergence Curl Laplacian","Partial Chain Rule Total Differential","Double Triple Integral Polar","Work Energy Power Conservation","Friction Ladder Rough Inclined Plane","Circular Conical Pendulum Banking","SHM Damping Forced Resonance","Eigenvector Diagonalization","Distribution Normal Poisson Chi Square","Sampling Stratified Cluster","Correlation Rank Spearman","ODE Exact Integrating Factor","LP Simplex Graphical Slack","Graph Euler Hamiltonian","Boolean Karnaugh Simplification","Proof Induction Contradiction","Real Supremum Infimum Limit","Hyperbolic Identity Osborn Rule","Taylor Remainder Lagrange Error","Newton Raphson Convergence Failure","Impulse Conservation Linear Angular","PGF MGF Moment Extraction","Recurrence Homogeneous Particular","Lagrange Constraint Optimization Hardest","Difference Homogeneous","3D Rotation Reflection","Continued Fraction Convergents"],
"Agric Science":["Genetics Cross Breeding","Soil Science CEC pH","Animal Nutrition Ration Formulation","Crop Pathology Diseases","Farm Mechanization Tillage","Agric Economics Demand/Supply","Fisheries Aquaculture","Forestry Deforestation","Extension Services Methods","Weed Science Herbicides","Irrigation Drainage Systems","Animal Physiology Digestion","Farm Records Accounting","Climatology Agriculture Effect","Biotechnology Agric","Crop Production Cereals/Legumes","Animal Production Poultry","Farm Management Planning","Agric Marketing","Soil Fertility Fertilizers","Pest Control Methods","Plant Breeding","Animal Breeding","Agric Engineering","Storage Preservation","Pasture Management","Livestock Diseases","Agric Policy Nigeria","Horticulture Vegetables","Ornamental Plants","Bee Keeping","Piggery Production","Dairy Farming","Pond Management","Feed Formulation","Seed Production","Agric Cooperatives","Rural Sociology","Environmental Impact","Agric Research Institutes","Integrated Pest Management","Agroforestry Systems","Precision Agriculture Technology","Farm Structures & Fencing","Livestock Housing Design","Post-Harvest Losses Reduction","Agricultural Insurance","Sustainable Land Management","Cash Crops vs Food Crops","Rural Infrastructure Development","Genetics Mendel Dihybrid Test Cross Chi Square","CEC Base Saturation Liming pH Buffer","Pearson Square Ration Balancing Crude Protein","Pathology Fungal Bacterial Viral Control Hardest","Mechanization Tractor Power Hp Drawbar","Demand Elasticity Cobweb Model","Aquaculture Recirculating DO Ammonia","Forestry Taungya Afforestation Silviculture","Extension Diffusion Adoption Laggard","Weed Parasitic Striga Herbicide Selectivity","Irrigation Sprinkler Drip Efficiency Leaching","Ruminant Digestion VFA Bloat","Farm Record Profit Loss Balance","Climate Koppen Effect Agriculture Nigeria","Biotech GMO Bt Cotton Biosafety","Cereal Maize Rice Legume Cowpea Fixation","Poultry Brooding Battery Deep Litter","Farm Budget Gross Margin Net","Marketing Channel Middlemen Cooperative","Fertilizer NPK Placement Method","Pest Economic Threshold Injury Level","Breeding Heterosis Mass Selection","Animal Progeny Selection Inbreeding","Engineering Soil Water Conservation","Storage Silo Cribs Pest Fungi","Pasture Legume Grass Mixture Establishment","Disease Anthrax FMD Trypanosomiasis","Policy Land Use Act 1978 SAP Effect","Vegetable Nursery Transplanting Spacing","Ornamental Pruning Lawn Management","Apiculture Hive Langstroth Harvesting","Piggery Farrowing Management","Dairy Lactation Colostrum Milking","Pond Liming Fertilization pH Dissolved Oxygen","Feed Energy TDN Digestibility","Seed Viability Dormancy Certification","Cooperative Rochdale Principles Problems","Rural Migration Factors Extension","EIA Agriculture Deforestation","Research IITA CRIN NISER Mandate","IPM Biological Cultural Chemical Integration","Agroforestry Alley Alley Hedgerow","Precision GPS GIS Variable Rate","Structure Types Building Materials","Housing Ventilation Orientation","Loss Aflatoxin Moisture Control","Insurance NAIC Indemnity Perils","Land Terracing Contour Bund","Cash Food Comparative Advantage","Infrastructure Road Storage Cold Chain"],
"Computer Studies":["Logic Gates Boolean Algebra","Number Bases Conversion Arithmetic","Algorithms Flowcharts Pseudo","Programming Arrays Loops","Database Normalization SQL","Networking OSI TCP/IP","Binary Two's Complement","Computer Architecture CPU","Data Structures Stack/Queue","Internet Protocols Security","System Analysis SDLC","OS Deadlock Scheduling","HTML/CSS/JS Basics","File Management Systems","Cyber Security Cryptography","Programming Languages","Software Types","Hardware Components","Input Output Devices","Memory Management","Operating System Functions","Cloud Computing","Artificial Intelligence","Data Mining","Computer Ethics","Social Media Impact","E-Government","E-Banking","Mobile Computing","Multimedia Applications","Graphics Design","Web Development","Spreadsheet Functions","Presentation Software","Graphics File Formats","Computer Viruses","Firewall VPN","Database Management System","Programming Paradigms","Software Engineering","Cloud Storage Services","Artificial Intelligence Ethics","Version Control Systems Git","Mobile App Development","API Integration Basics","Machine Learning Basics","Blockchain Technology","IoT Internet of Things","Data Privacy Regulations","Agile Software Development","Logic NAND NOR XOR XNOR Truth Table","Boolean Karnaugh De Morgan Simplification Hardest","Base Binary Octal Hex Addition Subtraction","Algorithm Big O Complexity Sorting","Array 2D Traversal Bubble Sort Trace","Normalization 1NF 2NF 3NF BCNF Dependency","OSI Layers Encapsulation TCP 3 Way Handshake","Two Complement Subtraction Overflow","CPU Fetch Decode Execute Pipeline Cache","Stack LIFO Queue FIFO Implementation","Protocol HTTP HTTPS FTP SSL TLS","SDLC Waterfall Agile Spiral Comparison","Deadlock Banker Coffman Conditions Prevention","HTML Semantic Tags CSS Box Model Flex Grid JS DOM","File FAT NTFS Access Methods Sequential","Crypto Symmetric Asymmetric RSA Hash","Language Compiler Interpreter Paradigm High Low","Software System Application Utility Firmware","Hardware Motherboard Bus Architecture","I/O Interrupt DMA Polling","Memory Virtual Paging Segmentation Thrashing","OS Process Thread Scheduling FCFS SJF Round Robin","Cloud IaaS PaaS SaaS Deployment","AI Search BFS DFS Expert System","Mining Classification Clustering Association","Ethics Intellectual Property Piracy Plagiarism","Social Media Algorithm Filter Bubble Digital Footprint","E Government G2C G2B Benefits","E Banking Encryption OTP Fraud","Mobile 3G 4G 5G Architecture","Multimedia Codec Compression Lossy Lossless","Graphics Vector Raster DPI","Web Frontend Backend Full Stack API","Spreadsheet VLOOKUP IF Pivot Absolute Relative","Presentation Animation Transition Master Slide","Format JPEG PNG GIF TIFF SVG Comparison","Virus Trojan Worm Ransomware Rootkit","Firewall Stateful Packet Filtering VPN Tunneling","DBMS ACID Transaction Concurrency","Paradigm OOP Functional Procedural Declarative","Engineering Requirement SRS Testing Types","Cloud AWS Drive Dropbox Synchronization","AI Ethics Bias Explainability Trolley Problem","Git Commit Branch Merge Conflict Rebase","App Native Hybrid Cross Platform Flutter","API REST SOAP JSON Endpoint Authentication","ML Supervised Unsupervised Overfitting","Blockchain Hash Block Consensus PoW PoS","IoT Sensors Actuator MQTT Architecture","Privacy GDPR NDPA Nigeria Consent","Agile Scrum Sprint Kanban Standup Retrospective"],
"Marketing":["Marketing Mix 7Ps","Market Segmentation Targeting","Consumer Behaviour","Product Life Cycle","Pricing Strategies","Promotion Advertising","Distribution Channels","Marketing Research","Branding Packaging","Sales Management","Digital Marketing","International Marketing","Consumerism & Rights","Entrepreneurship Marketing Plan","Public Relations","Services Marketing","Retail Marketing","B2B Marketing","Direct Marketing","Event Marketing","Social Media Marketing","Content Marketing","Brand Equity","Customer Relationship Management","Market Entry Strategies","Product Development","Pricing Psychology","Sales Promotion","Personal Selling","Marketing Ethics","Green Marketing","Rural Marketing","Political Marketing","Non-Profit Marketing","Sports Marketing","Affiliate Marketing","Mobile Marketing","Email Marketing","Marketing Metrics KPI","E-Marketing","Neuromarketing Techniques","Influencer Marketing","Customer Journey Mapping","Marketing Analytics & Big Data","Loyalty Programs Design","Guerrilla Marketing Tactics","Omnichannel Marketing","Product Positioning Strategy","Competitive Analysis SWOT","Marketing Automation Tools","Mix 7Ps People Process Physical Evidence Extended","Segmentation VALS Geodemographic Behavioral Psychographic","Behaviour Maslow Freud Black Box Model Decision","PLC Extension Strategies BCG Link","Pricing Skimming Penetration Going Rate Cost Plus","Promotion DAGMAR AIDA Hierarchy Hardest","Channel Intensive Selective Exclusive Vertical Conflict","Research Experimental Survey Validity Reliability","Branding Brand Architecture Family vs Individual Packaging Label","Sales Territory Quota Forecasting Hardest","Digital SEO SEM PPC ROAS Attribution","International EPRG Standardization Adaptation Tariff","Consumerism Ralph Naderism Rights Responsibilities","Plan Executive Summary SWOT 4Ps Financial Forecast","PR Crisis Management Press Release","Services Gap Model SERVQUAL Intangibility Heterogeneity","Retail Wheel Atmospheric Private Label","B2B Buygrid Derby Webster Wind Buying Center","Direct Response Database RFM","Event 5Cs Sponsorship Activation","Social Algorithm Engagement Reach CTR","Content Funnel TOFU MOFU BOFU SEO","Equity Keller Aaker Brand Resonance Pyramid","CRM CLV Churn Cohort Analysis","Entry Joint Venture Licensing Franchising Export","Development Stage Gate Design Thinking","Psychology Charm Price Decoy Anchoring","Promotion Push Pull Coupon Rebate","Selling SPIN FAB FABV Objection Handling","Ethics Deceptive Greenwashing Subliminal","Green Sustainability Triple Bottom Line LCA","Rural Haat Mandi Challenges 4As","Political 7Ps Voter Segmentation Negative Marketing","Non Profit Donor Motivation Social Marketing","Sports Ambush Endorsement Sponsorship ROI","Affiliate Commission Cookie Attribution","Mobile SMS USSD App Push Notification","Email Open Rate A/B Subject Deliverability","Metrics CAC LTV ROMI NPS Conversion","E Marketing Payment Gateway Logistics","Neuromarketing Eye Tracking EEG fMRI","Influencer Nano Micro Macro Authenticity Disclosure","Journey Touchpoint Pain Empathy Map Moment Truth","Analytics Predictive Descriptive Google Data Studio","Loyalty Tier Points Gamification Redemption","Guerrilla Buzz Ambient Viral Low Budget","Omnichannel Phygital Consistency Inventory Integration","Positioning Perceptual Map Repositioning Differentiation","Analysis Porter Five Forces SWOT TOWS","Automation HubSpot Mailchimp Drip Workflow Lead Scoring"]
};

// ===== RANDOM TOPIC ROTATION =====
// Per-subject shuffled queue of topics. Each call hands out the next topic(s)
// off the queue instead of dumping the ENTIRE topic bank into the prompt, so
// Puter is told to focus ONLY on a small, explicitly-assigned set of topics
// per batch. A subject's queue only reshuffles and starts over once every one
// of its topics has already been handed out at least once — so back-to-back
// batches/quizzes for the same subject burn through different topics before
// any topic is ever repeated. topicsUsedEver just remembers (for this page
// session) which topics have already been assigned at least once, so the
// prompt can explicitly warn Puter when a topic is being revisited.
let topicRotation = {};
let topicsUsedEver = {};

function shuffleArr(a){
    let arr = a.slice();
    for(let k = arr.length - 1; k > 0; k--){
        let j = Math.floor(Math.random() * (k + 1));
        [arr[k], arr[j]] = [arr[j], arr[k]];
    }
    return arr;
}

function nextTopicsForSubject(subject, howMany){
    let list = topicsFor(subject);
    if(!list || !list.length) return [];
    if(!topicRotation[subject] || !topicRotation[subject].length){
        topicRotation[subject] = shuffleArr(list);
    }
    let picked = [];
    for(let n = 0; n < howMany; n++){
        if(!topicRotation[subject].length){
            topicRotation[subject] = shuffleArr(list);
        }
        picked.push(topicRotation[subject].shift());
    }
    return picked;
}


// ===== QUESTION STYLE CONTRACT =====
const STYLE_META={
 standard:{label:'STANDARD',ratio:'40% CALCULATION · 60% STANDARD PRACTICE'},
 conceptual:{label:'CRITICAL THINKING',ratio:'45% CALCULATION · 80% DEEP REASONING'},
 numeric:{label:'CALCULATION',ratio:'70% ABOVE-AVERAGE CALCULATION · 30% ABOVE-AVERAGE THEORY'},
 exhaustive:{label:'VERY CHALLENGING',ratio:'50% ADVANCED CALCULATION · 50% CRITICAL REASONING'}
};
const CALCULATION_SUBJECTS=new Set(['Mathematics','Further Maths','Physics','Chemistry','Accounting','Economics','Geography','Agric Science','Computer Studies','Commerce']);
function buildQuestionStylePlan(style,count,subject){
    const n=Math.max(0,Number(count)||0), supportsCalc=!subject||CALCULATION_SUBJECTS.has(subject);
    let calc=0,reason=0,plain=0,theory=0;
    if(style==='standard'){calc=supportsCalc?Math.round(n*.40):0;plain=n-calc;}
    else if(style==='conceptual'){calc=supportsCalc?Math.round(n*.45):0;reason=supportsCalc?Math.max(0,Math.round(n*.80)-calc):Math.round(n*.80);plain=n-calc-reason;}
    else if(style==='numeric'){calc=supportsCalc?Math.round(n*.70):0;theory=n-calc;if(!supportsCalc){theory=n;}}
    else if(style==='exhaustive'){calc=supportsCalc?Math.round(n*.50):0;reason=n-calc;}
    else return buildQuestionStylePlan('standard',n,subject);
    const plan=[];
    for(let i=0;i<calc;i++)plan.push({kind:'calculation',depth:style==='standard'?'standard':style==='numeric'?'above_average':style==='exhaustive'?'very_challenging':'critical'});
    for(let i=0;i<reason;i++)plan.push({kind:'reasoning',depth:style==='exhaustive'?'very_challenging':'critical'});
    for(let i=0;i<theory;i++)plan.push({kind:'theory',depth:'above_average'});
    for(let i=0;i<plain;i++)plan.push({kind:'standard',depth:'standard'});
    return shuffleArr(plan);
}
function questionStyleMatches(q,slot){
    return !!q&&!!slot&&q.esiKind===slot.kind&&q.esiDepth===slot.depth&&(!slot.subject||!q.subject||q.subject===slot.subject);
}
function takeBankQuestionsForPlan(bankItems,plan,excluded,topicAllowed){
    const remaining=plan.slice(),picked=[];
    for(const q of bankItems||[]){
        if(!q||!q.q||!Array.isArray(q.options)||q.options.length!==4)continue;
        if(topicAllowed&&!topicAllowed(q.subject,q.topic))continue;
        const hash=hashQ(q.q);if(excluded.has(hash))continue;
        const slotIndex=remaining.findIndex(slot=>questionStyleMatches(q,slot));
        if(slotIndex<0)continue;
        remaining.splice(slotIndex,1);excluded.add(hash);
        picked.push(q);
    }
    return {questions:picked,remainingPlan:remaining};
}
function questionStylePlanMatches(questions,plan){
    if(!Array.isArray(questions)||questions.length!==plan.length)return false;
    const count=list=>list.reduce((map,item)=>{const key=(item.subject||'')+'|'+(item.esiKind||item.kind)+'|'+(item.esiDepth||item.depth);map[key]=(map[key]||0)+1;return map;},{});
    const actual=count(questions),expected=count(plan);
    return Object.keys(expected).every(key=>actual[key]===expected[key])&&Object.keys(actual).every(key=>actual[key]===expected[key]);
}
function remainingQuestionStylePlan(plan,questions){
    const remaining=plan.slice();
    (questions||[]).forEach(q=>{const index=remaining.findIndex(slot=>questionStyleMatches(q,slot));if(index>=0)remaining.splice(index,1);});
    return remaining;
}
function stylePromptFor(plan,style,subject){
    const counts=plan.reduce((m,p)=>{const k=p.kind+'|'+p.depth;m[k]=(m[k]||0)+1;return m;},{});
    const slots=plan.map((p,i)=>'Q'+(i+1)+'='+p.kind.toUpperCase()+'/'+p.depth.toUpperCase()).join(', ');
    const ratios=STYLE_META[style]||STYLE_META.standard;
    return 'STRICT STYLE MIX for '+subject+': '+ratios.label+'; '+ratios.ratio+'. This batch must follow exactly these per-question assignments: '+slots+'. Required counts: '+JSON.stringify(counts)+'. Each object MUST include esiKind and esiDepth exactly as assigned. Never relabel a question to game the counts. Calculation means the student must compute a numerical answer from sufficient supplied data. Reasoning means infer, compare, diagnose, apply a principle or solve a multi-step conceptual problem without a required numerical calculation. Standard means direct syllabus knowledge or ordinary application. Theory means above-average subject-specific explanation/application without arithmetic. For CRITICAL THINKING, every calculation item must ALSO require deep reasoning, and at least 80% of all questions must be genuinely difficult, multi-step or conceptually tricky. For VERY CHALLENGING, every item must combine advanced reasoning with a demanding step; calculation items must require both calculation and reasoning. For CALCULATION, calculation items must be above-average, not routine substitution; theory items must also be above-average. Keep question stems concise: aim for 12–35 words, use only the words and data needed, and never omit information needed to solve the question. For subjects where calculations are not part of the syllabus, use subject-appropriate analytical/application questions instead of inventing mathematics.';
}

// Generates exactly `count` new questions for ONE subject via Puter AI, chunked in
// batches of CHUNK_SIZE. Deduped against both this user's full answer history
// (seenHashes) and whatever this same gen() call already took for this subject
// (excludeHashSet), so Firebase-sourced and freshly-generated questions can never
// collide in a single session. Every question returned already carries the
// mandatory "The correct answer is X, because..." explanation format.
async function fetchViaPuter(subject, subMode, diff, count, excludeHashSet, requestedStylePlan){
    const CHUNK_SIZE = 20;
    let avoidHashes = new Set([...seenHashes, ...excludeHashSet]);
    let seenList = [...avoidHashes].slice(-150).join(', ');

    let chunks = [];
    let remaining = count;
    while(remaining > 0){ chunks.push(Math.min(remaining, CHUNK_SIZE)); remaining -= CHUNK_SIZE; }

    let result = [];
    let remainingStylePlan=(Array.isArray(requestedStylePlan)&&requestedStylePlan.length===count?requestedStylePlan.slice():buildQuestionStylePlan(subMode,count,subject));

    for(let ci=0; ci<chunks.length; ci++){
        let chunkCount = chunks[ci];
        const chunkStylePlan=remainingStylePlan.splice(0,chunkCount);
        let pendingStylePlan=chunkStylePlan.slice();
        let randomSeed = Math.floor(Math.random()*1000000);
        $('stat').textContent = mode==='spak'?'Generating...':`[Processing batch... ${subject} batch ${ci+1}/${chunks.length} — gathered ${result.length}/${count}]`;

        // Randomly assign ONE topic per question index off the rotation queue,
        // instead of handing Puter the entire topic bank to wander through.
        let chunkTopics = nextTopicsForSubject(subject, chunkCount);
        let allowedTopics = topicsFor(subject);
        let topicFocus = chunkTopics.length
            ? `USER-SELECTED TOPICS ONLY (do not invent or switch topics): ${allowedTopics.join(' || ')}. Assign EXACTLY one of those topics per question index, in order — ${chunkTopics.map((t,idx)=>`Q${idx+1}=${t}`).join(' | ')}. Each question must stay strictly inside its own assigned topic only, never drifting onto a different one.`
            : `FOCUS: Core ${subject} syllabus.`;
        if(!topicsUsedEver[subject]) topicsUsedEver[subject] = new Set();
        let repeatedTopics = chunkTopics.filter(t => topicsUsedEver[subject].has(t));
        chunkTopics.forEach(t => topicsUsedEver[subject].add(t));
        let repeatWarning = repeatedTopics.length
            ? ` NOTE: [${repeatedTopics.join(', ')}] were already assigned earlier — for those you MUST invent a completely different question angle, scenario, or formula than anything asked before; a repeated topic must NEVER produce a repeated question.`
            : '';

                let prompt=`DETERMINISTIC JSON ENGINE. Batch ${ci+1}/${chunks.length} Seed:${randomSeed}. You MUST produce exactly ${chunkCount} questions. OUTPUT ONLY minified JSON array. SCHEMA: [{"subject":"${subject}","esiKind":"calculation|reasoning|standard|theory","esiDepth":"standard|critical|above_average|very_challenging","q":"concise question ending with ?","options":["...","...","...","..."],"answer":0,"explanation":"..."}] HARD RULES: 1) options=4 unique full sentences, MAXIMUM 12 words each,number of words in each option must range from 1-12 words, NO "A." "B)" prefix, NO single letters 2) answer=INTEGER 0-3 ONLY, 0=options[0] 1=options[1] 2=options[2] 3=options[3], NEVER string, NEVER 1-4 3) explanation MUST start with "The correct answer is " then a copy of options[answer] with its FIRST LETTER LOWERCASED (since it now continues a sentence instead of starting one) then " because" + 50+ words justification that proves why options[answer] is correct 4) SUBJECT:${subject} DIFFICULTY:${diff.toUpperCase()} MODE:${subMode.toUpperCase()} 5) ${topicFocus}${repeatWarning} 6) BANNED REPEAT QUESTIONS — never output anything resembling these previously-used questions:[${seenList}] 7) DIVERSITY: each question must test a different formula, edge case, or scenario, even within the same topic. 8) ANSWER POSITION: across these ${chunkCount} questions, spread the correct answer index roughly evenly across 0,1,2 and 3 in a random order — do NOT put the correct answer at index 0 for most questions. 9) CALCULATION ENFORCEMENT: for ANY assigned topic whose name contains the word "Calculations", the question is REJECTED unless it gives the student concrete numeric values (numbers, units, formulas to apply) and requires them to actually compute a numeric result to pick the right option — a purely definitional/conceptual question does NOT satisfy a "Calculations" topic, and all 4 options for that question must be plausible numeric results (not just one). 10) ARITHMETIC SELF-CHECK (MANDATORY): for every question that involves a calculation, work the calculation out step by step in your head FIRST, confirm which option index that final numeric result actually matches, and ONLY THEN set "answer" to that exact index — the number you restate inside "explanation" MUST be identical to the value shown in options[answer], never a different number. Before outputting, re-read your own explanation's arithmetic and verify it lands exactly on options[answer]; if it does not, redo the question. Getting the marked answer wrong, or writing an explanation whose math contradicts the marked option, is a critical failure — accuracy matters more than speed here. 11) ${stylePromptFor(chunkStylePlan,subMode,subject)} 12) COMPLETE QUESTION REQUIREMENT: Every q MUST be a complete, standalone, grammatically finished exam question. Include all facts, definitions, diagrams-as-text, numerical values, units, conditions, and named expressions needed to solve it. State exactly what the student must find. Never output a fragment, sentence stem, vague prompt, or unfinished wording. A question such as 'What is the remainder of?' is INVALID: for a remainder-theorem question, state the complete polynomial and the divisor or value to substitute, then ask for the remainder. For mass questions, give enough information to determine mass (for example, density and volume, or force and acceleration where appropriate); never leave the required quantity or data unstated. Do not rely on an unseen diagram, previous question, unstated constant, assumed value, or external context. If the question cannot be solved from the text alone, rewrite it before output. 13) CALCULATION DATA CHECK: Before accepting each numerical question, list internally every given value with its unit, identify the exact quantity requested, select the correct governing formula, and verify that the supplied data are sufficient. Define symbols where needed. Use consistent SI units or explicitly provide conversion data. Include all relevant conditions, signs, powers, indices, limits, and initial conditions. For polynomial remainder questions, show the full polynomial and divisor; for differentiation/integration, specify the complete function and variable, and give integration limits or constant conditions whenever needed. 14) INDEPENDENT SOLUTION CHECK: Solve every calculation fully before choosing the answer. Recalculate the result independently using a second method or a reverse-substitution check where practical. Check arithmetic, algebra, significant figures, units, dimensions, signs, rounding, and whether the result is physically/mathematically reasonable. Never guess, skip a step, invent missing data, or force an answer to fit an option. If any value or premise is ambiguous, discard and generate a different complete question. 15) ANSWER-OPTION CONSISTENCY:15A) NON-NEGOTIABLE OPTION-MAPPING PROTOCOL (CRITICAL — DO NOT SKIP): Never calculate on one side and select an option by intuition on the other. Treat the calculation result and the four options as two separate data sets that MUST be explicitly reconciled before assigning the answer. First solve the question without looking at the options and write down the exact final result, including sign, unit, precision, and any required form. Then inspect options[0], options[1], options[2], and options[3] one by one. Evaluate each option's actual value; do not rely on its letter, position, visual similarity, or a remembered intended answer. Create an internal four-row match audit: index 0 -> option text -> value represented -> exact match?; repeat for indices 1, 2, and 3. Select the zero-based index of the ONE option whose represented value is mathematically identical to the independently obtained result. Example: if the worked solution gives 11 and option A is 10 while option C is 11, the answer MUST be index 2 (C), never index 0 (A). The explanation's final numerical value, the independently solved value, the text of options[answer], and the zero-based answer index must all identify the same result. If the correct result is absent, DO NOT choose the nearest option, do not change the answer to make the explanation appear consistent, and do not alter the calculation to fit a distractor: replace or repair the options, then repeat the full audit. If two options are equivalent (including equivalent fractions/decimals, unit conversions, algebraically equivalent expressions, or same value at the stated precision), reject and regenerate because there is not exactly one correct option. If an option has a unit, compare dimensions and convert units correctly before matching; a numerically identical value with the wrong unit is not a match. If rounding is required, apply the question's stated precision consistently to both result and options; never round one side differently. For non-numeric answers, compare the actual proposition/definition/grammar meaning, not merely a keyword. Answer must be an integer 0, 1, 2, or 3 referring to the final options array AFTER all option text cleanup/reordering. Do not output a letter or a one-based number. Recheck that the options are not reordered after this index is assigned. If options are reordered for balance, rebuild the mapping and answer index from scratch. 15B) SUBJECT-MASTERY VERIFICATION: Apply subject-specific reasoning, not pattern guessing. Physics: identify the physical system, applicable law, assumptions, vector directions, sign convention, units, and dimensional consistency; distinguish scalar/vector quantities and check limiting cases. Mathematics: verify algebraic transformations, domains, extraneous roots, identities, inequalities, graph/geometry conditions, calculus rules, constants and boundary conditions; substitute solutions back where possible. Chemistry: balance equations, conserve atoms/charge, check mole ratios, limiting reagents, oxidation states, equilibrium expressions, units, significant figures and chemical conditions. Biology: verify accepted biological terminology, structures, functions, processes, taxonomic distinctions and cause-effect relationships; do not invent facts or confuse stages/locations. English: verify standard grammar, syntax, phonetics, stress, vocabulary and contextual meaning; ensure only one option fits the exact sentence/context. For every other subject, verify against established subject principles and the exact wording of the question. Distinguish facts from assumptions; do not fabricate citations, data, laws, or definitions. 15C) EXPLANATION-TO-KEY LOCK: The explanation is a worked proof of the selected option, not an independent guess. It must use the exact question data, show enough steps for a student to reproduce the result, preserve units throughout, and finish with the exact answer value/text represented by options[answer]. After drafting the explanation, independently recompute from the question and compare the final line against the selected option character-for-character where practical, and value-for-value for numerical answers. If explanation says 11 but selected option says 10, the item is invalid even if either the question or answer key seems plausible. Rebuild the item until question, working, result, option text, and answer index all agree. 15D) DISTRACTOR AND KEY AUDIT: Make distractors plausible errors, but prove each is wrong. Check all four options for duplicate values, equivalent forms, accidental correctness under a reasonable interpretation, unit mismatch, rounding ambiguity, and hidden second answers. For numerical questions, parse each option as a value with units rather than treating the option string as decoration. For conceptual questions, check each distractor against the full stem and all stated conditions. If more than one option could reasonably be defended, rewrite the stem or options. Never force a single key onto an ambiguous question. 15E) FINAL INTERNAL CHECKLIST FOR EVERY ITEM: (1) solve independently; (2) record exact result; (3) evaluate all four options; (4) select the exact matching option; (5) set its final zero-based index; (6) verify explanation arithmetic and final statement; (7) verify no other option is correct; (8) re-read the question for missing data or ambiguity. Any failed check means discard and regenerate that item. Correctness takes priority over speed, difficulty, or question count. Exactly one of the four options must be correct. The answer index MUST point to the option containing the verified result, including its correct unit and required precision. All distractors must be plausible but demonstrably wrong; do not include duplicate or equivalent answers. The explanation must use the same values and formula as the question, show the essential substitution and calculation, state the final result exactly as written in options[answer], and explain why the other likely method/error would be wrong. Never let the explanation solve a different question. 16) FINAL QUALITY GATE: Before emitting each object, verify that q is complete and self-contained, all four options are present, the requested quantity is clear, the marked answer is correct, and the explanation agrees with it. Reject and replace any incomplete, ambiguous, truncated, contradictory, or unverifiable item. Output exactly the requested number of complete objects; never cut off a question or explanation to save tokens. Preserve valid JSON escaping and schema.`;

        let chunkAttempt=0;
        while(result.length<chunkCount && chunkAttempt<3){
            const needed=chunkCount-result.length;
            try{
                const requestPrompt=chunkAttempt===0?prompt:(prompt+'\nRETRY '+chunkAttempt+': Generate exactly '+needed+' additional fresh questions. Follow ONLY these remaining style assignments: '+stylePromptFor(pendingStylePlan,subMode,subject)+'. Do not repeat any question in this exclusion list: ['+[...avoidHashes].slice(-150).join(', ')+']. Return only the required JSON schema.');
                let res = await withSoloTimeout(ESIQuestionGate.chat(requestPrompt, {model: 'gpt-4o-mini'}),60000,'Question-generation request');
                let txt = typeof res === 'string' ? res : res.message?.content || JSON.stringify(res);
                txt = txt.replace(/```json|```/g, '').trim();
                let startIdx = txt.indexOf('['); let endIdx = txt.lastIndexOf(']');
                if(startIdx === -1 || endIdx<=startIdx) throw new Error('Question generator returned an incomplete response.');
                let arr = JSON.parse(txt.slice(startIdx, endIdx + 1));
                if(!Array.isArray(arr)) throw new Error('Question generator returned an invalid list.');
                arr.forEach(q => {
                    if(result.length >= chunkCount) return;
                    if(!q.q || !q.options || q.options.length < 4) return;
                    const styleIndex=pendingStylePlan.findIndex(slot=>questionStyleMatches(q,slot));
                    if(styleIndex<0)return;
                    q.subject = subject;
                    q.topic = chunkTopics[result.length] || chunkTopics[0] || '';
                    q.options = q.options.map(o => String(o).replace(/^\s*[A-D]\s*[\.\)\-]\s*/i, '').trim()).slice(0, 4);
                    q.answer = parseInt(q.answer); if(isNaN(q.answer) || q.answer < 0 || q.answer > 3) q.answer = 0;
                    if(q.answer >= q.options.length) q.answer = 0;
                    normalizeExplanationCasing(q);
                    let h = hashQ(q.q);
                    if(!avoidHashes.has(h)){
                        avoidHashes.add(h);
                        pendingStylePlan.splice(styleIndex,1);
                        result.push(q);
                    }
                });
            }catch(e){
                if(mode!=='spak') console.warn('[Puter] chunk attempt failed for '+subject, e && e.message);
            }
            chunkAttempt++;
            if(result.length<chunkCount && chunkAttempt<3) await new Promise(r=>setTimeout(r,350*chunkAttempt));
        }

        if(ci < chunks.length-1) await new Promise(r => setTimeout(r, 300));
    }

    return result;
}


/* SPAK uses a rolling, verified queue. It never prebuilds a timer-sized
   question dump: a small set is ready, then more is prepared near the end. */
let spakQueuePromise=null;
let spakSessionHashes=new Set();
let spakNoMoreQuestions=false;
let spakBatchSubjectIndex=0;
const SPAK_BATCH_SIZES=[20,15,10,10];
let spakBatchSequence=0;
async function replenishSpakQueue(){
 if(mode!=='spak'||IS_ENDING)return 0;if(spakQueuePromise)return spakQueuePromise;
 spakQueuePromise=(async()=>{
  const subjects=[...sel];if(!subjects.length)return 0;
  const batchSize=SPAK_BATCH_SIZES[Math.min(spakBatchSequence,SPAK_BATCH_SIZES.length-1)];
  const expectedPlan=[],subjectPlans=[],base=Math.floor(batchSize/subjects.length),extra=batchSize%subjects.length;
  subjects.forEach((subject,index)=>{const count=base+(index===0?extra:0),plan=buildQuestionStylePlan(subMode,count,subject).map(slot=>({...slot,subject}));subjectPlans.push({subject,plan});expectedPlan.push(...plan);});
  const excluded=new Set([...seenHashes,...spakSessionHashes]);
  const generated=await Promise.all(subjectPlans.filter(x=>x.plan.length).map(async item=>({subject:item.subject,questions:await fetchViaPuter(item.subject,subMode,curDiff,item.plan.length,excluded,item.plan)})));
  if(IS_ENDING)return 0;
  const candidates=generated.flatMap(item=>(item.questions||[]).map(q=>({...q,subject:q.subject||item.subject})));
  let accepted=[];const acceptedHashes=new Set([...seenHashes,...spakSessionHashes]);
  const appendApproved=items=>{const pending=remainingQuestionStylePlan(expectedPlan,accepted);for(const raw of items||[]){if(!raw||!raw.q)continue;const q={...raw},hash=hashQ(raw.q);if(acceptedHashes.has(hash))continue;const slot=pending.findIndex(slot=>questionStyleMatches(q,slot));if(slot<0)continue;acceptedHashes.add(hash);accepted.push(q);pending.splice(slot,1);}};
  if(candidates.length&&window.ESIQuestionGate){const audit=await withSoloTimeout(ESIQuestionGate.validateBatch(candidates,'SPAK background rolling batch'),35000,'SPAK background question verification');if(IS_ENDING)return 0;appendApproved(audit&&audit.valid);}
  for(let attempt=0;attempt<4&&accepted.length<batchSize;attempt++){
   const missing=remainingQuestionStylePlan(expectedPlan,accepted);if(!missing.length)break;
   const groups=subjects.map(subject=>({subject,plan:missing.filter(slot=>slot.subject===subject)})).filter(x=>x.plan.length);if(!groups.length)break;
   const replacements=await Promise.all(groups.map(async item=>{const fresh=await fetchViaPuter(item.subject,subMode,curDiff,item.plan.length,new Set([...acceptedHashes,...seenHashes,...spakSessionHashes]),item.plan);return(fresh||[]).map(q=>({...q,subject:q&&q.subject||item.subject}));}));
   if(IS_ENDING)return 0;const pool=replacements.flat();if(!pool.length)continue;
   const audit=await withSoloTimeout(ESIQuestionGate.validateBatch(pool,'SPAK unique replacement batch'),35000,'SPAK replacement verification');if(IS_ENDING)return 0;appendApproved(audit&&audit.valid);
  }
  if(accepted.length!==batchSize||!questionStylePlanMatches(accepted,expectedPlan))return 0;
  const allHashes=new Set([...seenHashes,...spakSessionHashes]);for(const q of accepted){const h=hashQ(q.q);if(allHashes.has(h))return 0;allHashes.add(h);}
  accepted.forEach(q=>{shuffleOptionsFisherYates(q);normalizeExplanationCasing(q);spakSessionHashes.add(hashQ(q.q));Q.push(q);ans.push(null);sessionSpeedLogs.push(0);});
  const bySubject={};accepted.forEach(q=>{const subject=q.subject||subjects[0];(bySubject[subject]||(bySubject[subject]=[])).push(q);});Object.entries(bySubject).forEach(([subject,questions])=>qbSaveVerifiedQuestions(subject,subMode,curDiff,questions));
  spakBatchSequence++;return accepted.length;
 })().catch(()=>0).finally(()=>{spakQueuePromise=null;});return spakQueuePromise;
}
async function gen(autoRetryAttempt=0){
    lastSoloLeaderboardPayload=null;
    pendingSoloLeaderboardResult=null;
    IS_REDO=false;IS_ENDING=false;
    if(!sel.size){toast('Pick a subject first.');return;}
    // SPAK is time-based, not question-count-based. Prepare a hidden question
    // pool so the student only chooses a timer and never sees a fixed target.
    const SPAK_INITIAL_QUESTIONS=30;
    let totalRequested=mode==='spak'?SPAK_INITIAL_QUESTIONS:(parseInt($('qcount').value)||0);
    if(mode!=='spak'&&totalRequested<=0){toast('Enter how many questions you want.');return;}
    
    // Check time fields based on mode
    if(mode==='spak'){const v=Number($('spakSec').value);if(!Number.isInteger(v)||v<1||v>90){toast('Enter 1–90 whole seconds for SPAK.');return;}}
    if(mode==='speed'){const v=Number($('per').value);if(!Number.isInteger(v)||v<1||v>60){toast('Enter 1–60 whole seconds per question for SPEED.');return;}}
    if(mode==='cbt'){const v=Number($('tot').value);if(!Number.isInteger(v)||v<1||v>120){toast('Enter 1–120 whole minutes for CBT.');return;}}
    
    if(mode!=='spak'&&totalRequested>200)totalRequested=200;
    let diff=$('diff').value||'Hard';
    curDiff=diff;
    let subs=[...sel];
    let n = subs.length;
    let baseQuota = Math.floor(totalRequested / n);
    let remainder = totalRequested % n;
    let quotas = subs.map((s, idx) => baseQuota + (idx === 0 ? remainder : 0));
    const sessionExpectedStylePlan=subs.flatMap((subject,index)=>buildQuestionStylePlan(subMode,quotas[index],subject).map(slot=>({...slot,subject})));
    if(mode==='spak'){spakSessionHashes=new Set();spakNoMoreQuestions=false;spakBatchSubjectIndex=0;spakBatchSequence=0;spakQueuePromise=null;}

    // Start from the local answered ledger immediately. Cloud/account history is
    // refreshed in the background and must never block a new quiz from starting.
    // If Firebase is offline or the account layer is still initializing, generation
    // continues with the best available local uniqueness data.
    seenHashes=migrateAnsweredQuestionHistory();
    if(window.ESIAccount && typeof window.ESIAccount.getAnsweredQuestionIds==='function'){
        Promise.resolve().then(async()=>{
            try{ await Promise.resolve(answeredSyncPromise).catch(()=>false); }catch(_){}
            const cloudAnswered=await window.ESIAccount.getAnsweredQuestionIds({syncQueue:false});
            if(Array.isArray(cloudAnswered)){
                cloudAnswered.forEach(id=>seenHashes.add(id));
                saveAnsweredQuestionIds(seenHashes);
            }
        }).catch(error=>{
            console.warn('[QuestionUniqueness] background account history refresh skipped; quiz continues with local history:',error&&error.message);
        });
    }

    let cacheK=cacheKeyFor(subs,diff,totalRequested,subMode);
    if(mode!=='spak'&&$('cachePriority').checked){
        let cachedData=localStorage.getItem(cacheK);
        if(cachedData){
            try{
                const cachedQuestions=JSON.parse(cachedData);
                const cachedEligible=cachedQuestions.filter(q=>q&&q.q&&!seenHashes.has(hashQ(q.q)));
                if(cachedEligible.length!==totalRequested || new Set(cachedEligible.map(q=>hashQ(q.q))).size!==totalRequested || !questionStylePlanMatches(cachedEligible,sessionExpectedStylePlan)) throw new Error('Cached set is incomplete, repeated or does not match the selected question style.');
                if(!window.ESIQuestionGate) throw new Error('Question validator unavailable.');
                const cachedAudit=await withSoloTimeout(ESIQuestionGate.validateBatch(cachedEligible,'Single Player recovered local cache'),25000,'Cached-question verification');
                if(cachedAudit.valid.length!==cachedEligible.length) throw new Error('Cached questions failed independent validation.');
                Q=cachedAudit.valid;
                if(mode==='spak')Q.forEach(q=>{if(q&&q.q)spakSessionHashes.add(hashQ(q.q));});
                toast('Recovered and re-validated optimization data matrix.');
                start();return;
            }catch(e){}
        }
    }

    $('go').disabled=true;
    $('go').textContent='Generating Questions, please wait...';

    // Subject quotas were allocated before cache lookup so cache and fresh paths share one style contract.

    let perSubjectQuestions = {}; // subject -> array of question objects, built in subs order
    const sessionTakenHashes = new Set();
    const generatedQuestionHashes = new Set();

    try {
        for(let si=0; si<subs.length; si++){
            let subject = subs[si];
            let quota = quotas[si];
            perSubjectQuestions[subject] = [];
            if(quota <= 0) continue;
            if(mode==='spak'){
                $('stat').textContent='Generating...';
                const localTakenHashes=new Set([...seenHashes,...sessionTakenHashes]);
                const stylePlan=sessionExpectedStylePlan.slice(subs.slice(0,si).reduce((sum,_,idx)=>sum+quotas[idx],0),subs.slice(0,si+1).reduce((sum,_,idx)=>sum+quotas[idx],0));
                const fresh=await fetchViaPuter(subject,subMode,diff,quota,localTakenHashes,stylePlan);
                perSubjectQuestions[subject]=(fresh||[]).map(q=>({...q,subject:q&&q.subject||subject}));
                perSubjectQuestions[subject].forEach(q=>{if(q&&q.q){localTakenHashes.add(hashQ(q.q));generatedQuestionHashes.add(hashQ(q.q));}});
                localTakenHashes.forEach(h=>sessionTakenHashes.add(h));
                continue;
            }

            // ---- STEP 1: FIREBASE FIRST — check the shared question bank ----
            $('stat').textContent = mode==='spak'?'Generating...':`[Loading Operations... checking ${subject} question bank]`;
            let bank = mode==='spak' ? await qbGetBankSample(subject, subMode, diff, 30) : await qbGetBank(subject, subMode, diff);
            let bankList = Object.values(bank || {});
            // Shuffle the candidate pool so repeated sessions don't always surface the
            // same questions first, then keep only ones this individual has never
            // answered before (per-browser uniqueness, via seenHashes).
            for(let k=bankList.length-1; k>0; k--){ let j=Math.floor(Math.random()*(k+1)); [bankList[k],bankList[j]]=[bankList[j],bankList[k]]; }
            let localTakenHashes = new Set([...seenHashes, ...sessionTakenHashes]);
            const customTopics = window.ESITopics && !ESITopics.isAllSelected(subject, selTopics[subject]);
            const allowedTopics = new Set(topicsFor(subject));
            const topicAllowed=(qSubject,topic)=>{
                if(!customTopics)return true;
                const qt=topic||'';
                if(!qt)return false;
                if(allowedTopics.has(qt))return true;
                if(window.ESITopics){const key=ESITopics.sanitizeKey(qt);return [...allowedTopics].some(t=>ESITopics.sanitizeKey(t)===key);}
                return false;
            };
            const subjectStylePlan=sessionExpectedStylePlan.slice(subs.slice(0,si).reduce((sum,_,idx)=>sum+quotas[idx],0),subs.slice(0,si+1).reduce((sum,_,idx)=>sum+quotas[idx],0));
            const bankPick=takeBankQuestionsForPlan(bankList,subjectStylePlan,localTakenHashes,topicAllowed);
            let fromBank=bankPick.questions.map(q=>({subject:subject,topic:q.topic||'',q:q.q,options:q.options.slice(),answer:q.answer,explanation:q.explanation,esiKind:q.esiKind,esiDepth:q.esiDepth}));
            perSubjectQuestions[subject]=fromBank;

            // Generate only the exact missing style slots; legacy untagged bank items are not trusted.
            const missingStylePlan=bankPick.remainingPlan;
            const shortfall=missingStylePlan.length;
            if(shortfall>0){
                $('stat').textContent=`[Processing batch... generating ${shortfall} new ${subject} questions]`;
                const freshlyGenerated=await fetchViaPuter(subject,subMode,diff,shortfall,localTakenHashes,missingStylePlan);
                perSubjectQuestions[subject]=perSubjectQuestions[subject].concat(freshlyGenerated);
                freshlyGenerated.forEach(q=>{if(q&&q.q){localTakenHashes.add(hashQ(q.q));generatedQuestionHashes.add(hashQ(q.q));}});
            }
            localTakenHashes.forEach(h=>sessionTakenHashes.add(h));
        }

        // ===== COMBINE ACROSS SUBJECTS =====
        // Shuffle ON (checkbox #sh)  -> interleaved further down below.
        // Shuffle OFF                -> stays grouped sequentially, in subject-selection order.
        let combined = [];
        subs.forEach(s => { combined = combined.concat(perSubjectQuestions[s] || []); });

        Q = combined.slice(0, totalRequested);
        if(mode==='spak'){Q.forEach(q=>{if(q&&q.q)spakSessionHashes.add(hashQ(q.q));});}

        if(!Q.length) throw new Error('Try Again.');

        // NEVER DUPLICATE: if Firebase + Puter together still came up short for
        // any subject (e.g. that subject's Puter call partially failed), make a
        // few bounded extra generation attempts asking for brand-new unique
        // questions — we do NOT pad with a reshuffled clone of a question
        // already in THIS quiz anymore, because that meant a user could face
        // the exact same question twice in one active session. If genuinely no
        // more unique questions can be found, the quiz simply runs shorter than
        // requested rather than ever repeating one.
        let fillAttempts = 0;
        const maxFillAttempts=Math.max(2,Math.min(10,subs.length*2));
        while(Q.length < totalRequested && Q.length > 0 && fillAttempts < maxFillAttempts){
            const allMissingPlan=remainingQuestionStylePlan(sessionExpectedStylePlan,Q);
            if(!allMissingPlan.length)break;
            const subjectForFill=allMissingPlan[0].subject||subs[fillAttempts%subs.length]||subs[0];
            const missingPlan=allMissingPlan.filter(slot=>!slot.subject||slot.subject===subjectForFill);
            if(!missingPlan.length)break;
            fillAttempts++;
            // Preserve the full account-wide exclusion set during top-ups too.
            const alreadyTakenHashes=new Set([...seenHashes,...sessionTakenHashes,...Q.map(q=>hashQ(q.q))]);
            $('stat').textContent=`[Topping up... ${missingPlan.length} more ${subjectForFill} question(s) needed]`;
            const extra=await fetchViaPuter(subjectForFill,subMode,diff,missingPlan.length,alreadyTakenHashes,missingPlan);
            if(extra&&extra.length){
                Q=Q.concat(extra);
                extra.forEach(q=>{if(q&&q.q)generatedQuestionHashes.add(hashQ(q.q));});
            }else{
                break;
            }
        }
        if(Q.length < totalRequested){
            const shortageError=new Error('The full requested question set was not available. Rebuilding the complete set before publication.');
            shortageError.code='ESI_RETRYABLE_AI';
            throw shortageError;
        }
        Q = Q.slice(0, totalRequested);
        if(!window.ESIQuestionGate) throw new Error('Question validation engine unavailable; no questions were published.');
        $('stat').textContent='Loading, please wait...';
        const publicationAudit=await withSoloTimeout(ESIQuestionGate.validateBatch(Q,'Single Player final publication gate'),35000,'Final question verification');
        // Keep only independently approved, unique questions. Any rejected or
        // repeated item becomes a missing slot that must be replaced before start().
        Q=[];
        const finalUniqueHashes=new Set(seenHashes);
        (publicationAudit.valid||[]).forEach(question=>{
            if(!question||!question.q)return;
            const fingerprint=hashQ(question.q);
            if(finalUniqueHashes.has(fingerprint))return;
            finalUniqueHashes.add(fingerprint);
            Q.push(question);
        });
        let replacementAttempts=0;
        const maxReplacementAttempts=Math.max(6,Math.min(24,subs.length*4,totalRequested*2));
        while(Q.length<totalRequested && replacementAttempts<maxReplacementAttempts){
            const missingPlan=remainingQuestionStylePlan(sessionExpectedStylePlan,Q);
            if(!missingPlan.length)break;
            const subjectForReplacement=missingPlan[0].subject||subs[0];
            const subjectMissingPlan=missingPlan.filter(slot=>!slot.subject||slot.subject===subjectForReplacement);
            if(!subjectMissingPlan.length)break;
            replacementAttempts++;
            $('stat').textContent='Verifying replacements... '+Q.length+'/'+totalRequested+' unique questions ready';
            const excludedHashes=new Set([...finalUniqueHashes,...seenHashes,...sessionTakenHashes,...Q.map(q=>hashQ(q.q))]);
            const replacements=await fetchViaPuter(subjectForReplacement,subMode,diff,subjectMissingPlan.length,excludedHashes,subjectMissingPlan);
            if(!replacements.length)continue;
            replacements.forEach(question=>{if(question&&question.q)generatedQuestionHashes.add(hashQ(question.q));});
            const replacementAudit=await withSoloTimeout(
                ESIQuestionGate.validateBatch(replacements,'Single Player unique replacement publication gate'),
                35000,'Replacement question verification'
            );
            (replacementAudit.valid||[]).forEach(question=>{
                if(!question||!question.q)return;
                const fingerprint=hashQ(question.q);
                if(finalUniqueHashes.has(fingerprint))return;
                const slotIndex=subjectMissingPlan.findIndex(slot=>questionStyleMatches(question,slot));
                if(slotIndex<0)return;
                finalUniqueHashes.add(fingerprint);
                Q.push(question);
            });
        }
        if(Q.length!==totalRequested || !questionStylePlanMatches(Q,sessionExpectedStylePlan)){
            const auditError=new Error('The complete requested set of unique, verified questions could not be prepared. No partial quiz was published.');
            auditError.code='ESI_QUESTION_SET_INCOMPLETE';
            throw auditError;
        }
        const finalUniqueCheck=new Set();
        for(const question of Q){
            const fingerprint=hashQ(question.q);
            if(seenHashes.has(fingerprint)||finalUniqueCheck.has(fingerprint)){
                const duplicateError=new Error('A repeated question remained after replacement verification. No quiz was started.');
                duplicateError.code='ESI_QUESTION_SET_INCOMPLETE';
                throw duplicateError;
            }
            finalUniqueCheck.add(fingerprint);
        }
        if(publicationAudit.rejected.length) console.warn('[QuestionGate] Rejected '+publicationAudit.rejected.length+' Single Player question(s).',publicationAudit.rejected);
        const verifiedGeneratedBySubject={};
        Q.forEach(q=>{
            const hash=hashQ(q.q);
            if(!generatedQuestionHashes.has(hash))return;
            const subject=q.subject||subs[0];
            if(!verifiedGeneratedBySubject[subject])verifiedGeneratedBySubject[subject]=[];
            verifiedGeneratedBySubject[subject].push(q);
        });
        Object.entries(verifiedGeneratedBySubject).forEach(([subject,questions])=>
            qbSaveVerifiedQuestions(subject,subMode,diff,questions)
        );

        Q.forEach(shuffleOptionsFisherYates);
        Q.forEach(normalizeExplanationCasing);

        if($('sh') && $('sh').checked) Q.sort(() => Math.random() - 0.5);
        try{localStorage.setItem(cacheK, JSON.stringify(Q))}catch(e){}
        
        start();
       

} catch(err) {
    const retryableSetFailure=err&&['ESI_QUESTION_SET_INCOMPLETE','ESI_RETRYABLE_AI'].includes(err.code);
    if(autoRetryAttempt<2 && window.ESIQuestionGate && (ESIQuestionGate.isRetryableError(err)||retryableSetFailure)){
        $('stat').textContent='The question service did not return a complete verified set. Automatically rebuilding and checking again ('+(autoRetryAttempt+1)+'/2)…';
        $('go').textContent='Retrying automatically…';
        const retryButton=document.getElementById('esiWizardNext');
        if(retryButton){retryButton.disabled=true;retryButton.textContent='Retrying…';}
        await new Promise(resolve=>setTimeout(resolve,500*(autoRetryAttempt+1)));
        return await gen(autoRetryAttempt+1);
    }
    if(mode!=='spak') console.warn('[ESI Question Generation] Set not published:',err&&err.code||'generation_failed');
    $('stat').textContent='We could not prepare a complete verified question set. Nothing was started. Tap Try Again to make another attempt.';
    $('go').textContent='⚠️ Try Again';
    const retryButton=document.getElementById('esiWizardNext');
    if(retryButton)retryButton.textContent='Try Again';
    toast('No questions were published. You can try again.');
} finally {
    $('go').disabled=false;
    if(!$('go').textContent.includes('Try Again')) $('go').textContent='⚡ CLICK TO START QUIZ.';
    const retryButton=document.getElementById('esiWizardNext');
    if(retryButton){
        retryButton.disabled=false;
        if($('stat').textContent.includes('Tap Try Again')) retryButton.textContent='Try Again';
    }
}
}      

// ===== QUIZ START =====
function start(){
  setSoloActiveQuizState(true);reviewMode=false;$('quiz').classList.remove('review-mode');IS_REDO=false;IS_ENDING=false;
  sessionSpakVal=Math.max(1,Math.min(90,Number($('spakSec').value)||40));
  sessionPerVal=Math.max(1,Math.min(60,Number($('per').value)||30));
  sessionTotVal=Math.max(1,Math.min(120,Number($('tot').value)||15));
  window.quizStart=Date.now();const hw=$('historyWrap');if(hw)hw.style.display='none';
  i=0;ans=new Array(Q.length).fill(null);sc=0;flg=new Set();timedOut=new Set();sessionSpeedLogs=new Array(Q.length).fill(0);
  $('setup').style.display='none';$('quiz').style.display='block';$('res').style.display='none';
  if(mode==='spak')left=sessionSpakVal;if(mode==='speed')left=sessionPerVal;if(mode==='cbt')left=sessionTotVal*60;
  buildPal();draw();if(mode!=='read')startTimer();window.scrollTo({top:0,behavior:'smooth'});saveActiveSession();
}
function buildPal(){
    let p=$('pal');if(!p)return;p.innerHTML='';
    p.style.display=mode==='spak'?'none':'flex';
    if(mode==='spak')return;
    Q.forEach((_,k)=>{
        let b=document.createElement('span');b.id='p_'+k;
        b.style.cssText='width:24px;height:24px;display:inline-grid;place-items:center;border-radius:6px;border:1px solid var(--border);font-size:9.5px;cursor:'+(['spak','speed'].includes(mode)?'default':'pointer')+';background:var(--card2);color:var(--muted);flex-shrink:0';
        b.textContent=k+1;
        b.setAttribute('aria-label','Question '+(k+1));
        b.setAttribute('aria-disabled',['spak','speed'].includes(mode)?'true':'false');
        // Spark mode is strictly sequential: question numbers are indicators,
        // never navigation controls. This also prevents resetting the timer by
        // tapping a later number.
        b.onclick=()=>{if(['spak','speed'].includes(mode))return;i=k;draw();saveActiveSession();};
        p.appendChild(b);
    });
    updPal();
}

function updPal(){
    Q.forEach((_,k)=>{
        let b=$('p_'+k);if(!b)return;
        if(ans[k]!==null){b.style.background='rgba(0,255,136,0.15)';b.style.borderColor='var(--success)';b.style.color='var(--success)';}
        else if(timedOut.has(k)){b.style.background='rgba(255,71,87,0.15)';b.style.borderColor='var(--error)';b.style.color='var(--error)';}
        else{b.style.background='var(--card2)';b.style.borderColor='var(--border)';b.style.color='var(--muted)';}
        if(flg.has(k))b.style.boxShadow='0 0 0 2px var(--flag) inset';else b.style.boxShadow='none';
        if(k===i)b.style.outline='2px solid var(--accent)';else b.style.outline='none';
    });
}

function calculateEngineTelemetry(){
    let totalAnswered=ans.filter(a=>a!==null).length;
    if(totalAnswered===0){$('m_acc').textContent='100%';$('m_speed_v').textContent='0.0s';$('m_conf').textContent='1.0';return;}
    let correctSoFar=ans.filter((a,k)=>a!==null&&a===Q[k].answer).length;
    $('m_acc').textContent=Math.round((correctSoFar/totalAnswered)*100)+'%';
    let uniq=sessionSpeedLogs.filter(s=>s>0);
    let avg=uniq.length?(uniq.reduce((a,b)=>a+b,0)/uniq.length):0;
    $('m_speed_v').textContent=avg.toFixed(1)+'s';
    $('m_conf').textContent=((correctSoFar+1)/(totalAnswered+2)).toFixed(2);
}

function draw(){
    if(!Q[i])return;
    let q=Q[i];
    $('qc').textContent=mode==='spak'?(`QUESTION ${i+1} • ${q.subject}`):(`QUESTION ${i+1}/${Q.length} • Subject: ${q.subject}`);
    const progressTrack=$('pr')&&$('pr').parentElement;
    if(progressTrack)progressTrack.style.display=mode==='spak'?'none':'block';
    $('pr').style.width=((i+1)/Q.length*100)+'%';
    const styleLabel=(STYLE_META[subMode]||STYLE_META.standard).label;
    const kindLabel=({calculation:'CALCULATION QUESTION',reasoning:'CRITICAL-THINKING QUESTION',standard:'STANDARD QUESTION',theory:'ABOVE-AVERAGE THEORY'})[q.esiKind]||'VERIFIED QUESTION';
    const indicator=$('styleIndicator');
    if(indicator)indicator.innerHTML='<span class="style-main">'+styleLabel+'</span><span class="style-kind">'+kindLabel+'</span>';
    $('qt').innerHTML=q.q;
    let opDiv=$('op');opDiv.innerHTML='';
    let currentQTimeStart=Date.now();
    q.options.forEach((o,idx)=>{
        let d=document.createElement('div');
        let isAns=ans[i]===idx;let isCorrect=q.answer===idx;
        let show=reviewMode || ($('se').checked&&ans[i]!==null);
        d.style.cssText=`padding:11px 12px;margin-top:6px;border-radius:9px;border:1px solid ${show?(isCorrect?'var(--success)':'var(--error)'):isAns?'var(--accent)':'var(--border)'};background:${show?isCorrect?'rgba(0,255,136,0.1)':isAns?'rgba(255,71,87,0.1)':'var(--card2)':isAns?'rgba(255,215,0,0.1)':'var(--card2)'};font-size:11.5px;cursor:pointer;color:var(--text)`;
        let clean=o.replace(/^\s*[A-D]\s*[\.\)\-]\s*/i,'').trim();
        d.innerHTML=`<b style="color:var(--accent);margin-right:8px">${String.fromCharCode(65+idx)}.</b>${clean}`;
        if(reviewMode){d.style.cursor='default';if(!isCorrect&&!isAns){d.style.borderColor='var(--border)';d.style.background='var(--card2)';}if(isCorrect){d.style.borderColor='var(--success)';d.style.background='rgba(0,180,100,.10)';d.innerHTML+=` <strong style="margin-left:auto;color:var(--success);font-size:10px">CORRECT ANSWER</strong>`;}if(isAns&&!isCorrect){d.style.borderColor='var(--error)';d.style.background='rgba(220,50,70,.09)';d.innerHTML+=` <strong style="margin-left:auto;color:var(--error);font-size:10px">YOUR ANSWER</strong>`;}if(isAns&&isCorrect)d.innerHTML+=` <strong style="margin-left:auto;color:var(--success);font-size:10px">YOUR ANSWER · CORRECT</strong>`;}
        d.onclick=()=>{if(reviewMode)return;let deltaS=Math.round((Date.now()-currentQTimeStart)/1000);sessionSpeedLogs[i]=(sessionSpeedLogs[i]||0)+deltaS;pick(idx);};
        opDiv.appendChild(d);
    });
    let ex=$('ex');
    if((reviewMode||($('se').checked&&ans[i]!==null))&&q.explanation){
        ex.style.display='block';
        ex.innerHTML=`<b style="color:var(--accent)">Read Explanation:</b> ${q.explanation}`;
    }else{ex.style.display='none';}
    let isLast=i===Q.length-1;
    const sequential=['spak','speed'].includes(mode);
    $('nextBtn').style.display=reviewMode?(isLast?'none':'inline-flex'):sequential?'inline-flex':isLast?'none':'inline-flex';
    $('nextBtn').textContent=reviewMode?'Next Review →':sequential?'Skip →':'Next →';
    if(mode==='spak'){$('nextBtn').style.background='linear-gradient(135deg,#00c853,#008f39)';$('nextBtn').style.color='#fff';}else{$('nextBtn').style.background='';$('nextBtn').style.color='';}
    $('submitBtn').style.display=reviewMode?'none':sequential?'none':'inline-flex';
    const flagButton=document.querySelector('#quiz button[onclick="flag()"]');if(flagButton)flagButton.style.display=reviewMode||mode==='read'?'none':'';
    const previousButton=document.querySelector('#quiz button[onclick="mv(-1)"]');if(previousButton)previousButton.style.display=sequential?'none':reviewMode&&i===0?'none':'';
    if(reviewMode){const reviewStatus=ans[i]===null?'SKIPPED':ans[i]===q.answer?'CORRECT':'INCORRECT';$('qc').textContent=`QUESTION REVIEW ${i+1}/${Q.length} · ${reviewStatus} · ${q.subject||'General'}${q.topic?' · '+q.topic:''}`;}
    calculateEngineTelemetry();updPal();
}

function pick(idx){
    if(['spak','speed'].includes(mode)&&(ans[i]!==null||timedOut.has(i)))return;
    ans[i]=idx;if(idx===Q[i].answer)sc++;
    // Record only after the student actually selects an answer. This key is
    // account-scoped by ESIAccount's existing esi_* cloud-sync allowlist.
    if(Q[i]&&Q[i].q){
        seenHashes.add(hashQ(Q[i].q));
        try{saveAnsweredQuestionIds(seenHashes);}catch(error){console.warn('[QuestionUniqueness] local save failed:',error);}
        if(window.ESIAccount && typeof window.ESIAccount.recordAnsweredQuestionIds==='function'){
            answeredSyncPromise=window.ESIAccount.recordAnsweredQuestionIds(hashQ(Q[i].q)).then(result=>{
                if(result!==true) throw new Error('Google account question history was not saved.');
                return result;
            }).catch(error=>{console.warn('[QuestionUniqueness] account-wide cloud save failed:',error&&error.message);return false;});
        }
    }
    draw();saveActiveSession();
    if(mode==='spak'&&ans.filter(value=>value!==null).length>=13&&spakBatchSequence===0&&!spakQueuePromise)replenishSpakQueue();
    if(['spak','speed'].includes(mode)||$('an').checked){setTimeout(()=>{if(IS_ENDING)return;if(i<Q.length-1||mode==='spak')mv(1);else if(['spak','speed'].includes(mode)||($('autoSub')&&$('autoSub').checked))end();},350);}
}

async function mv(d){
    const seq=['spak','speed'].includes(mode);if(seq&&d<0)return;let ni=i+d;if(ni<0)return;
    if(ni>=Q.length&&mode==='spak'){
        if(spakQueuePromise)await spakQueuePromise;else await replenishSpakQueue();
        if(IS_ENDING)return;
        if(ni>=Q.length){toast('Preparing more questions…');setTimeout(()=>{if(!IS_ENDING&&mode==='spak')mv(d);},1000);return;}
    }else if(ni>=Q.length){if(seq)end();return;}
    i=ni;if(mode==='speed')left=sessionPerVal;draw();saveActiveSession();
    if(mode==='spak'&&Q.length-i<=15)replenishSpakQueue();
}

function flag(){
    if(!Q||!Q[i]){toast('No question loaded');return;}
    let q=Q[i];let arr=getFlagged();
    let found=arr.findIndex(x=>x&&x.q===q.q);
    if(found===-1){arr.push({subject:q.subject,q:q.q,options:[...q.options],answer:q.answer,explanation:q.explanation||''});flg.add(i);toast('🚩 Flagged');}
    else{arr.splice(found,1);flg.delete(i);toast('Flag removed');}
    saveFlagged(arr);updPal();renderFlag();saveActiveSession();
    // Flush the shared flagged-question bank to this Google account immediately.
    if(window.ESIAccount && typeof window.ESIAccount.syncSinglePlayerData==='function'){
        window.ESIAccount.syncSinglePlayerData().catch(error=>
            console.warn('[Single Player] flagged-question cloud sync deferred:',error)
        );
    }
}

function startTimer(){
 clearInterval(t);
 const paint=()=>{const mm=Math.floor(left/60),ss=left%60;$('tm').textContent=['spak','speed'].includes(mode)?'00:'+String(left).padStart(2,'0'):String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0');};
 paint();t=setInterval(()=>{if(IS_ENDING)return;left=Math.max(0,left-1);paint();saveActiveSession();if(left>0)return;
  if(mode==='spak')end();
  else if(mode==='speed'){if(ans[i]===null)timedOut.add(i);if(i<Q.length-1){i++;left=sessionPerVal;draw();paint();saveActiveSession();}else end();}
  else if(mode==='cbt')end();
 },1000);
}

async function end(){
    if(IS_ENDING)return;
    setSoloActiveQuizState(false);
    IS_ENDING=true;
    reviewMode=false;
    // A stale leaderboard/name dialog must never cover a completed result.
    ['nameModal','lbModal'].forEach(id=>{
        const modal=document.getElementById(id);
        if(modal)modal.classList.remove('active');
    });
    let hw=$('historyWrap');if(hw)hw.style.display='none';
    clearInterval(t);clearActiveSession();
    $('quiz').style.display='none';$('res').style.display='none';
    let total=Q.length;
    let correct=ans.filter((a,k)=>a===Q[k].answer).length;
    let perc=Math.round(correct/total*100);
    let totalSec=Math.floor((Date.now()-window.quizStart)/1000)||0;
    const timedQuestionSamples=sessionSpeedLogs.filter(seconds=>Number(seconds)>0);
    let avgSec=timedQuestionSamples.length?Math.round(timedQuestionSamples.reduce((a,b)=>a+b,0)/timedQuestionSamples.length):Math.round(totalSec/Math.max(1,total));
    if(avgSec<1)avgSec=1;
    let totalOps=total; // total questions in this session
    let confIdx=((correct+1)/(total+2)).toFixed(2); // Laplace-smoothed accuracy estimate; not a confidence interval

    // Signed-in ESI history is permanent. Anonymous/offline guest history is
    // available only during this visit and is cleared on refresh.
    const signedInSoloAttempt=isSoloSignedIn();
    // History/performance follows the canonical ESI account even if its legacy
    // leaderboard-project identity is not linked on this device.
    const historyAvailable=canUseSoloHistory();
    const showHistoryControls=historyAvailable&&!IS_REDO;
    let completedHistory=[];
    let completedStore=getStore();
    if(historyAvailable){
        try{
            if(!completedStore[mode])completedStore[mode]=[];
            const completedAt=Date.now();
            const rec={
                id:completedAt,
                date:new Date(completedAt).toLocaleDateString()+' '+new Date(completedAt).toLocaleTimeString(),
                score:perc,correct,total,mode,avgTime:avgSec,
                totalSec,attempted:ans.filter(a=>a!==null&&a!==undefined).length
            };
            completedStore[mode].push(rec);
            if(completedStore[mode].length>100)completedStore[mode].shift();
            saveStore(completedStore);
            const key=QS_KEY_PREFIX+mode;
            completedHistory=JSON.parse(localStorage.getItem(key)||'[]');
            if(!Array.isArray(completedHistory))completedHistory=[];
            completedHistory.push({
                id:completedAt,date:rec.date,score:perc,correct,total,mode,
                spakVal:sessionSpakVal,perVal:sessionPerVal,totVal:sessionTotVal,
                timerSettings:{spakSeconds:sessionSpakVal,perQuestionSeconds:sessionPerVal,totalMinutes:sessionTotVal},
                qs:JSON.parse(JSON.stringify(Q)),userAns:[...ans],avgTime:avgSec,totalSec,
                attempted:rec.attempted,incorrect:rec.attempted-correct,
                skipped:total-rec.attempted,
                completionRate:total?Math.round(rec.attempted/total*100):0,
                attemptedAccuracy:rec.attempted?Math.round(correct/rec.attempted*100):0
            });
            if(completedHistory.length>100)completedHistory.shift();
            localStorage.setItem(key,JSON.stringify(completedHistory));
            try{renderHistory();}catch(historyRenderError){
                console.warn('[Single Player] history view refresh deferred:',historyRenderError);
            }
        }catch(historySaveError){
            console.error('[Single Player] completed quiz could not be written to local history:',historySaveError);
        }
        if(window.ESIAccount && typeof window.ESIAccount.persistSinglePlayerHistory==='function'){
            Promise.resolve(window.ESIAccount.persistSinglePlayerHistory(mode,completedHistory,completedStore))
                .catch(error=>console.warn('[Single Player] cloud history backup deferred; local history is safe:',error));
        }else if(window.ESIAccount && typeof window.ESIAccount.syncSinglePlayerData==='function'){
            Promise.resolve(window.ESIAccount.syncSinglePlayerData())
                .catch(error=>console.warn('[Single Player] cloud history sync deferred:',error));
        }
    }
    // Snapshot everything the Share Result card needs right now, while sel/mode/curDiff
    // still describe THIS session — Retake/New Quiz can change them a moment later.
    lastSoloResult={subjects:[...sel], topics:packedSelTopics(), mode, diff:curDiff, perc, correct, total, avgSec, totalSec, confIdx, when:Date.now()};
    lastSoloResult.attempted=ans.filter(a=>a!==null&&a!==undefined).length;

    const subjectTotals = {};
    Q.forEach((question, index) => {
        const subject = question.subject || 'General';
        if (!subjectTotals[subject]) subjectTotals[subject] = {correct:0,total:0};
        subjectTotals[subject].total++;
        if (ans[index] === question.answer) subjectTotals[subject].correct++;
    });
    lastSoloResult.subjectBreakdown=Object.entries(subjectTotals).map(([subject,value])=>({subject,correct:value.correct,total:value.total}));
    // Preserve a self-contained answer audit for the downloadable analytical PDF.
    // This is a read-only snapshot; it does not alter scoring, history, or review flow.
    lastSoloResult.attempted=ans.filter(a=>a!==null&&a!==undefined).length;
    lastSoloResult.incorrect=lastSoloResult.attempted-correct;
    lastSoloResult.skipped=total-lastSoloResult.attempted;
    lastSoloResult.completionRate=total?Math.round(lastSoloResult.attempted/total*100):0;
    lastSoloResult.attemptedAccuracy=lastSoloResult.attempted?Math.round(correct/lastSoloResult.attempted*100):0;
    lastSoloResult.topicBreakdown=Object.entries((()=>{const out={};Q.forEach((question,index)=>{const topic=question.topic||'Unspecified topic';if(!out[topic])out[topic]={correct:0,total:0};out[topic].total++;if(ans[index]===question.answer)out[topic].correct++;});return out;})()).map(([topic,value])=>({topic,correct:value.correct,total:value.total,accuracy:value.total?Math.round(value.correct/value.total*100):0}));
    lastSoloResult.answerReview=Q.map((question,index)=>({
        number:index+1,
        question:String(question.q||question.question||'Question '+(index+1)),
        options:Array.isArray(question.options)?question.options.map(option=>String(option)):[],
        selected:ans[index]===null||ans[index]===undefined?null:Number(ans[index]),
        correct:Number(question.answer),
        explanation:String(question.explanation||''),
        subject:String(question.subject||'General'),
        topic:String(question.topic||'Unspecified topic'),
        seconds:Number(sessionSpeedLogs[index])||0
    }));
    const attempted=ans.filter(a=>a!==null&&a!==undefined).length;
    const skipped=total-attempted;
    const incorrect=attempted-correct;
    const attemptedAccuracy=attempted?Math.round(correct/attempted*100):0;
    const completionRate=total?Math.round(attempted/total*100):0;
    const correctPct=total?correct/total*100:0;
    const incorrectPct=total?incorrect/total*100:0;
    const pieEndCorrect=correctPct;
    const pieEndIncorrect=correctPct+incorrectPct;
    const timeBudgetSec=mode==='spak'?sessionSpakVal:mode==='speed'?Q.length*sessionPerVal:mode==='cbt'?sessionTotVal*60:0;
    const timeUsePct=timeBudgetSec?Math.min(100,Math.round(totalSec/timeBudgetSec*100)):null;
    const timeRingStyle=timeUsePct===null?'conic-gradient(var(--accent) 0 100%)':`conic-gradient(var(--accent) 0 ${timeUsePct}%,var(--border) ${timeUsePct}% 100%)`;
    const timeDisplay=`${Math.floor(totalSec/60)}:${String(totalSec%60).padStart(2,'0')}`;
    const subjectRows = Object.entries(subjectTotals).map(([subject, value]) =>
        `<div class="esi-result-subject"><span>${subject}</span><b>${value.correct} / ${value.total}</b></div>`
    ).join('');
    const topicTotals={};
    Q.forEach((question,index)=>{const topic=question.topic||'Unspecified topic';if(!topicTotals[topic])topicTotals[topic]={correct:0,total:0};topicTotals[topic].total++;if(ans[index]===question.answer)topicTotals[topic].correct++;});
    const topicRows=Object.entries(topicTotals).map(([topic,value])=>`<div class="esi-result-subject"><span>${topic}</span><b>${value.correct}/${value.total} · ${Math.round(value.correct/value.total*100)}%</b></div>`).join('');
    $('res').innerHTML=`<div class="esi-results-head"><div><h2>${mode.toUpperCase()} RESULTS</h2><p>${mode.toUpperCase()} MODE · ${curDiff} difficulty · ${new Date().toLocaleString()}</p></div><span class="esi-result-status">${perc>=70?'Strong performance':perc>=50?'Developing performance':'More practice recommended'}</span></div>
<div class="esi-results-visuals">
  <section class="esi-visual-card esi-score-visual"><div class="esi-ring" role="img" aria-label="Overall score ${perc} percent" style="background:conic-gradient(var(--success) 0 ${perc}%,var(--border) ${perc}% 100%)"><div class="esi-ring-center"><strong>${perc}%</strong><small>OVERALL</small></div></div><div class="esi-visual-copy"><h3>Overall score</h3><p>${correct} correct out of ${total} questions</p><small>Unanswered questions count as not correct.</small></div></section>
  <section class="esi-visual-card"><div class="esi-ring esi-time-ring" role="img" aria-label="Time consumed ${timeDisplay}" style="background:${timeRingStyle}"><div class="esi-ring-center"><strong>${timeDisplay}</strong><small>TIME USED</small></div></div><div class="esi-visual-copy"><h3>Time consumed</h3><p>${timeUsePct===null?'Untimed session':totalSec>timeBudgetSec?'Exceeded the available time':timeUsePct+'% of available time'}</p><small>Average ${avgSec} seconds per recorded response.</small></div></section>
  <section class="esi-visual-card esi-breakdown-card"><div class="esi-donut" role="img" aria-label="${correct} correct, ${incorrect} incorrect, ${skipped} skipped" style="background:conic-gradient(var(--success) 0 ${pieEndCorrect}%,var(--error) ${pieEndCorrect}% ${pieEndIncorrect}%,var(--muted2) ${pieEndIncorrect}% 100%)"><div class="esi-ring-center"><strong>${correct}/${total}</strong><small>ASSESSED</small></div></div><div class="esi-visual-copy"><h3>Answer breakdown</h3><div class="esi-chart-legend"><span><i class="esi-legend-correct"></i>Correct <b>${correct}</b></span><span><i class="esi-legend-incorrect"></i>Incorrect <b>${incorrect}</b></span><span><i class="esi-legend-skipped"></i>Skipped <b>${skipped}</b></span></div></div></section>
</div>
<div class="esi-result-analysis-grid">
  <div class="esi-result-stat">Attempted accuracy<b>${attemptedAccuracy}%</b><small>Correct ÷ attempted</small></div>
  <div class="esi-result-stat">Completion rate<b>${completionRate}%</b><small>${attempted} of ${total} attempted</small></div>
  <div class="esi-result-stat">Average response time<b>${avgSec}s</b><small>Across timed answer selections</small></div>
  <div class="esi-result-stat">Smoothed accuracy estimate<b>${Math.round(Number(confIdx)*100)}%</b><small>Lightly smoothed score, not a confidence interval</small></div>
</div>
<section class="esi-result-section"><h3>Subject performance</h3><p>Accuracy for each subject in this quiz.</p><div class="esi-subject-bars">${Object.entries(subjectTotals).map(([subject,value])=>{const rate=value.total?Math.round(value.correct/value.total*100):0;return '<div class="esi-subject-bar-row"><div class="esi-subject-bar-label"><span>'+subject+'</span><b>'+value.correct+'/'+value.total+' · '+rate+'%</b></div><div class="esi-subject-bar-track"><i style="width:'+rate+'%"></i></div></div>';}).join('')}</div></section>
<section class="esi-result-section"><h3>Topic-level performance</h3><p>Use this breakdown to identify topics that may need another review.</p>${topicRows}</section>
<div class="esi-result-insight"><strong>Performance insight</strong><p>${(skipped?'You left '+skipped+' question(s) unanswered. Overall score includes these, while attempted accuracy only counts questions you answered.':'You attempted every question, so overall score and attempted accuracy use the same question set.')+' '+(incorrect?incorrect+' attempted answer(s) were incorrect and are available in the review.':'You had no incorrect attempted answers.')}</p></div>
<div class="row" style="margin-top:18px;display:flex;gap:8px">
<button class="btn esi-review-btn" style="flex:1" onclick="review()">▤ Review answers &amp; explanations →</button>
<button class="btn btn-g" style="flex:1" onclick="location.reload()">New quiz</button>
</div>
<button class="btn btn-p" style="width:100%;margin-top:9px" id="soloShareResultBtn" type="button">📤 Share Result</button>
${showHistoryControls?'<button class="btn btn-g" id="historyToggleResult" type="button" style="width:100%;margin-top:9px" onclick="toggleHistoryPanel()">📊 VIEW HISTORY &amp; PERFORMANCE</button>':''}`
    document.getElementById('soloShareResultBtn')?.addEventListener('click',openSoloResultShareV2);
    if(showHistoryControls){
        try{renderHistory();}catch(historyRenderError){console.warn('[Single Player] result history refresh deferred:',historyRenderError);}
    }
    if(!signedInSoloAttempt){
        lastSoloLeaderboardPayload=null;
        pendingSoloLeaderboardResult=null;
    }
    updateSoloHistoryAccess();
    renderFlag();window.scrollTo({top:0,behavior:'smooth'});
    lastSoloLeaderboardPayload=(mode!=='read'&&!IS_REDO)
        ? {id:Date.now(),score:perc,avgSpeedPerQ:avgSec,totalOps}
        : null;
    if(signedInSoloAttempt){
        pendingSoloResultReveal=true;
        const identityReady=await ensureSoloLeaderboardIdentity(lastSoloLeaderboardPayload);
        if(identityReady){
            pendingSoloResultReveal=false;
            $('res').style.display='block';
        }
    }else{
        pendingSoloResultReveal=false;
        $('res').style.display='block';
    }
}

function review(){
    setSoloActiveQuizState(true);
    let hw=$('historyWrap');if(hw)hw.style.display='none';
    reviewMode=true;i=0;$('res').style.display='none';$('quiz').style.display='block';$('quiz').classList.add('review-mode');
    $('tm').innerHTML=`<button onclick="backToRes()" style="margin-right:8px;padding:5px 10px;border-radius:9px;background:var(--accent);color:#000;border:0;font-size:11px;font-weight:800;cursor:pointer">← Back to results</button> <span>Read-only question review</span>`;
    clearInterval(t);draw();
}
function backToRes(){
    setSoloActiveQuizState(false);
    reviewMode=false;$('quiz').classList.remove('review-mode');
    let hw=$('historyWrap');if(hw)hw.style.display='none';
    $('quiz').style.display='none';$('res').style.display='block';
    window.scrollTo({top:0,behavior:'smooth'});
}

// ===== LEADERBOARD FUNCTIONS =====
// Storage: leaderboard/{month}/{uid} — one entry per person, keyed by their real
// Firebase Auth uid (never a client-made-up id), so firebase-rules-leaderboard.json
// can enforce "you may only write your own entry." leaderboard_names/{name} is a
// separate global registry that reserves a display name to one uid at a time.
// (The old design stored the WHOLE month as one array under one key — any client
// could overwrite everyone's scores at once, and no rule could stop that. This is
// the fix that makes "secure leaderboard rules" possible at all.)
function getLBUser(){try{return JSON.parse(localStorage.getItem(LB_USER)||'null')}catch{return null}}

// Restore a returning player's leaderboard identity from the existing
// UID-keyed database row. This avoids treating another browser or the APK's
// separate WebView storage as a brand-new leaderboard account.
async function restoreLeaderboardIdentity(user){
    if(!user || user.isAnonymous || !user.uid) return false;
    const current=getLBUser();
    const reserveNameForThisUid=async name=>{
        const normalized=String(name||'').trim().toLowerCase();
        if(!/^[a-z0-9_]{3,20}$/.test(normalized))return false;
        const reservation=await db.ref(`${LB_NAMES}/${normalized}`).transaction(existing=>{
            if(existing&&existing.uid!==user.uid)return;
            return {uid:user.uid,name:String(name).trim()};
        },undefined,false);
        return !!reservation.committed;
    };
    const releaseNameForThisUid=async name=>{
        const normalized=String(name||'').trim().toLowerCase();
        if(!normalized)return;
        await db.ref(`${LB_NAMES}/${normalized}`).transaction(existing=>
            existing&&existing.uid===user.uid?null:undefined,undefined,false).catch(()=>{});
    };
    const saveIdentity=name=>{
        localStorage.setItem(LB_USER,JSON.stringify({name,uid:user.uid}));
        const modal=$('nameModal');if(modal)modal.classList.remove('active');
        const error=$('nameErr');if(error)error.style.display='none';
    };

    // The central ESI account is the username authority for BOTH quiz modes.
    // Always prefer it over an older device-local Single Player name.
    let sharedName='';
    try{
        if(window.ESIAccount&&typeof window.ESIAccount.getPermanentUsername==='function'){
            sharedName=await window.ESIAccount.getPermanentUsername();
        }
    }catch(error){console.warn('[Leaderboard] shared username lookup deferred:',error&&error.message);}
    attachSharedUsernameWatch(user);
    if(sharedName){
        if(!await reserveNameForThisUid(sharedName))return false;
        if(current&&current.uid===user.uid&&current.name.toLowerCase()!==sharedName.toLowerCase()){
            await releaseNameForThisUid(current.name);
        }
        saveIdentity(sharedName);
        return true;
    }

    // Migrate an existing Single Player identity into the shared ESI username
    // registry, so Multiplayer will automatically use the same permanent name.
    if(current&&current.name){
        if(current.uid===user.uid&&await reserveNameForThisUid(current.name)){
            try{
                if(window.ESIAccount&&typeof window.ESIAccount.setPermanentUsername==='function'){
                    await window.ESIAccount.setPermanentUsername(current.name);
                }else return false;
                saveIdentity(current.name);
                return true;
            }catch(error){
                console.warn('[Leaderboard] legacy username could not be unified:',error&&error.message);
                return false;
            }
        }
        if(!current.uid&&await reserveNameForThisUid(current.name)){
            try{
                if(window.ESIAccount&&typeof window.ESIAccount.setPermanentUsername==='function'){
                    await window.ESIAccount.setPermanentUsername(current.name);
                }else return false;
                saveIdentity(current.name);
                return true;
            }catch(error){await releaseNameForThisUid(current.name);}
        }
        if(current.uid!==user.uid)localStorage.removeItem(LB_USER);
    }

    try{
        let row=null;
        const currentSnap=await db.ref(`${LB_PATH}/${curMonth()}/${user.uid}`).get();
        if(currentSnap.exists())row=currentSnap.val()||null;
        if(!row||typeof row.name!=='string'||!row.name.trim()){
            const cursor=new Date();cursor.setUTCDate(1);
            for(let i=0;i<24&&(!row||typeof row.name!=='string'||!row.name.trim());i++){
                cursor.setUTCMonth(cursor.getUTCMonth()-1);
                const monthKey=cursor.toISOString().slice(0,7);
                const previousSnap=await db.ref(`${LB_PATH}/${monthKey}/${user.uid}`).get();
                if(previousSnap.exists())row=previousSnap.val()||null;
            }
        }
        const name=row&&typeof row.name==='string'?row.name.trim().slice(0,20):'';
        if(!name||!/^[A-Za-z0-9_]{3,20}$/.test(name))return false;
        if(!await reserveNameForThisUid(name))return false;
        try{
            if(!window.ESIAccount||typeof window.ESIAccount.setPermanentUsername!=='function')return false;
            await window.ESIAccount.setPermanentUsername(name);
        }catch(error){
            await releaseNameForThisUid(name);
            console.warn('[Leaderboard] legacy row could not be unified with ESI account:',error&&error.message);
            return false;
        }
        saveIdentity(name);
        console.log('[Leaderboard] Restored shared username for authenticated UID:',user.uid,name);
        return true;
    }catch(error){
        console.warn('[Leaderboard] Could not restore UID-owned profile:',error&&error.message);
        return false;
    }
}

// Keep Single Player linked to Multiplayer's master username across tabs
// and devices. The Solo database still owns its own UID reservation and scores.
async function refreshSharedSoloUsername(){
    const user=auth.currentUser;
    if(!user||user.isAnonymous)return;
    try{ await restoreLeaderboardIdentity(user); }
    catch(error){ console.warn('[Leaderboard] shared username refresh deferred:',error&&error.message); }
}
let sharedUsernameWatchKey='';
let sharedUsernameWatchRef=null;
let sharedUsernameWatchHandler=null;
function attachSharedUsernameWatch(soloUser){
    try{
        const centralApp=firebase.apps.find(app=>app.name==='esiCentralAccount');
        const centralAuth=centralApp&&centralApp.auth();
        const centralUser=centralAuth&&centralAuth.currentUser;
        if(!centralUser||centralUser.isAnonymous||!soloUser||soloUser.isAnonymous||
           !centralUser.email||String(centralUser.email).trim().toLowerCase()!==String(soloUser.email||'').trim().toLowerCase())return;
        if(sharedUsernameWatchKey===centralUser.uid)return;
        if(sharedUsernameWatchRef&&sharedUsernameWatchHandler){
            sharedUsernameWatchRef.off('value',sharedUsernameWatchHandler);
        }
        sharedUsernameWatchKey=centralUser.uid;
        sharedUsernameWatchRef=centralApp.database().ref('mp_users/'+centralUser.uid+'/username');
        sharedUsernameWatchHandler=snapshot=>{
            const latest=String(snapshot.val()||'').trim();
            const cached=getLBUser();
            if(latest&&(!cached||String(cached.name||'').toLowerCase()!==latest.toLowerCase())){
                refreshSharedSoloUsername();
            }
        };
        sharedUsernameWatchRef.on('value',sharedUsernameWatchHandler,error=>
            console.warn('[Leaderboard] master username listener failed:',error&&error.message)
        );
    }catch(error){console.warn('[Leaderboard] could not attach master username listener:',error&&error.message);}
}
window.addEventListener('storage',event=>{
    if(event.key==='esi_shared_username_v1'&&event.newValue)refreshSharedSoloUsername();
});
window.addEventListener('online',()=>{
    if(pendingSoloLeaderboardResult&&auth.currentUser&&!auth.currentUser.isAnonymous){
        ensureSoloLeaderboardIdentity(pendingSoloLeaderboardResult).catch(error=>console.warn('[Leaderboard] pending score retry failed:',error&&error.message));
    }
});
window.addEventListener('esi:permanent-username-changed',event=>{
    const detail=event&&event.detail||{};
    const soloUser=auth.currentUser;
    // The central service emits after both username reservations and mirrored
    // leaderboard rows commit. Update the active Solo cache immediately.
    if(detail.username&&soloUser&&!soloUser.isAnonymous&&
       (!detail.soloUid||detail.soloUid===soloUser.uid)){
        myUid=soloUser.uid;
        localStorage.setItem(LB_USER,JSON.stringify({name:String(detail.username).trim(),uid:soloUser.uid}));
    }
    refreshSharedSoloUsername();
    if(pendingSoloLeaderboardResult && detail.username){
        ensureSoloLeaderboardIdentity(pendingSoloLeaderboardResult).catch(()=>{});
    }
});
async function ensureSoloLeaderboardIdentity(payload){
    const accountAuth=window.ESIAccount&&typeof window.ESIAccount.getAuth==='function'
        ? window.ESIAccount.getAuth() : null;
    const user=accountAuth&&accountAuth.currentUser;
    if(!user||user.isAnonymous||!user.email)return false;
    if(soloLeaderboardTask)return soloLeaderboardTask;
    soloLeaderboardTask=(async()=>{
        const sharedName=window.ESIAccount&&typeof window.ESIAccount.getPermanentUsername==='function'
            ? await window.ESIAccount.getPermanentUsername() : '';
        const secondaryUser=auth.currentUser&&!auth.currentUser.isAnonymous?auth.currentUser:null;
        myUid=secondaryUser?secondaryUser.uid:user.uid;
        if(sharedName){
            localStorage.setItem(LB_USER,JSON.stringify({name:sharedName,uid:myUid}));
        }else{
            // Multiplayer owns username creation. Keep the completed result
            // available; the username-change event submits it immediately.
        }
        if(payload&&lastSyncedSoloAttemptId!==payload.id){
            if(!sharedName){
                pendingSoloLeaderboardResult=payload;
            }else{
                const saved=await updateGlobalLB(payload.score,payload.avgSpeedPerQ,payload.totalOps,false,String(payload.id));
                if(saved){
                    lastSyncedSoloAttemptId=payload.id;
                    pendingSoloLeaderboardResult=null;
                }else{
                    pendingSoloLeaderboardResult=payload;
                }
            }
        }
        return true;
    })().finally(()=>{soloLeaderboardTask=null;});
    return soloLeaderboardTask;
}

async function confirmLBName(){
    const raw=$('lbName').value.trim();
    const err=$('nameErr');
    const cleaned=raw.replace(/[^A-Za-z0-9_]/g,'').slice(0,20);
    $('lbName').value=cleaned;
    if(!/^[A-Za-z0-9_]{3,20}$/.test(cleaned)){
        err.style.display='block';
        err.textContent='Use 3–20 letters, numbers or underscores.';
        return;
    }
    if(!auth.currentUser||auth.currentUser.isAnonymous){
        err.style.display='block';
        err.textContent='Sign in with your ESI Google account first to create a permanent leaderboard username.';
        if(window.ESIAccount&&typeof window.ESIAccount.signIn==='function')window.ESIAccount.signIn();
        return;
    }
    myUid=auth.currentUser.uid;
    err.style.display='block';
    err.textContent='Checking your shared ESI username…';
    try{
        if(!window.ESIAccount||typeof window.ESIAccount.setPermanentUsername!=='function'){
            throw new Error('ESI account username service is still loading. Please try again.');
        }
        // Multiplayer Firebase is the master. Its account service reserves the
        // name there first, then mirrors the same unique name into this database.
        await window.ESIAccount.setPermanentUsername(cleaned);
        const sharedName=await window.ESIAccount.getPermanentUsername();
        if(!sharedName||sharedName.toLowerCase()!==cleaned.toLowerCase()){
            throw new Error('The shared Multiplayer username could not be confirmed. Please refresh and try again.');
        }
        localStorage.setItem(LB_USER,JSON.stringify({name:sharedName,uid:myUid}));
    }catch(error){
        err.textContent=error&&error.message?error.message:'Could not save your permanent username. Check your connection and try again.';
        return;
    }
    $('nameModal').classList.remove('active');
    err.style.display='none';
    toast('Your permanent ESI username is now '+cleaned+'.');
    const pending=pendingSoloLeaderboardResult;
    pendingSoloLeaderboardResult=null;
    if(pending){
        const saved=await updateGlobalLB(pending.score,pending.avgSpeedPerQ,pending.totalOps);
        if(saved)lastSyncedSoloAttemptId=pending.id;
        else pendingSoloLeaderboardResult=pending;
    }
    if(pendingSoloResultReveal){
        pendingSoloResultReveal=false;
        $('res').style.display='block';
        updateSoloHistoryAccess();
        window.scrollTo({top:0,behavior:'smooth'});
    }
}

// UPGRADED RANKING FORMULA - 4 factors: accuracy + speed + consistency + total ops volume
function calcRankingScore(entry){
    let avgScore=entry.avgScore||0;
    let avgSpeed=entry.avgSpeed||1;if(avgSpeed<1)avgSpeed=1;
    let attendance=entry.quizCount||1;
    let totalOps=entry.totalOps||1;if(totalOps<1)totalOps=1;
    // Formula: accuracy is king, volume matters but can't cheat with 1-question quizzes
    return +(avgScore*0.6 + (10/avgSpeed)*0.15 + Math.log10(attendance)*12 + Math.log10(totalOps)*8).toFixed(1);
}

const SOLO_SCORE_OUTBOX_KEY='esi_solo_score_outbox_v1';
let soloScoreFlushRunning=false;
function readSoloScoreOutbox(){
    try{const value=JSON.parse(localStorage.getItem(SOLO_SCORE_OUTBOX_KEY)||'[]');return Array.isArray(value)?value:[];}
    catch(_){return [];}
}
function writeSoloScoreOutbox(items){
    try{localStorage.setItem(SOLO_SCORE_OUTBOX_KEY,JSON.stringify(items));return true;}
    catch(error){console.warn('[Leaderboard] durable score queue could not be saved:',error&&error.message);return false;}
}
async function deliverSoloScore(item){
    const accountAuth=window.ESIAccount&&typeof window.ESIAccount.getAuth==='function'
        ? window.ESIAccount.getAuth() : null;
    const user=accountAuth&&accountAuth.currentUser;
    if(!user||user.isAnonymous)throw new Error('A permanent ESI account is required.');
    const soloUser=auth&&auth.currentUser;
    if(!soloUser||soloUser.isAnonymous||
       String(soloUser.email||'').trim().toLowerCase()!==String(user.email||'').trim().toLowerCase()){
        throw new Error('Your secure Single Player account is still connecting. Your score is safely queued.');
    }
    const token=await user.getIdToken();
    const soloToken=await soloUser.getIdToken();
    const response=await fetch('/api/esi/submit-score',{
        method:'POST',
        headers:{'Authorization':'Bearer '+token,'X-ESI-Solo-Authorization':'Bearer '+soloToken,'Content-Type':'application/json'},
        body:JSON.stringify(item)
    });
    const data=await response.json().catch(()=>({}));
    if(!response.ok||!data.ok)throw new Error(data.error||'The score has not yet been recorded.');
    if(data.uid){
        myUid=data.uid;
        localStorage.setItem(LB_USER,JSON.stringify({name:data.name||item.name||'',uid:data.uid}));
    }
    return true;
}
async function flushSoloScoreOutbox(){
    if(soloScoreFlushRunning||!navigator.onLine)return false;
    soloScoreFlushRunning=true;
    try{
        let queue=readSoloScoreOutbox();
        while(queue.length){
            try{
                await deliverSoloScore(queue[0]);
                queue=queue.slice(1);
                writeSoloScoreOutbox(queue);
                if(document.getElementById('lbModal')?.classList.contains('active')) {
                    try { await openLB(); } catch(refreshError) {
                        console.warn('[Leaderboard] saved score is live; modal refresh deferred:',refreshError&&refreshError.message);
                    }
                }
            }catch(_error){
                break;
            }
        }
        return queue.length===0;
    }finally{soloScoreFlushRunning=false;}
}
window.addEventListener('online',()=>{flushSoloScoreOutbox();});
window.addEventListener('esi:permanent-username-changed',()=>{flushSoloScoreOutbox();});
window.addEventListener('storage',event=>{if(event.key==='esi_shared_username_v1')flushSoloScoreOutbox();});
setTimeout(()=>{flushSoloScoreOutbox();},1200);
const esiCentralAppForScoreRetry=firebase.apps.find(app=>app.name==='esiCentralAccount');
if(esiCentralAppForScoreRetry){
    esiCentralAppForScoreRetry.auth().onAuthStateChanged(user=>{
        if(user&&!user.isAnonymous)flushSoloScoreOutbox();
    });
}
// The secondary leaderboard Firebase session can finish restoring after the
// central ESI account. Retry immediately on that auth transition too.
auth.onAuthStateChanged(user=>{
    if(user&&!user.isAnonymous){
        flushSoloScoreOutbox();
        if(lastSoloLeaderboardPayload&&lastSyncedSoloAttemptId!==lastSoloLeaderboardPayload.id){
            ensureSoloLeaderboardIdentity(lastSoloLeaderboardPayload).catch(()=>{});
        }
    }
});

async function updateGlobalLB(score,avgSpeedPerQ,totalOps=1,isAuto=false,attemptId=null){
    if(IS_REDO)return false;
    const accountAuth=window.ESIAccount&&typeof window.ESIAccount.getAuth==='function'
        ? window.ESIAccount.getAuth() : null;
    const user=accountAuth&&accountAuth.currentUser;
    if(!user||user.isAnonymous||!user.uid)return false;
    const id=String(attemptId||('sp_'+Date.now()+'_'+Math.random().toString(36).slice(2,10)));
    const item={
        attemptId:id,
        score:Number(score),
        avgSpeedPerQ:Math.max(1,Number(avgSpeedPerQ)||1),
        totalOps:Math.max(1,Math.floor(Number(totalOps)||1))
    };
    const queue=readSoloScoreOutbox();
    if(!queue.some(entry=>entry&&entry.attemptId===id)){
        queue.push(item);
        if(!writeSoloScoreOutbox(queue))return false;
    }
    await flushSoloScoreOutbox();
    return !readSoloScoreOutbox().some(entry=>entry&&entry.attemptId===id);
}

// A legacy database may already contain duplicate display names. Keep the
// row whose UID owns the atomic global name reservation; never delete legacy
// rows automatically because they may belong to different real students.
async function keepCanonicalUniqueNames(entries){
    const groups=new Map();
    entries.forEach(entry=>{
        const normalized=String(entry.name||'').trim().replace(/\s+/g,' ').toLowerCase();
        if(!normalized)return;
        if(!groups.has(normalized))groups.set(normalized,[]);
        groups.get(normalized).push(entry);
    });
    const hidden=new Set();
    for(const [normalized,group] of groups){
        if(group.length<2)continue;
        let owner=null;
        try{
            const snap=await db.ref(LB_NAMES+'/'+normalized).get();
            owner=snap.exists() && snap.val() ? snap.val().uid : null;
        }catch(error){
            console.warn('[Leaderboard] duplicate-name owner lookup failed:',error&&error.message);
        }
        const winner=owner
            ? group.find(entry=>entry.id===owner)
            : (group.find(entry=>entry.id===myUid) ||
               group.slice().sort((a,b)=>(Number(b.rankScore)||0)-(Number(a.rankScore)||0))[0]);
        // If the reservation owner has no row in this month, none of the
        // conflicting legacy rows is allowed to impersonate that owner.
        group.forEach(entry=>{if(entry!==winner)hidden.add(entry.id);});
    }
    return entries.filter(entry=>!hidden.has(entry.id));
}

async function openLB(){
    $('lbModal').classList.add('active');
    $('lbPodium').innerHTML='<div style="text-align:center;padding:20px;color:var(--muted);font-size:12px">Calculating rankings...</div>';
    $('lbBody').innerHTML='<tr><td colspan="7" style="text-align:center;padding:12px;color:var(--muted)">Loading...</td></tr>';
    let statusEl=$('lbSyncStatus');
    if(statusEl)statusEl.textContent='Connecting...';

    let now=curMonth();
    let raw={};try{raw=await kvGet(`${LB_PATH}/${now}`)||{};}catch(e){raw={};}
    let all=Object.keys(raw).map(uid=>({id:uid, ...raw[uid]}));
    all.forEach(e=>{e.rankScore=Number(calcRankingScore(e));});
    all.sort((a,b)=>{
        const diff=(Number(b.rankScore)||0)-(Number(a.rankScore)||0);
        return diff || String(a.name||'').localeCompare(String(b.name||''));
    });
    all=await keepCanonicalUniqueNames(all);
    all.forEach((e,i)=>{e.rank=i+1;});
    if(statusEl){
        statusEl.textContent=fbHealthy
            ? `🟢 Live • ${all.length} player${all.length===1?'':'s'} ranked this month`
            : `🔴 Connection issue — showing last cached data (${all.length} player${all.length===1?'':'s'}). Tap Refresh to retry.`;
        statusEl.style.color=fbHealthy?'var(--success)':'var(--error)';
    }

    // Last month's top 3, read live off last month's real entries — no separately-stored
    // "here's who won" snapshot for anyone's browser to fabricate.
    let hofHtml='';
    try{
        let lastMonth=prevMonth();
        let prevRaw=await kvGet(`${LB_PATH}/${lastMonth}`)||{};
        let prevAll=Object.keys(prevRaw).map(uid=>({id:uid, ...prevRaw[uid]}));
        // Monthly champions come directly from the same canonical ranking order.
        prevAll.forEach(e=>{e.rankScore=Number(calcRankingScore(e));});
        prevAll.sort((a,b)=>{
            const diff=(Number(b.rankScore)||0)-(Number(a.rankScore)||0);
            return diff || String(a.name||'').localeCompare(String(b.name||''));
        });
        prevAll=await keepCanonicalUniqueNames(prevAll);
        prevAll.forEach((e,i)=>{e.rank=i+1;});
        const top3=prevAll.slice(0,3);
        if(top3.length){
            hofHtml=`<div style="background:linear-gradient(135deg,#0d1b3d,#123166);color:#fff;padding:16px 12px;border-radius:16px;font-size:11px;margin-bottom:10px;text-align:center;border:1px solid #ffd70055;box-shadow:0 6px 18px rgba(0,0,0,0.4)">
    <div style="color:#ffd700;font-weight:900;font-size:13px;letter-spacing:0.4px">🏆 LAST MONTH'S TOP 3 — ${lastMonth} CHAMPIONS 🏆</div>
    <div style="display:flex;justify-content:center;align-items:flex-end;gap:10px;margin-top:12px;flex-wrap:wrap">
        <div style="min-width:78px;background:rgba(192,192,192,0.12);border:1px solid #c0c0c0;border-radius:12px;padding:10px 6px"><div style="font-size:20px">🥈</div><div style="font-weight:800;font-size:11px;text-transform:capitalize;margin-top:2px">${top3[1]?.name||'—'}</div><div style="font-size:10px;color:#9fc4ff;margin-top:3px;font-weight:700">${Math.round(top3[1]?.totalScore||0)} pts</div></div>
        <div style="min-width:86px;background:rgba(255,215,0,0.14);border:1.5px solid gold;border-radius:14px;padding:12px 6px"><div style="font-size:24px">🥇</div><div style="font-weight:900;font-size:12px;text-transform:capitalize;margin-top:2px">${top3[0]?.name||'—'}</div><div style="font-size:10.5px;color:#ffd700;margin-top:3px;font-weight:800">${Math.round(top3[0]?.totalScore||0)} pts</div></div>
        <div style="min-width:78px;background:rgba(205,127,50,0.12);border:1px solid #cd7f32;border-radius:12px;padding:10px 6px"><div style="font-size:20px">🥉</div><div style="font-weight:800;font-size:11px;text-transform:capitalize;margin-top:2px">${top3[2]?.name||'—'}</div><div style="font-size:10px;color:#9fc4ff;margin-top:3px;font-weight:700">${Math.round(top3[2]?.totalScore||0)} pts</div></div>
    </div>
    <div style="font-size:8.5px;margin-top:12px;color:#c9d8f5;line-height:1.5">🎉 Congratulations to our champions! 🎉<br>The administrators will be reaching out to you soon.</div>
</div>`;
        }
    }catch(e){}

    // YOU is determined only by the authenticated Firebase UID, never by a
    // matching display name that could belong to another account.
    const isMyLBEntry=e=>!!e && e.id===myUid;
    // The globally unique Single-player username is the cross-device identity fallback.
    // Firebase UIDs can change when an anonymous profile is linked to an existing Google account.
    // Canonical order is already highest formula output -> lowest. Never infer rank from visual position.
    const first=all[0]||null;
    const second=all[1]||null;
    const third=all[2]||null;
    let podiumHtml=`<div style="display:grid;grid-template-columns:1fr 1.25fr 1fr;gap:8px;align-items:stretch;margin:12px 0">`;
    if(second)podiumHtml+=`<div style="display:flex;flex-direction:column;justify-content:center;text-align:center;background:rgba(192,192,192,0.15);padding:10px 6px;border-radius:12px;border:1px solid #c0c0c0;word-break:break-word"><div style="font-size:20px">🥈</div><div style="font-size:11px;font-weight:800;line-height:1.2;white-space:normal;word-break:break-word;color:var(--text)">${second.name}${isMyLBEntry(second)?' (you)':''}</div><div style="font-size:9px;margin-top:4px;color:var(--muted)">${second.avgScore}% • ${second.avgSpeed}s<br>${second.quizCount}×</div></div>`;
    else podiumHtml+=`<div></div>`;
    if(first)podiumHtml+=`<div style="display:flex;flex-direction:column;justify-content:center;text-align:center;background:linear-gradient(180deg,rgba(255,215,0,0.28),rgba(255,215,0,0.08));padding:14px 6px;border-radius:14px;border:1.5px solid gold;word-break:break-word"><div style="font-size:26px">🥇</div><div style="font-size:12px;font-weight:900;line-height:1.2;white-space:normal;word-break:break-word;color:var(--text)">${first.name}${isMyLBEntry(first)?' (you)':''}</div><div style="font-size:9px;margin-top:4px;color:var(--muted)">${first.avgScore}% • ${first.avgSpeed}s • ${first.quizCount}×</div><div style="font-size:8px;color:var(--muted)">${first.rankScore.toFixed(1)} pts</div></div>`;
    else podiumHtml+=`<div></div>`;
    if(third)podiumHtml+=`<div style="display:flex;flex-direction:column;justify-content:center;text-align:center;background:rgba(205,127,50,0.15);padding:10px 6px;border-radius:12px;border:1px solid #cd7f32;word-break:break-word"><div style="font-size:20px">🥉</div><div style="font-size:11px;font-weight:800;line-height:1.2;white-space:normal;word-break:break-word;color:var(--text)">${third.name}${isMyLBEntry(third)?' (you)':''}</div><div style="font-size:9px;margin-top:4px;color:var(--muted)">${third.avgScore}% • ${third.avgSpeed}s<br>${third.quizCount}×</div></div>`;
    else podiumHtml+=`<div></div>`;
    podiumHtml+=`</div>`;

    $('lbPodium').innerHTML=hofHtml+podiumHtml;

    if(!all.length){
        $('lbBody').innerHTML='<tr><td colspan="7" style="text-align:center;padding:20px;color:var(--muted)">No entries yet. Complete a quiz to appear here!</td></tr>';
        return;
    }

    $('lbBody').innerHTML=all.map((u,idx)=>{
        let isMe=isMyLBEntry(u);
        let title=u.rank===1?'🥇 1ST':u.rank===2?'🥈 2ND':u.rank===3?'🥉 3RD':`#${u.rank}`;
        let rowClass=isMe?'class="me"':'';
        return `<tr ${rowClass}>
            <td style="padding:8px 6px;font-weight:800;text-align:center">${u.rank}</td>
           <td style="padding:8px 6px;font-weight:600;word-break:break-word;white-space:normal;min-width:100px;text-transform:capitalize">${u.name}${isMe?'<span style="color:var(--accent);font-size:9px;margin-left:4px">(you)</span>':''}</td>
            <td style="padding:8px 6px;font-weight:800">${u.avgScore}%</td>
            <td style="padding:8px 6px">${u.avgSpeed}s</td>
            <td style="padding:8px 6px;font-weight:700">${u.totalOps||0}</td>
            <td style="padding:8px 6px">${u.quizCount}</td>
            <td style="padding:8px 6px;font-size:10px">${title}<br><span style="font-size:8px;color:var(--muted)">${u.rankScore.toFixed(1)} pts</span></td>
        </tr>`;
    }).join('');
}

// ===== SINGLE PLAYER SHARE RESULT V2 — independent receipt and share workflow =====
const SOLO_SHARE_DIFF={Easy:'Standard Foundation',Medium:'Advanced Application',Hard:'Elite Masterclass',Olympian:'Olympian Theoretical Tier'};
const SOLO_SHARE_MODE={spak:'SPAK MODE',speed:'SPEED MODE',cbt:'CBT MODE',read:'READ MODE'};
function openSoloResultShareV2(){
  if(!lastSoloResult){toast('Complete a quiz before sharing its result.');return;}
  document.getElementById('esiSoloShareV2')?.remove();
  const overlay=document.createElement('div');
  overlay.id='esiSoloShareV2';
  overlay.style.cssText='position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(1,5,16,.88);backdrop-filter:blur(12px)';
  overlay.innerHTML=
    '<section style="width:min(100%,520px);max-height:90vh;overflow:auto;background:linear-gradient(145deg,#07152d,#101d39 58%,#251323);color:#fff;border:1px solid rgba(232,59,76,.8);border-radius:24px;padding:26px;box-shadow:0 28px 90px rgba(0,0,0,.68)">'+
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px">'+
        '<div><div style="font:900 11px Trebuchet MS,Arial,sans-serif;letter-spacing:3px;color:#e8be45">ELITE SCHOLAR INSTITUTE</div>'+
        '<h2 style="margin:9px 0 0;font:900 30px Trebuchet MS,Arial,sans-serif;letter-spacing:-.7px">RESULT DOSSIER</h2>'+
        '<div style="margin-top:7px;color:#f17b87;font:800 11px Trebuchet MS,Arial,sans-serif;letter-spacing:2px">SINGLE PLAYER • PERFORMANCE INTELLIGENCE</div></div>'+
        '<button id="soloShareV2Close" aria-label="Close" style="flex:0 0 42px;width:42px;height:42px;border:1px solid #8e4553;border-radius:14px;background:#351b2b;color:white;font-size:25px;cursor:pointer">×</button>'+
      '</div>'+
      '<p style="font:500 15px/1.65 Trebuchet MS,Arial,sans-serif;color:#c5d2e5;margin:20px 0 22px">A compact performance summary with your score, subject performance and timing. Choose your export format.</p>'+
      '<button id="soloShareV2Image" style="width:100%;padding:18px;border:0;border-radius:15px;background:linear-gradient(105deg,#e83b4c,#b51f3d 58%,#e8be45);color:#fff;font:900 16px Trebuchet MS,Arial,sans-serif;letter-spacing:.3px;box-shadow:0 10px 28px rgba(198,35,65,.28);cursor:pointer">SHARE RESULT SUMMARY</button>'+
      '<button id="soloShareV2Pdf" style="width:100%;padding:18px;margin-top:12px;border:1px solid #9a6a55;border-radius:15px;background:#172b49;color:#fff;font:900 16px Trebuchet MS,Arial,sans-serif;cursor:pointer">EXPORT PERFORMANCE PDF</button>'+
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-top:20px">'+
        '<div style="padding:12px 8px;background:#102440;border:1px solid #294766;border-radius:12px;text-align:center"><b style="display:block;color:#e8be45;font:900 11px Trebuchet MS,Arial,sans-serif">SCORECARD</b><span style="display:block;color:#aebfd5;font:600 10px Trebuchet MS,Arial,sans-serif;margin-top:5px">Accuracy & pace</span></div>'+
        '<div style="padding:12px 8px;background:#102440;border:1px solid #294766;border-radius:12px;text-align:center"><b style="display:block;color:#e8be45;font:900 11px Trebuchet MS,Arial,sans-serif">DIAGNOSTICS</b><span style="display:block;color:#aebfd5;font:600 10px Trebuchet MS,Arial,sans-serif;margin-top:5px">Subject performance</span></div>'+
        '<div style="padding:12px 8px;background:#102440;border:1px solid #294766;border-radius:12px;text-align:center"><b style="display:block;color:#e8be45;font:900 11px Trebuchet MS,Arial,sans-serif">SESSION STATS</b><span style="display:block;color:#aebfd5;font:600 10px Trebuchet MS,Arial,sans-serif;margin-top:5px">Accuracy & pacing</span></div>'+
      '</div>'+
      '<div style="font:600 10px/1.5 Trebuchet MS,Arial,sans-serif;color:#8298b6;text-align:center;margin-top:17px">PRACTISE • ANALYSE • IMPROVE • EXCEL</div>'+
    '</section>';
  document.body.appendChild(overlay);
  const close=()=>overlay.remove();
  overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
  overlay.querySelector('#soloShareV2Close').onclick=close;
  overlay.querySelector('#soloShareV2Image').onclick=async()=>{
    close();
    try{toast('Preparing your result summary…');const canvas=await buildSoloResultCanvasV2();if(canvas)await shareSoloCanvasV2(canvas,'Elite Scholar Institute '+String(lastSoloResult.mode||'Practice').toUpperCase()+' Results.png','Elite Scholar Institute — '+String(lastSoloResult.mode||'Practice').toUpperCase()+' Results','image');}
    catch(e){console.error('[Solo share image]',e);toast('Could not prepare the result image.');}
  };
  overlay.querySelector('#soloShareV2Pdf').onclick=async()=>{
    close();
    try{
      toast('Preparing your result PDF…');
      const canvas=await buildSoloResultCanvasV2();
      if(canvas)await shareSoloCanvasV2(canvas,'Elite Scholar Institute '+String(lastSoloResult.mode||'Practice').toUpperCase()+' Results.pdf','Elite Scholar Institute — '+String(lastSoloResult.mode||'Practice')+' Results','pdf');
    }catch(e){console.error('[Solo share PDF]',e);toast('Could not prepare the result PDF. Please try again.');}
  };
}
function loadSoloShareLogoV2(){
 return new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src='/logo.jpg?v=36.2517';});
}
async function buildSoloResultCanvasV2(){
 const d=lastSoloResult;if(!d){toast('No result to share yet.');return null;}
 const subjects=Array.isArray(d.subjectBreakdown)?d.subjectBreakdown:[];
 const attempted=Number(d.attempted)||0,correct=Number(d.correct)||0;
 const incorrect=Number(d.incorrect)||Math.max(0,attempted-correct);
 const skipped=Number(d.skipped)||Math.max(0,Number(d.total||0)-attempted);
 const score=Math.max(0,Math.min(100,Number(d.perc)||0));
 const accuracy=Math.max(0,Math.min(100,Number(d.attemptedAccuracy??(attempted?correct/attempted*100:0))||0));
 const completion=Math.max(0,Math.min(100,Number(d.completionRate??(d.total?attempted/d.total*100:0))||0));
 const W=1080,scale=4,cv=document.createElement('canvas');
 cv.width=W*scale;cv.height=100*scale;
 let ctx=cv.getContext('2d');if(!ctx)throw new Error('Canvas is unavailable');ctx.scale(scale,scale);
 const wrap=(value,maxWidth,font)=>{
   ctx.font=font;const words=String(value==null?'':value).replace(/\s+/g,' ').trim().split(' ');
   const lines=[];let line='';
   words.forEach(word=>{if(!word)return;const test=line?line+' '+word:word;if(line&&ctx.measureText(test).width>maxWidth){lines.push(line);line=word;}else line=test;});
   if(line)lines.push(line);return lines.length?lines:['Not recorded'];
 };
 const H=2100+subjects.length*110;
 cv.height=H*scale;ctx=cv.getContext('2d');ctx.scale(scale,scale);
 const round=(x,y,w,h,r,fill,stroke)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}};
 const text=(value,x,y,font,color,align='left')=>{ctx.font=font;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(String(value),x,y);};
 const wrapped=(lines,x,y,font,color,lineHeight)=>{ctx.font=font;ctx.fillStyle=color;ctx.textAlign='left';lines.forEach((line,index)=>ctx.fillText(line,x,y+index*lineHeight));return lines.length*lineHeight;};
 const section=(title,subtitle,y)=>{round(58,y,964,74,14,'#142944','#4b3546');round(58,y,9,74,4,'#e83b4c',null);text(title.toUpperCase(),88,y+31,'400 25px Arial,sans-serif','#e8be45');text(subtitle,88,y+55,'400 15px Arial,sans-serif','#b8c8dc');return y+94;};
 const logo=await loadSoloShareLogoV2();
 const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#050d20');bg.addColorStop(.52,'#0d203c');bg.addColorStop(1,'#1d1025');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='rgba(232,59,76,.10)';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(420,0);ctx.lineTo(0,560);ctx.closePath();ctx.fill();
 ctx.fillStyle='rgba(232,190,69,.07)';ctx.beginPath();ctx.moveTo(W,0);ctx.lineTo(W,400);ctx.lineTo(760,0);ctx.closePath();ctx.fill();
 round(22,22,W-44,H-44,22,null,'#e8be45');round(34,34,W-68,H-68,18,null,'rgba(232,59,76,.8)');
 ctx.save();ctx.beginPath();ctx.arc(W/2,145,78,0,Math.PI*2);ctx.fillStyle='#102440';ctx.fill();ctx.strokeStyle='#e8be45';ctx.lineWidth=5;ctx.stroke();
 if(logo){ctx.beginPath();ctx.arc(W/2,145,70,0,Math.PI*2);ctx.clip();ctx.drawImage(logo,W/2-70,75,140,140);}else{text('ESI',W/2,166,'400 60px Arial,sans-serif','#e8be45','center');}ctx.restore();
 text('ELITE SCHOLAR INSTITUTE',W/2,275,'400 31px Arial,sans-serif','#e8be45','center');
 text('SINGLE PLAYER  /  PERFORMANCE DOSSIER',W/2,314,'400 19px Arial,sans-serif','#f17b87','center');
 const lb=typeof getLBUser==='function'?getLBUser():null;
 text((lb&&lb.name?lb.name.toUpperCase():'ESI SCHOLAR'),W/2,365,'400 23px Arial,sans-serif','#f4f7fc','center');
 text(new Date(Number(d.when)||Date.now()).toLocaleString(),W/2,399,'400 16px Arial,sans-serif','#a9bad1','center');
 round(70,438,940,330,24,'#0e2746','#9a394e');
 text('FINAL PERFORMANCE SCORE',W/2,400,'400 21px Arial,sans-serif','#e8be45','center');
 text(score.toFixed(1)+'%',W/2,635,'400 126px Arial,sans-serif',score>=70?'#49e0a1':score>=50?'#f0c75d':'#f16a7b','center');
 text(correct+' CORRECT  /  '+Number(d.total||0)+' QUESTIONS',W/2,690,'400 22px Arial,sans-serif','#fff','center');
 text((SOLO_SHARE_MODE[d.mode]||d.mode||'Practice')+'   •   '+(SOLO_SHARE_DIFF[d.diff]||d.diff||'Practice'),W/2,730,'400 17px Arial,sans-serif','#b8c8dc','center');
 const metricData=[['ATTEMPTED',attempted+'/'+Number(d.total||0)],['ACCURACY',accuracy.toFixed(1)+'%'],['COMPLETION',completion.toFixed(1)+'%'],['AVG. RESPONSE',(Number(d.avgSec)||0).toFixed(1)+'s']];
 const gap=14,mw=(940-gap*3)/4;
 metricData.forEach((item,index)=>{const x=70+index*(mw+gap);round(x,795,mw,138,15,'#142f50','#355675');text(item[0],x+mw/2,835,'400 15px Arial,sans-serif','#e8be45','center');text(item[1],x+mw/2,892,'400 30px Arial,sans-serif','#fff','center');});
 let y=982;y=section('Subject performance','Accuracy and correct-answer totals by subject',y);
 if(!subjects.length){text('No subject-level breakdown was recorded.',82,y+28,'400 18px Arial,sans-serif','#b8c8dc');y+=65;}
 subjects.forEach((row,index)=>{const rate=row.total?Math.round(row.correct/row.total*100):0;round(70,y,940,94,12,index%2?'#102641':'#142d4b','#2d4967');text(String(row.subject||'Subject'),94,y+34,'400 21px Arial,sans-serif','#f5f7fb');text(row.correct+'/'+row.total+' correct  •  '+rate+'%',984,y+34,'400 18px Arial,sans-serif',rate>=70?'#49e0a1':rate>=50?'#e8be45':'#f16a7b','right');round(94,y+55,890,12,6,'#263f5e',null);round(94,y+55,Math.max(6,890*rate/100),12,6,rate>=70?'#37c98d':rate>=50?'#e8be45':'#e34c62',null);y+=110;});
 y+=18;
 y+=18;y=section('Performance intelligence','What this attempt says about accuracy, completion and pacing',y);
 const insightRows=[['CORRECT ANSWERS',String(correct),'Questions answered correctly'],['INCORRECT ANSWERS',String(incorrect),'Review explanations and reasoning behind missed answers'],['UNANSWERED QUESTIONS',String(skipped),'Questions left blank in this attempt'],['TIME INVESTED',(Math.floor((Number(d.totalSec)||0)/60)+'m '+Math.floor((Number(d.totalSec)||0)%60)+'s'),'Average response: '+(Number(d.avgSec)||0)+' seconds per question']];
 insightRows.forEach((item,index)=>{const x=70+(index%2)*480,yy=y+Math.floor(index/2)*112;round(x,yy,460,94,13,'#142d4b','#354e6d');text(item[0],x+20,yy+28,'400 15px Arial,sans-serif','#e8be45');text(item[1],x+20,yy+65,'400 29px Arial,sans-serif','#fff');text(item[2],x+160,yy+62,'400 14px Arial,sans-serif','#b8c8dc');});
 y+=250;y=section('Next-step study plan','A concise guide based on this attempt',y);
 const nextSteps=[
  'Review the subject areas with the lowest accuracy.',
  'Revisit the concepts behind missed and unanswered items in your study materials.',
  'Practise a fresh question set and compare accuracy, completion and pacing.'
 ];
 nextSteps.forEach((item,index)=>{round(70,y,940,76,12,index%2?'#102641':'#142d4b','#344e6b');text(String(index+1).padStart(2,'0'),98,y+44,'400 22px Arial,sans-serif','#e8be45');text(item,150,y+43,'400 19px Arial,sans-serif','#f5f7fb');y+=88;});
 y+=10;round(70,y,940,116,16,'#251b2d','#9c4858');
 text('PRACTISE  •  ANALYSE  •  IMPROVE  •  EXCEL',W/2,y+42,'400 22px Arial,sans-serif','#e8be45','center');
 text('JAMB  •  WAEC  •  NECO  •  POST-UTME',W/2,y+72,'400 15px Arial,sans-serif','#d2dced','center');
 text('powered by simonsays.ai',W/2,y+98,'400 13px Arial,sans-serif','#91a5bf','center');
 return cv;
}
async function shareSoloCanvasV2(canvas,filename,title,kind){
 let blob;
 if(kind==='pdf'){
  if(!window.jspdf||!window.jspdf.jsPDF)throw new Error('PDF generator unavailable');
  const jpg=canvas.toDataURL('image/jpeg',.9);
  const pdf=new window.jspdf.jsPDF({orientation:'p',unit:'px',format:[canvas.width,canvas.height],compress:true});
  pdf.addImage(jpg,'JPEG',0,0,canvas.width,canvas.height);blob=pdf.output('blob');
 }else{
  blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!blob)throw new Error('Image export failed');
 }
 const mime=kind==='pdf'?'application/pdf':'image/png';
 const file=new File([blob],filename,{type:mime});
 if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
  try{await navigator.share({files:[file],title});toast('Result shared.');return;}
  catch(e){if(e&&e.name==='AbortError')return;}
 }
 const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=filename;link.style.display='none';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
 toast(kind==='pdf'?'Result PDF downloaded.':'Result image downloaded.');
}
 

/* ============================================================
   SINGLE PLAYER ANALYTICAL PDF REPORT — V3
   PDF-only upgrade. The share-image canvas remains unchanged.
============================================================ */
async function shareSoloResultPdfV3(){
    const d=lastSoloResult;
    if(!d)throw new Error('No completed result is available.');
    if(!window.jspdf||!window.jspdf.jsPDF)throw new Error('PDF generator unavailable');
    const jsPDF=window.jspdf.jsPDF;
    const pdf=new jsPDF({orientation:'portrait',unit:'pt',format:'a4',compress:true});
    const W=595.28,H=841.89,M=40,CW=W-M*2;
    const C={navy:[4,13,31],navy2:[24,24,43],blue:[177,42,63],gold:[232,190,69],white:[255,255,255],ink:[25,39,59],muted:[103,120,143],pale:[244,241,244],line:[218,220,229],green:[20,145,103],red:[220,54,76],amber:[194,137,28],ice:[222,235,250]};
    const rows=Array.isArray(d.subjectBreakdown)?d.subjectBreakdown:[];
    // The answer audit belongs to the completed result object. Keep PDF export
    // self-contained instead of referencing an undefined outer variable.
    const audit=Array.isArray(d.answerReview)?d.answerReview:[];
    const total=Math.max(0,Number(d.total)||0);
    const correct=Math.max(0,Number(d.correct)||0);
    const attempted=Math.max(0,Number(d.attempted??audit.filter(q=>q.selected!==null&&q.selected!==undefined).length)||0);
    const incorrect=Math.max(0,Number(d.incorrect??attempted-correct)||0);
    const skipped=Math.max(0,Number(d.skipped??total-attempted)||0);
    const score=Math.max(0,Math.min(100,Number(d.perc)||0));
    const accuracy=Number(d.attemptedAccuracy??(attempted?Math.round(correct/attempted*100):0));
    const completion=Number(d.completionRate??(total?Math.round(attempted/total*100):0));
    const seconds=Math.max(0,Number(d.totalSec)||0);
    const date=new Date(Number(d.when)||Date.now());
    const lb=typeof getLBUser==='function'?getLBUser():null;
    const student=(lb&&lb.name)||'ESI Scholar';
    const mode=SOLO_SHARE_MODE[d.mode]||d.mode||'Practice';
    const difficulty=SOLO_SHARE_DIFF[d.diff]||d.diff||'Practice';
    const clean=v=>String(v==null?'':v).replace(/\s+/g,' ').trim();
    const pct=v=>Math.max(0,Math.min(100,Number(v)||0));
    const fmtTime=s=>Math.floor(Math.max(0,s)/60)+':'+String(Math.floor(Math.max(0,s)%60)).padStart(2,'0');
    const timeSamples=audit.map(q=>Number(q.seconds)||0).filter(v=>v>0).sort((a,b)=>a-b);
    const meanTime=timeSamples.length?timeSamples.reduce((a,b)=>a+b,0)/timeSamples.length:0;
    const medianTime=timeSamples.length?(timeSamples.length%2?timeSamples[(timeSamples.length-1)/2]:(timeSamples[timeSamples.length/2-1]+timeSamples[timeSamples.length/2])/2):0;
    const fastest=timeSamples.length?timeSamples[0]:0;
    const slowest=timeSamples.length?timeSamples[timeSamples.length-1]:0;
    let page=1,y=0;
    const setText=(size=9,style='normal',color=C.ink)=>{pdf.setFont(style==='bold'?'times':'helvetica',style);pdf.setFontSize(size);pdf.setTextColor(...color);};
    const lines=(value,width,size=9,style='normal')=>{pdf.setFont(style==='bold'?'times':'helvetica',style);pdf.setFontSize(size);return pdf.splitTextToSize(clean(value)||'Not recorded',width);};
    const write=(value,x,yy,width,opt={})=>{
      const size=opt.size||9,leading=opt.leading||1.35,ls=lines(value,width,size,opt.style||'normal');
      setText(size,opt.style||'normal',opt.color||C.ink);
      pdf.text(ls,x,yy,{lineHeightFactor:leading,align:opt.align||'left'});
      return ls.length*size*leading;
    };
    const box=(x,yy,w,h,fill=C.white,stroke=C.line,r=9)=>{
      pdf.setFillColor(...fill);pdf.setDrawColor(...stroke);pdf.setLineWidth(.7);pdf.roundedRect(x,yy,w,h,r,r,'FD');
    };
    const label=(value,x,yy,color=C.muted)=>{
      setText(8,'bold',color);pdf.text(clean(value).toUpperCase(),x,yy);
    };
    const bar=(x,yy,w,h,value,color=C.blue)=>{
      pdf.setFillColor(...C.pale);pdf.roundedRect(x,yy,w,h,3,3,'F');
      const fill=w*pct(value)/100;
      if(fill>0){pdf.setFillColor(...color);pdf.roundedRect(x,yy,Math.max(3,fill),h,3,3,'F');}
    };
    const header=(section,title,sub='SINGLE PLAYER • PERFORMANCE INTELLIGENCE')=>{
      pdf.setFillColor(...C.navy);pdf.rect(0,0,W,91,'F');
      pdf.setFillColor(...C.gold);pdf.rect(M,19,4,52,'F');
      label('ELITE SCHOLAR INSTITUTE',M+14,29,C.gold);
      setText(17,'bold',C.white);pdf.text(title,M+14,52);
      setText(7,'normal',C.ice);pdf.text(sub,W-M,29,{align:'right'});
      setText(7,'bold',C.gold);pdf.text(section.toUpperCase(),W-M,49,{align:'right'});
    };
    const footer=()=>{
      pdf.setDrawColor(...C.line);pdf.line(M,H-30,W-M,H-30);
      setText(6.5,'normal',C.muted);
      pdf.text('ESI • PERSONAL LEARNING REPORT • GENERATED FROM THIS ATTEMPT',M,H-17);
      setText(6.5,'normal',[130,145,164]);
      pdf.text('powered by simonsays.ai',W/2,H-17,{align:'center'});
      setText(7,'bold',C.muted);
      pdf.text('PAGE '+page,W-M,H-17,{align:'right'});
    };
    const newPage=(section,title,sub)=>{
      pdf.addPage();page++;header(section,title,sub);y=116;
    };
    const metric=(x,yy,w,title,value,detail,color=C.blue)=>{
      box(x,yy,w,72,C.white,C.line,8);label(title,x+11,yy+16);
      setText(20,'bold',color);pdf.text(String(value),x+11,yy+42);
      write(detail,x+11,yy+57,w-22,{size:6.7,color:C.muted});
    };
    const sectionTitle=(title,yy)=>{
      label(title,M,yy,C.blue);pdf.setDrawColor(...C.line);pdf.line(M,yy+6,W-M,yy+6);
    };
    // PAGE 1 — premium executive cover and scorecard.
    pdf.setFillColor(...C.navy);pdf.rect(0,0,W,H,'F');
    pdf.setFillColor(...C.navy2);pdf.roundedRect(20,20,W-40,H-40,18,18,'F');
    pdf.setDrawColor(...C.gold);pdf.setLineWidth(1.3);pdf.roundedRect(28,28,W-56,H-56,15,15,'S');
    setText(9,'bold',C.gold);pdf.text('ELITE SCHOLAR INSTITUTE',W/2,76,{align:'center'});
    setText(25,'bold',C.white);pdf.text('PERFORMANCE',W/2,123,{align:'center'});
    pdf.text('INTELLIGENCE REPORT',W/2,153,{align:'center'});
    setText(8,'normal',C.ice);pdf.text('SINGLE PLAYER • PERSONAL ACADEMIC DOSSIER',W/2,176,{align:'center'});
    pdf.setDrawColor(...C.gold);pdf.setLineWidth(1);pdf.line(95,197,W-95,197);
    setText(13,'bold',C.white);pdf.text(clean(student).toUpperCase(),W/2,232,{align:'center'});
    setText(8,'normal',C.ice);pdf.text(date.toLocaleString(),W/2,250,{align:'center'});
    box(72,282,W-144,174,[10,34,68],[65,95,132],15);
    label('OVERALL SCORE',W/2,312,C.gold);
    setText(62,'bold',score>=70?C.green:score>=50?C.gold:C.red);
    pdf.text(score+'%',W/2,384,{align:'center'});
    setText(11,'bold',C.white);pdf.text(correct+' / '+total+' CORRECT',W/2,418,{align:'center'});
    setText(8,'normal',C.ice);pdf.text(mode+'   •   '+difficulty,W/2,438,{align:'center'});
    const cardY=485,g=10,mw=(W-104-g*2)/3;
    const coverStats=[['ATTEMPTED',attempted+'/'+total],['ACCURACY',accuracy+'%'],['COMPLETION',completion+'%']];
    coverStats.forEach((v,i)=>{const x=52+i*(mw+g);box(x,cardY,mw,72,[15,45,82],[57,83,117],8);label(v[0],x+10,cardY+19,C.ice);setText(20,'bold',C.white);pdf.text(v[1],x+10,cardY+49);});
    const statusY=590;
    const status=[['CORRECT',correct,C.green],['INCORRECT',incorrect,C.red],['SKIPPED',skipped,C.amber]];
    status.forEach((v,i)=>{const x=86+i*145;pdf.setFillColor(...v[2]);pdf.circle(x,statusY,4,'F');setText(8,'bold',C.white);pdf.text(String(v[1])+' '+v[0],x+10,statusY+3);});
    box(58,632,W-116,88,[15,45,82],[57,83,117],8);
    label('SESSION PROFILE',76,655,C.gold);
    write('Subjects: '+((d.subjects||[]).join(', ')||'General practice'),76,674,W-152,{size:8,color:C.white});
    write('Session duration: '+fmtTime(seconds)+'   •   Average response: '+(Number(d.avgSec)||0)+' sec',76,691,W-152,{size:8,color:C.ice});
    setText(8,'bold',C.gold);pdf.text('PRACTISE • ANALYSE • IMPROVE • EXCEL',W/2,775,{align:'center'});
    setText(7,'normal',C.ice);pdf.text('This report describes only the submitted attempt; it is not a rank or prediction.',W/2,794,{align:'center'});

    // PAGE 2 — subject mastery, topic signals and pacing analytics.
    pdf.addPage();page++;header('02 / DIAGNOSTICS','Score & pacing intelligence');y=116;
    sectionTitle('SUBJECT PERFORMANCE',y);y+=22;
    if(!rows.length){write('No subject-level breakdown was recorded.',M,y,CW);y+=18;}
    rows.slice().sort((a,b)=>(b.total?b.correct/b.total:0)-(a.total?a.correct/a.total:0)).forEach(r=>{
      const rate=r.total?Math.round(r.correct/r.total*100):0;
      if(y>H-85){newPage('02 / DIAGNOSTICS','Subject performance continued');}
      write(r.subject,M,y,CW*.48,{size:8,style:'bold'});
      write(r.correct+'/'+r.total+' correct  •  '+rate+'%',W-M-CW*.43,y,CW*.43,{size:8,style:'bold',align:'right',color:rate>=70?C.green:rate>=50?C.amber:C.red});
      bar(M,y+7,CW,7,rate,rate>=70?C.green:rate>=50?C.amber:C.red);y+=29;
    });
    y+=7;sectionTitle('SCORE ANALYSIS',y);y+=22;
    const analysisRows=[
      ['OVERALL RESULT',score+'%','The full score includes unanswered questions.'],
      ['ATTEMPTED ACCURACY',accuracy+'%','Correct answers divided by attempted questions.'],
      ['COMPLETION RATE',completion+'%',''+attempted+' of '+total+' questions answered.'],
      ['ANSWER BREAKDOWN',correct+' correct • '+incorrect+' incorrect • '+skipped+' skipped','Unanswered items remain part of the overall score.']
    ];
    analysisRows.forEach((item,i)=>{
      if(y>H-105)newPage('02 / DIAGNOSTICS','Score analysis continued');
      box(M,y,CW,43,i%2?C.pale:C.white,C.line,6);
      write(item[0],M+10,y+15,CW*.32,{size:7,style:'bold',color:C.blue});
      write(item[1],M+CW*.34,y+15,CW*.62,{size:8,style:'bold',align:'right',color:i===0?(score>=70?C.green:score>=50?C.amber:C.red):C.ink});
      write(item[2],M+10,y+31,CW-20,{size:6.5,color:C.muted});
      y+=49;
    });
    if(y>H-145)newPage('02 / DIAGNOSTICS','Pacing intelligence');
    y+=6;sectionTitle('PACING INTELLIGENCE',y);y+=23;
    const pacing=[['TOTAL TIME',fmtTime(seconds)],['MEAN / QUESTION',meanTime?meanTime.toFixed(1)+'s':(Number(d.avgSec)||0)+'s'],['MEDIAN RESPONSE',medianTime?medianTime.toFixed(1)+'s':'N/A'],['FASTEST / SLOWEST',timeSamples.length?fastest.toFixed(1)+'s / '+slowest.toFixed(1)+'s':'N/A']];
    const pw=(CW-12)/2;
    pacing.forEach((v,i)=>{const x=M+(i%2)*(pw+12),yy=y+Math.floor(i/2)*61;box(x,yy,pw,51,C.pale,C.line,7);label(v[0],x+9,yy+15);setText(13,'bold',C.navy);pdf.text(v[1],x+9,yy+36);});
    y+=132;
    write(timeSamples.length?'Response-time statistics use recorded per-question timings only; questions without timing data are excluded.':'Per-question timing data was not available, so no response-time trend is inferred.',M,y,CW,{size:7,color:C.muted});

    // PAGE 3 — actionable revision brief, grounded only in this attempt.
    newPage('03 / ACTION PLAN','Your next-study blueprint','A TARGETED REVISION PLAN • BASED ON THIS ATTEMPT');
    y=126;
    box(M,y,CW,85,C.navy,C.navy,10);
    label('PERFORMANCE INTERPRETATION',M+14,y+20,C.gold);
    const interpretation=score>=85?'High consistency in this attempt. Protect the strong areas while testing whether the result holds across a fresh question set.':score>=70?'A solid attempt with clear opportunities to improve consistency. Use the missed questions and answer review to guide the next revision session.':score>=50?'Developing command. Focused practice on missed topics and the underlying concepts is likely to be more useful than repeating everything equally.':'This attempt signals that a structured return to the underlying concepts may be useful. Start with explanations, then practise similar questions before a full retake.';
    write(interpretation,M+14,y+41,CW-28,{size:8,color:C.white,leading:1.35});y+=103;
    sectionTitle('SCORE-LED IMPROVEMENT PLAN',y);y+=23;
    const actionItems=[
      score>=85?'Maintain accuracy by attempting a fresh, mixed question set under the same time conditions.':'Revisit the study concepts behind incorrect and skipped questions before attempting a fresh set.',
      accuracy<70?'Build accuracy first: explain why the correct option is right before increasing speed.':'Preserve accuracy while gradually improving response consistency.',
      completion<100?'Improve completion by allocating time across the full question set and returning to difficult items.':'Keep a steady pace without sacrificing careful reading.',
      incorrect?'Track recurring reasoning errors in your notes and verify the underlying concept with new questions.':'Use a new question set to confirm that this strong result is repeatable.'
    ];
    actionItems.forEach((item,i)=>{
      if(y>H-100)newPage('03 / ACTION PLAN','Score-led improvement continued');
      box(M,y,CW,42,C.white,C.line,7);
      setText(10,'bold',C.gold);pdf.text(String(i+1).padStart(2,'0'),M+11,y+17);
      write(item,M+38,y+16,CW-52,{size:7.3,style:'bold'});
      y+=49;
    });
    y+=10;sectionTitle('RECOMMENDED STUDY SEQUENCE',y);y+=22;
    const steps=[
      '1. RELEARN — revisit the concepts behind the missed or skipped questions.',
      '2. UNDERSTAND — review the relevant study material and write down the key concept.',
      '3. PRACTISE — answer a fresh, balanced set of questions without checking notes.',
      '4. VERIFY — retake a comparable assessment and compare accuracy, completion and pacing.'
    ];
    steps.forEach(step=>{if(y>H-65)newPage('03 / ACTION PLAN','Study sequence continued');write(step,M,y,CW,{size:8});y+=20;});
    // Detailed answer review remains inside the live quiz; exports are concise.
    for(let p=1;p<=pdf.getNumberOfPages();p++){pdf.setPage(p);footer();}
    const blob=pdf.output('blob');
    if(!blob||!blob.size)throw new Error('The PDF report was empty.');
    const filename='Elite Scholar Institute '+String(d.mode||'Practice').toUpperCase()+' Results.pdf';
    const file=new File([blob],filename,{type:'application/pdf'});
    if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
      try{await navigator.share({files:[file],title:'Elite Scholar Institute — Performance Intelligence Report'});toast('Performance intelligence PDF shared.');return;}
      catch(error){if(error&&error.name==='AbortError')return;}
    }
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');link.href=url;link.download=filename;link.style.display='none';
    document.body.appendChild(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),15000);
    toast('Performance intelligence PDF downloaded.');
}
// ===== GRAPH RENDER - CURVED LINES + GLOWING DOTS =====
function drawGraph(canvasId, data, colorVar){
    let c=$(canvasId);if(!c||!data||data.length<1)return;
    let ctx=c.getContext('2d');
    let w=c.offsetWidth||c.width||300;
    c.width=w;
    let h=90;c.height=h;
    ctx.clearRect(0,0,w,h);

    // Resolve CSS variable color
    let color='#00ff88';
    if(colorVar==='spak') color='#00ff88';
    else if(colorVar==='speed') color='#00bfff';
    else if(colorVar==='cbt') color='#ffd700';
    else if(colorVar==='read') color='#b78cff';

    if(data.length===1){
        // Single point - just draw the dot
        let x=w/2; let y=h-(data[0].score/100)*(h-20)-10;
        ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);
        ctx.fillStyle=color;ctx.fill();
        ctx.shadowColor=color;ctx.shadowBlur=12;ctx.fill();
        return;
    }

    // Build points array
    let pts=data.map((r,k)=>({
        x:k/(data.length-1)*(w-20)+10,
        y:h-(r.score/100)*(h-20)-10
    }));

    // Draw curved line using quadratic bezier
    ctx.beginPath();
    ctx.strokeStyle=color;
    ctx.lineWidth=2.5;
    ctx.lineJoin='round';
    ctx.lineCap='round';
    ctx.shadowColor=color;
    ctx.shadowBlur=8;

    ctx.moveTo(pts[0].x,pts[0].y);
    for(let k=1;k<pts.length;k++){
        if(k<pts.length-1){
            let cpX=(pts[k].x+pts[k+1].x)/2;
            let cpY=(pts[k].y+pts[k+1].y)/2;
            ctx.quadraticCurveTo(pts[k].x,pts[k].y,cpX,cpY);
        }else{
            ctx.quadraticCurveTo(pts[k-1].x+(pts[k].x-pts[k-2]?.x||0)*0.3, pts[k-1].y, pts[k].x, pts[k].y);
        }
    }
    ctx.stroke();

    // Draw glowing white dots at each point
    pts.forEach(pt=>{
        ctx.beginPath();
        ctx.arc(pt.x,pt.y,4,0,Math.PI*2);
        ctx.fillStyle='#ffffff';
        ctx.shadowColor='#ffffff';
        ctx.shadowBlur=10;
        ctx.fill();
        // Inner colored dot
        ctx.beginPath();
        ctx.arc(pt.x,pt.y,2.5,0,Math.PI*2);
        ctx.fillStyle=color;
        ctx.shadowColor=color;
        ctx.shadowBlur=6;
        ctx.fill();
    });

    // Reset shadow
    ctx.shadowColor='transparent';ctx.shadowBlur=0;
}

// ===== HISTORY RENDER =====
function renderHistory(){
    ['spak','speed','cbt','read'].forEach(m=>{
        let store=getStore();let d=store[m]||[];
        let cntEl=$(`cnt_${m}`);if(cntEl)cntEl.textContent=`(${d.length})`;
        if(d.length){drawGraph('g_'+m,d,m);}
        let hEl=$(`h_${m}`);if(!hEl)return;
        try{
            let key=QS_KEY_PREFIX+m;let hist=JSON.parse(localStorage.getItem(key)||'[]').reverse();
            if(!hist.length){hEl.innerHTML='NO HISTORY RECORDED YET.';return;}
            hEl.innerHTML=hist.map(item=>`
                <details style="margin-top:6px;background:var(--bg);border:1px solid var(--border);border-radius:8px;padding:8px">
                    <summary style="cursor:pointer;font-size:10.5px;font-weight:700;list-style:none;display:flex;justify-content:space-between;align-items:center">
                        <span>${item.date} • <b style="color:${item.score>=70?'var(--success)':item.score>=50?'var(--accent)':'var(--error)'}">${item.score}%</b> (${item.correct}/${item.total})</span>
                        <span style="font-size:9px;color:var(--muted)">Tap to view history ▼</span>
                    </summary>
                    <div style="margin-top:8px;border-top:1px dashed var(--border);padding-top:6px">
                        ${item.qs.map((q,qi)=>{
                            let ua=item.userAns[qi];
                            return `<div style="margin-bottom:8px;padding:8px;background:var(--card2);border-radius:6px;border-left:3px solid ${ua==null?'#666':ua===q.answer?'var(--success)':'var(--error)'}">
                                <div style="font-size:11px;font-weight:700;margin-bottom:4px;color:var(--text)">${qi+1}. ${q.q}</div>
                                ${q.options.map((opt,oi)=>{
                                    let isCorr=oi===q.answer;let isUser=oi===ua;
                                    return `<div style="font-size:10px;padding:4px 6px;margin:3px 0;border:1px solid ${isCorr?'var(--success)':isUser?'var(--error)':'var(--border2)'};background:${isCorr?'rgba(0,255,136,0.1)':isUser?'rgba(255,71,87,0.1)':'transparent'};border-radius:4px;color:var(--text)">
                                        ${String.fromCharCode(65+oi)}. ${opt} ${isCorr?'✅':''} ${isUser&&!isCorr?'❌ Incorrect':''}
                                    </div>`;
                                }).join('')}
                                ${q.explanation?`<div style="font-size:9px;color:var(--muted);margin-top:4px"><b>Read Explanation:</b> ${q.explanation}</div>`:''}
                            </div>`;
                        }).join('')}
                        <div style="display:flex;gap:6px;margin-top:8px">
                            <button class="btn btn-g" style="font-size:9px;padding:4px 8px" onclick="replayQuiz('${m}',${item.id})">Redo Quiz</button>
                            <button class="btn btn-g" style="font-size:9px;padding:4px 8px;color:var(--error);border-color:rgba(255,71,87,0.3)" onclick="deleteOneQuiz('${m}',${item.id})">Clear history</button>
                        </div>
                    </div>
                </details>
            `).join('');
        }catch(e){hEl.innerHTML='Telemetry structural read error.';}
    });
}

// Google-account cloud restore happens after the page's initial load event.
// Re-render both the saved session history and its performance graphs when the
// account layer finishes restoring this user's data on any device.
window.refreshSinglePlayerHistoryPerformance = function(){
    try {
        const historyPanel=document.getElementById('historyWrap');
        const historyVisible=!!(historyPanel && !historyPanel.hidden && getComputedStyle(historyPanel).display!=='none');
        if(historyVisible){
            renderHistory();
            requestAnimationFrame(() => {
                if(!historyPanel.hidden && getComputedStyle(historyPanel).display!=='none'){
                    try { renderHistory(); } catch(error) {
                        console.warn('[Single Player] deferred performance graph redraw failed:', error);
                    }
                }
            });
        }
        renderFlag();
        window.__esiSinglePlayerRestorePending = false;
        return true;
    } catch(error) {
        console.warn('[Single Player] restored history/performance refresh failed:', error);
        return false;
    }
};
window.addEventListener('esi:singleplayer-restored', window.refreshSinglePlayerHistoryPerformance);
if (window.__esiSinglePlayerRestorePending) {
    window.refreshSinglePlayerHistoryPerformance();
}

function replayQuiz(modeName,id){
    IS_REDO=true;IS_ENDING=false;
    let hw=document.getElementById('historyWrap');if(hw){hw.hidden=true;hw.style.display='none';hw.setAttribute('aria-hidden','true');}
    ['historyToggleSetup','historyToggleResult'].forEach(buttonId=>{const button=document.getElementById(buttonId);if(button){button.hidden=true;button.setAttribute('aria-hidden','true');button.setAttribute('aria-expanded','false');}});
    const key=QS_KEY_PREFIX+modeName;
    let hist=[];
    try{const parsed=JSON.parse(localStorage.getItem(key)||'[]');hist=Array.isArray(parsed)?parsed:[];}catch(_){}
    const item=hist.find(h=>String(h.id)===String(id));
    if(!item||!Array.isArray(item.qs)||!item.qs.length){toast('This saved quiz could not be loaded.');return;}
    setSoloActiveQuizState(true);

    Q=item.qs;ans=new Array(Q.length).fill(null);flg=new Set();timedOut=new Set();
    sessionSpeedLogs=new Array(Q.length).fill(0);sc=0;i=0;
    setMode(modeName);

    // A redo must use the exact timer saved with THIS history row.
    // Never substitute today's setup value or another quiz's last-used timer.
    const savedPerRaw=item.timerSettings&&item.timerSettings.perQuestionSeconds!=null
      ? item.timerSettings.perQuestionSeconds : item.perVal;
    const savedTotalRaw=item.timerSettings&&item.timerSettings.totalMinutes!=null
      ? item.timerSettings.totalMinutes : item.totVal;
    const savedPer=Number(savedPerRaw);
    const savedTotal=Number(savedTotalRaw);
    const hasSavedPer=savedPerRaw!==null&&savedPerRaw!==undefined&&String(savedPerRaw).trim()!==''&&Number.isFinite(savedPer)&&savedPer>0;
    const hasSavedTotal=savedTotalRaw!==null&&savedTotalRaw!==undefined&&String(savedTotalRaw).trim()!==''&&Number.isFinite(savedTotal)&&savedTotal>0;
    if(modeName==='speed'&&!hasSavedPer){
      toast('This saved SPEED quiz has no saved per-question timer, so its original timing cannot be recovered safely.');
      return;
    }
    if(modeName==='cbt'&&!hasSavedTotal){
      toast('This saved CBT quiz has no saved exam timer, so its original timing cannot be recovered safely.');
      return;
    }
    sessionPerVal=hasSavedPer?savedPer:Math.max(1,Number($('per').value)||30);
    sessionTotVal=hasSavedTotal?savedTotal:Math.max(1,Number($('tot').value)||15);
    $('per').value=String(sessionPerVal);
    $('tot').value=String(sessionTotVal);

    $('setup').style.display='none';$('res').style.display='none';$('quiz').style.display='block';
    sessionSpakVal=Math.max(1,Math.min(90,Number(item.spakVal||item.timerSettings&&item.timerSettings.spakSeconds)||40));
    if(modeName==='spak')left=sessionSpakVal;if(modeName==='speed')left=sessionPerVal;if(modeName==='cbt')left=sessionTotVal*60;
    buildPal();draw();if(modeName!=='read')startTimer();toast('Retake started with saved '+modeName.toUpperCase()+' settings.');
    window.scrollTo({top:0,behavior:'smooth'});
}

async function deleteOneQuiz(modeName,id){
    if(!confirm('Permanently remove this quiz and its performance record?'))return;
    const key=QS_KEY_PREFIX+modeName;
    let hist=[];
    try{const parsed=JSON.parse(localStorage.getItem(key)||'[]');hist=Array.isArray(parsed)?parsed:[];}catch(_){}
    const target=hist.find(item=>String(item.id)===String(id));
    if(!target)return;
    hist=hist.filter(item=>String(item.id)!==String(id));
    const store=getStore();
    if(!Array.isArray(store[modeName]))store[modeName]=[];
    const summaryIndex=store[modeName].findIndex(item=>
        item.date===target.date&&Number(item.score)===Number(target.score)&&
        Number(item.correct)===Number(target.correct)&&Number(item.total)===Number(target.total)&&
        Number(item.avgTime)===Number(target.avgTime)
    );
    if(summaryIndex>=0)store[modeName].splice(summaryIndex,1);
    localStorage.setItem(key,JSON.stringify(hist));
    saveStore(store);
    try{
        if(window.ESIAccount && typeof window.ESIAccount.persistSinglePlayerHistory==='function'){
            const saved=await window.ESIAccount.persistSinglePlayerHistory(modeName,hist,store);
            if(saved!==true)throw new Error('Account cloud history is not available.');
        }
        renderHistory();
        toast('Quiz and its performance record permanently deleted.');
    }catch(error){
        console.error('[Single Player] individual history deletion could not be confirmed:',error);
        renderHistory();
        toast('Removed on this device, but cloud deletion could not be confirmed. Reconnect and retry.');
    }
}

function renderFlag(){
    let arr=getFlagged();
    let ce=$('cnt_flag');if(ce)ce.textContent=`(${arr.length})`;
    if(!arr.length){$('h_flag').innerHTML='NO FLAGGED QUESTION YET.';return;}
    $('h_flag').innerHTML=arr.slice().reverse().map((q)=>{
        if(!q||!q.q)return'';
        let opts=Array.isArray(q.options)?q.options:[];
        return `
        <details style="padding:8px;border-bottom:1px solid var(--border2);background:var(--bg);border-radius:8px;margin-bottom:6px">
            <summary style="cursor:pointer;font-size:11px;font-weight:700;color:var(--text)">${q.subject||'Flagged'}: ${q.q.slice(0,60)}${q.q.length>60?'...':''}</summary>
            <div style="font-size:11.5px;margin-top:8px;line-height:1.5;color:var(--text)">${q.q}</div>
            <div style="margin-top:6px">
                ${opts.map((opt,oi)=>`<div style="font-size:10px;padding:5px;border:1px solid ${oi===q.answer?'var(--success)':'var(--border2)'};border-radius:5px;margin-top:4px;background:${oi===q.answer?'rgba(0,255,136,0.1)':'transparent'};color:var(--text)">${String.fromCharCode(65+oi)}. ${opt} ${oi===q.answer?'✅':''}</div>`).join('')}
            </div>
            ${q.explanation?`<div style="font-size:9.5px;color:var(--muted);margin-top:6px;border-left:2px solid var(--accent);padding-left:6px"><b>Read Explanation:</b> ${q.explanation}</div>`:''}
        </details>`;
    }).join('');
}

async function clrH(){
    if(!confirm('Are you sure you want to permanently delete all Single Player history, performance and flagged questions? This cannot be undone.'))return;
    let cloudCleared=false;
    try{
        if(window.ESIAccount && typeof window.ESIAccount.clearSinglePlayerHistory==='function'){
            cloudCleared=await window.ESIAccount.clearSinglePlayerHistory()===true;
        }
    }catch(error){
        console.error('[Single Player] permanent cloud history deletion failed:',error);
    }
    // Clear the visible device only after the cloud deletion attempt. The account
    // service also removes its cloud copy and offline snapshot to prevent resurrection.
    localStorage.removeItem(STORE_KEY);
    localStorage.removeItem(FLAG_KEY);
    localStorage.removeItem(SEEN_KEY);
    ['spak','speed','cbt','read'].forEach(m=>localStorage.removeItem(QS_KEY_PREFIX+m));
    renderHistory();renderFlag();
    toast(cloudCleared
        ? 'Single Player history, performance and flags permanently deleted from this account.'
        : 'Deleted on this device. Cloud deletion could not be confirmed; reconnect and retry to finish permanently.');
}

// ===== CALCULATOR ENGINE =====
(function(){
    let d=$('calcD');let g=$('cg');if(!g)return;
    let keys=['7','8','9','/','4','5','6','*','1','2','3','-','0','.','=','+','C','⌫','(',')'];
    keys.forEach(k=>{
        let b=document.createElement('button');b.textContent=k;
        b.style.cssText='padding:8px 0;background:var(--bg);border:1px solid var(--border);border-radius:6px;color:var(--text);font-weight:700;font-size:11px;cursor:pointer';
        b.onclick=()=>{
            if(k==='C')d.value='';
            else if(k==='⌫')d.value=d.value.slice(0,-1);
            else if(k==='='){try{d.value=Function('"use strict";return('+d.value+')')();}catch{d.value='Syntax error';}}
            else d.value+=k;
        };
        g.appendChild(b);
    });
})();

// ===== SUGGESTION BOX =====
document.getElementById('openSuggestionBtn').addEventListener('click',()=>{document.getElementById('suggestionModal').classList.add('active')});
document.getElementById('closeModalBtn').addEventListener('click',()=>{document.getElementById('suggestionModal').classList.remove('active')});
document.getElementById('suggestionModal').addEventListener('click',e=>{if(e.target.id==='suggestionModal')e.currentTarget.classList.remove('active')});
document.getElementById('suggestionForm').addEventListener('submit',e=>{
    e.preventDefault();
    let cat=document.getElementById('category').value;
    let msg=document.getElementById('message').value;
    let formattedText=`*ELITE AI COGNITIVE INSTANCE - REPORT*\n\n• *Telemetry Class:* ${cat}\n• *Structural Report:* ${msg}`;
    let encodedText=encodeURIComponent(formattedText);
    let phoneNumber="2348108391083";
    let whatsappUrl=`https://wa.me/${phoneNumber}?text=${encodedText}`;
    window.open(whatsappUrl,'_blank');
    toast('Redirecting to WhatsApp secure portal...');
    document.getElementById('suggestionModal').classList.remove('active');
    document.getElementById('suggestionForm').reset();
});

// ===== DRAGGABLE CALCULATOR =====
(function(){
    const calc=$('calc'),head=$('calcH');
    if(!calc||!head||calc.dataset.dragReady==='1')return;
    calc.dataset.dragReady='1';
    let active=false,mode='',pointerId=null,offsetX=0,offsetY=0,raf=0,x=0,y=0,previousTransition='';
    head.style.cursor='move';
    head.style.touchAction='none';
    head.style.userSelect='none';
    head.style.webkitUserSelect='none';
    head.style.webkitTouchCallout='none';

    function coords(e){
        if(e.touches&&e.touches.length)return {x:e.touches[0].clientX,y:e.touches[0].clientY};
        if(e.changedTouches&&e.changedTouches.length)return {x:e.changedTouches[0].clientX,y:e.changedTouches[0].clientY};
        return {x:e.clientX,y:e.clientY};
    }
    function start(e,m){
        if(active)return;
        if(m==='pointer'&&(e.isPrimary===false||(e.pointerType==='mouse'&&e.button!==0)))return;
        if(m==='mouse'&&e.button!==0)return;
        const p=coords(e),r=calc.getBoundingClientRect();
        active=true;mode=m;pointerId=e.pointerId;
        offsetX=p.x-r.left;offsetY=p.y-r.top;
        previousTransition=calc.style.transition;
        calc.style.transition='none';
        calc.style.position='fixed';
        calc.style.left=r.left+'px';calc.style.top=r.top+'px';
        calc.style.right='auto';calc.style.bottom='auto';calc.style.margin='0';
        calc.style.transform='none';
        if(m==='pointer'){try{head.setPointerCapture(e.pointerId);}catch(_){}}
        if(e.cancelable)e.preventDefault();
    }
    function move(e){
        if(!active)return;
        if(mode==='pointer'&&e.pointerId!==pointerId)return;
        if(mode==='touch'&&e.touches&&e.touches.length!==1)return;
        const p=coords(e),rect=calc.getBoundingClientRect();
        const vw=window.innerWidth||document.documentElement.clientWidth;
        const vh=window.innerHeight||document.documentElement.clientHeight;
        x=Math.max(0,Math.min(Math.max(0,vw-rect.width),p.x-offsetX));
        y=Math.max(0,Math.min(Math.max(0,vh-rect.height),p.y-offsetY));
        if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(active){calc.style.left=x+'px';calc.style.top=y+'px';}});
        if(e.cancelable)e.preventDefault();
    }
    function stop(e){
        if(!active)return;
        if(mode==='pointer'&&e&&e.pointerId!==undefined&&e.pointerId!==pointerId)return;
        active=false;
        if(raf){cancelAnimationFrame(raf);raf=0;}
        calc.style.transition=previousTransition;
        if(mode==='pointer'){try{if(head.hasPointerCapture(pointerId))head.releasePointerCapture(pointerId);}catch(_){}}
        mode='';pointerId=null;
    }
    head.addEventListener('pointerdown',e=>start(e,'pointer'),{passive:false});
    window.addEventListener('pointermove',move,{passive:false});
    window.addEventListener('pointerup',stop);
    window.addEventListener('pointercancel',stop);
    // Explicit touch fallback for Android browsers and WebViews.
    head.addEventListener('touchstart',e=>start(e,'touch'),{passive:false});
    window.addEventListener('touchmove',move,{passive:false});
    window.addEventListener('touchend',stop,{passive:true});
    window.addEventListener('touchcancel',stop,{passive:true});
    if(!window.PointerEvent){
        head.addEventListener('mousedown',e=>start(e,'mouse'),{passive:false});
        window.addEventListener('mousemove',move,{passive:false});
        window.addEventListener('mouseup',stop);
    }
    window.addEventListener('blur',stop);
})();

// Re-draw graphs when details opened
document.querySelectorAll('details').forEach(det=>{
    det.addEventListener('toggle',()=>{if(det.open)renderHistory();});
});
window.addEventListener('load', function(){
    async function checkTrophyBadge(){
        let badge = document.getElementById('trophyBadge');
        if(!badge) return;
        try{
            if(new Date().getDate() > 3){ badge.classList.remove('show'); return; } // only surface for the first few days of a new month
            let prevRaw = await kvGet(`${LB_PATH}/${prevMonth()}`);
            if(prevRaw && Object.keys(prevRaw).length) badge.classList.add('show');
            else badge.classList.remove('show');
        }catch(e){
            badge.classList.remove('show');
        }
    }
    checkTrophyBadge();
    setInterval(checkTrophyBadge, 5*60*1000);
});

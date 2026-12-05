import { CandidateProfile, CorporateTarget, BridgeOpportunity } from '../types';

export const CANDIDATE_PROFILES: CandidateProfile[] = [
  {
    id: 'rahul-kumar',
    name: 'Rahul Kumar',
    tierLabel: 'Tier-3 Engineering College (AKTU Affiliated)',
    college: 'Dr. A.P.J. Abdul Kalam Technical University',
    cgpa: 6.8,
    skills: ['Python', 'JavaScript', 'React', 'Express', 'Git', 'HTML/CSS'],
    automationDisplaceability: 88,
    placementBlock: 'Locked into 3.6 LPA Mass Recruiter service drive with mandatory 2-year service bond',
    githubCommits: 482,
    githubRepos: 14,
    prMergedCount: 6,
    limboMonthsDelayed: 9,
    limboStatus: 'Offer letter in hand, joining deferred indefinitely by service vendor',
    avatarSeed: 'RK'
  },
  {
    id: 'ananya-iyer',
    name: 'Ananya Iyer',
    tierLabel: 'Tier-2 Autonomous Institute (Self-Taught Track)',
    college: 'PES University Autonomous Wing',
    cgpa: 8.2,
    skills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'Git', 'Linux'],
    automationDisplaceability: 42,
    placementBlock: 'Unplaced (Refused low-paying service aggregator campus drives; penalized with TPO warning)',
    githubCommits: 1140,
    githubRepos: 22,
    prMergedCount: 18,
    limboMonthsDelayed: 0,
    limboStatus: 'Active Sovereign Stealth Hunter (Off-Campus Direct Referrals)',
    avatarSeed: 'AI'
  }
];

export const CORPORATE_TARGETS: CorporateTarget[] = [
  {
    id: 'stripe-blr',
    company: 'Stripe India Hub',
    location: 'Bengaluru GCC (Outer Ring Road)',
    roleTitle: 'Core Payments Infrastructure Engineer',
    nodeId: 'STRIPE-BLR-INFRA',
    division: 'Distributed Settlement & High-Throughput Ingestion',
    requirements: ['Python', 'FastAPI', 'Docker', 'Kafka', 'CI/CD Pipeline', 'PostgreSQL'],
    baseLPA: '₹34.5 LPA - ₹46.0 LPA Base + Equity',
    mutationContext: 'Real-time high-concurrency event-driven tracking schemas modeling the Bengaluru Metro (Purple Line) transit station throughput volume bottlenecks under peak load conditions.',
    architecturalFocus: 'Async event loop optimization, idempotency key guarantees, zero-data-loss commit log offsets.',
    eVerify: 'VERIFIED_GCC_TIER1',
    sponsorship: 'Direct India GCC + L1 Internal Mobility Eligible'
  },
  {
    id: 'amazon-hyd',
    company: 'Amazon Development Centre India',
    location: 'Hyderabad CoE (Financial District)',
    roleTitle: 'Distributed Systems & Cloud SDE',
    nodeId: 'AMAZON-HYD-SYSTEMS',
    division: 'AWS Control Plane & High-Availability Storage',
    requirements: ['Java', 'Python', 'Docker', 'Kubernetes', 'Distributed Systems', 'CI/CD Pipeline'],
    baseLPA: '₹28.0 LPA - ₹42.0 LPA Base + RSUs',
    mutationContext: 'Multi-AZ consensus state replication and backpressure-aware queue schedulers calibrated for peak Great Indian Festival burst traffic.',
    architecturalFocus: 'Consistent hashing rings, lease-based leader election, automated deployment rollbacks.',
    eVerify: 'VERIFIED_GCC_TIER1',
    sponsorship: 'Direct India GCC + Global Transfer Track'
  },
  {
    id: 'cred-blr',
    company: 'CRED',
    location: 'Bengaluru (Indiranagar Core)',
    roleTitle: 'Core Backend & Ledger Platform Engineer',
    nodeId: 'CRED-BLR-CORE',
    division: 'Double-Entry Rewards & Settlement Ledger',
    requirements: ['Go', 'Java', 'Kafka', 'PostgreSQL', 'Redis', 'Microservices'],
    baseLPA: '₹32.0 LPA - ₹45.0 LPA Base + ESOPs',
    mutationContext: 'Deterministic double-entry ledger reconciliation handling 10k+ TPS UPI bill settlement spikes with strict idempotency.',
    architecturalFocus: 'Transactional outbox pattern, Redis distributed locks, partitioned Kafka consumers.',
    eVerify: 'VERIFIED_UNICORN_FINTECH',
    sponsorship: 'India Product Core (High-Equity Track)'
  },
  {
    id: 'razorpay-blr',
    company: 'Razorpay',
    location: 'Bengaluru (Koramangala FinTech Hub)',
    roleTitle: 'High-Throughput Payment Gateway Engineer',
    nodeId: 'RAZORPAY-BLR-PAYMENTS',
    division: 'UPI Switch & Merchant Webhook Orchestration',
    requirements: ['Go', 'Python', 'Kafka', 'PostgreSQL', 'Docker', 'Kubernetes'],
    baseLPA: '₹30.0 LPA - ₹42.0 LPA Base + ESOPs',
    mutationContext: 'Adaptive circuit-breaker payment router compensating for bank gateway latency spikes during flash-sale windows.',
    architecturalFocus: 'Exponential backoff retry queues, Postgres advisory locks, zero-downtime Kubernetes rollouts.',
    eVerify: 'VERIFIED_FINTECH_TIER1',
    sponsorship: 'India Payments Core (Direct Engineering)'
  },
  {
    id: 'uber-blr',
    company: 'Uber India Tech Core',
    location: 'Bengaluru Tech Center (Kadubeesanahalli)',
    roleTitle: 'Real-Time Dispatch & Mobility Systems Engineer',
    nodeId: 'UBER-BLR-MOBILITY',
    division: 'Geospatial Stream Partitioning & Routing Core',
    requirements: ['Go', 'Docker', 'Kafka', 'Redis', 'PostgreSQL', 'Kubernetes'],
    baseLPA: '₹36.0 LPA - ₹48.0 LPA Base + RSUs',
    mutationContext: 'Geospatial H3/QuadTree indexing and dynamic surge multiplier reconciliation during heavy monsoon cloudburst events at Bengaluru Silk Board junction.',
    architecturalFocus: 'In-memory geospatial key-value caches, sub-millisecond driver matching state machines.',
    eVerify: 'VERIFIED_GCC_TIER1',
    sponsorship: 'Direct India GCC + L1 Global Mobility'
  },
  {
    id: 'zomato-ggn',
    company: 'Zomato',
    location: 'Gurugram (Cyber City Core)',
    roleTitle: 'Hyperlocal Scale & Logistics Infrastructure Engineer',
    nodeId: 'ZOMATO-GGN-SCALE',
    division: 'Real-Time Fleet Telemetry & Order Dispatch',
    requirements: ['Go', 'Python', 'Redis', 'Kafka', 'Kubernetes', 'Linux'],
    baseLPA: '₹28.0 LPA - ₹40.0 LPA Base + ESOPs',
    mutationContext: 'Real-time rider ETA prediction pipeline ingesting GPS pings across NCR dinner-rush surges with sub-second Redis geo-updates.',
    architecturalFocus: 'Linux kernel socket tuning, Redis Streams consumer groups, resilient Kubernetes autoscaling.',
    eVerify: 'VERIFIED_HYPERLOCAL_CORE',
    sponsorship: 'Gurugram Core Infrastructure Track'
  }
];

export const SAMPLE_PREDATORY_COURSES = [
  {
    title: 'Full Stack MERN Placement Guarantee Masterclass',
    provider: 'EdScam Academy India Pvt Ltd',
    url: 'https://edscam-academy.in/mern-guaranteed-placement-bootcamp-2026',
    cost: 49999,
    flags: [
      'Teaches generic YouTube Todo App & Netflix Clone with zero distributed architectural rigor',
      'Requires signing upfront 18% Income Share Agreement (ISA) on top of ₹49,999 non-refundable fee',
      'Certificates carry zero verification metadata and are rejected by automated ATS parsers',
      'No exposure to async queues, database indexing, containerization, or CI/CD pipelines'
    ]
  },
  {
    title: 'Elite Cloud DevOps & AI Architect Virtual Internship Certification',
    provider: 'NextGen Tech Credentials Global',
    url: 'https://credentials-global.com/cloud-devops-internship-certificate',
    cost: 75000,
    flags: [
      'Presents standard open-source documentation walkthroughs behind a ₹75,000 paywall',
      'Labels automated quiz submissions as "Live Industry Experience with US Clients"',
      'High boilerplate plagiarism index: 94% of GitHub student submissions are byte-for-byte identical',
      'Zero production infrastructure deployment or real Kubernetes cluster access'
    ]
  },
  {
    title: 'Python Machine Learning & Data Analytics 100-Day Certificate',
    provider: 'CampusPlacementEdge Online',
    url: 'https://campusplacementedge.com/python-data-science-mastery',
    cost: 32000,
    flags: [
      'Teaches outdated Pandas/NumPy Titanic dataset tutorials from 2017',
      'Promotes surface-level syntax over fundamental computational complexity and production deployment',
      'Claims "Partnership with Fortune 500 GCCs" without any institutional MoU or legal authorization'
    ]
  }
];

export const BRIDGE_OPPORTUNITIES: BridgeOpportunity[] = [
  {
    id: 'bounty-kafka-connector',
    title: 'Async Kafka Idempotent Offset Rebalancer & Benchmarking Suite',
    organization: 'Open-Source Distributed Streaming Initiative (Bengaluru Chapter)',
    type: 'Open-Source Bounty',
    monthlyCompINR: 65000,
    requiredSkills: ['Python', 'Kafka', 'Docker'],
    difficulty: 'Advanced',
    status: 'Available'
  },
  {
    id: 'pilot-fintech-fastapi',
    title: 'High-Throughput Payment Webhook Receiver with PostgreSQL Partitioning',
    organization: 'FinOps Sovereign Collective (Contract-to-Hire)',
    type: 'Contract-to-Hire Pilot',
    monthlyCompINR: 85000,
    requiredSkills: ['FastAPI', 'PostgreSQL', 'Docker', 'CI/CD Pipeline'],
    difficulty: 'Production-Ready',
    status: 'Available'
  },
  {
    id: 'bounty-k8s-prometheus',
    title: 'Custom Prometheus Exporter for LLM Inference Gateway Token Tracking',
    organization: 'Cloud Native Computing Foundation (CNCF Contributor Task)',
    type: 'Micro-Consulting',
    monthlyCompINR: 50000,
    requiredSkills: ['Python', 'Docker', 'Prometheus', 'Linux'],
    difficulty: 'Intermediate',
    status: 'Available'
  },
  {
    id: 'pilot-metro-transit',
    title: 'Transit Station Passenger Flow Event Streamer (Namma Metro Purple Line)',
    organization: 'Civic Urban Mobility Systems Lab',
    type: 'Open-Source Bounty',
    monthlyCompINR: 70000,
    requiredSkills: ['Python', 'Kafka', 'Docker', 'FastAPI'],
    difficulty: 'Production-Ready',
    status: 'Available'
  }
];
